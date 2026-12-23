// Run only after a production build on the private admin site.
// No session cookies, customer data or credentials leave the app.
import { spawn } from "node:child_process";
import { mkdir, writeFile } from "node:fs/promises";
import { setTimeout as delay } from "node:timers/promises";

const shop = process.argv.includes("--local-store") ? "http://127.0.0.1:37392" : "https://pharmacy-store-pharmacy-store.netlify.app";
const panel = "https://pharmacy-store-az-drug-store-admin.netlify.app";
const local = "http://127.0.0.1:37391";
const results = new Map();
const get = (url, opts = {}) => fetch(url, { signal: AbortSignal.timeout(20000), redirect: "manual", ...opts });
async function check(name, run) {
  try {
    results.set(name, (await run()) ? "ok" : "failed");
  } catch {
    results.set(name, "error");
  }
}
async function json(url) {
  const response = await get(url);
  if (!response.ok) throw new Error("Unsuccessful response");
  const data = await response.json();
  if (!data.success) throw new Error("Failed API");
  return data;
}
const server = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-H", "127.0.0.1", "-p", "37391"], { stdio: "ignore" });
try {
  for (let n = 0; n < 60; n++) {
    if (await get(local).then(r => r.ok).catch(() => false)) break;
    await delay(250);
  }
  for (const [name, path] of [["home","/"],["login","/login"],["category","/category/all"]]) {
    await check(name, async () => {
      const r = await get(shop + path);
      return r.ok && (await r.text()).includes("داروخانه");
    });
  }
  if (!process.argv.includes("--local-store")) for (const [name, path] of [["admin-gate","/"],["orders-gate","/api/orders"]]) {
    await check(name, async () => {
      const r = await get(panel + path);
      return [401,403].includes(r.status) || (r.status >= 300 && r.status < 400 && /netlify|identity|auth/.test(r.headers.get("location") || ""));
    });
  }
  for (const path of ["orders","addresses"]) {
    await check("customer-"+path, async () => (await get(shop+"/api/user/"+path)).status === 401);
  }
  await check("empty-order", async () => (await get(shop+"/api/orders", {method:"POST", headers:{"Content-Type":"application/json"}, body:"{}"})).status === 400);
  const admin = {}, store = {};
  for (const route of ["products","categories","banners","cities","bank-account","inventory","orders","prescriptions","users","stats","brands","coupons"]) {
    await check("admin-"+route, async () => !!(admin[route] = await json(local+"/api/"+route)));
    if (["products","categories","banners","cities","bank-account"].includes(route)) {
      await check("store-"+route, async () => !!(store[route] = await json(shop+"/api/"+route)));
    }
  }
  await check("catalog-match", () => {
    const published = admin.products.products.filter(p=>p.status==="PUBLISHED");
    const rows = new Map(store.products.data.map(p=>[p.id,p]));
    return published.length > 0 && published.length===rows.size && published.every(p=>{
      const row = rows.get(p.id);
      return row && p.name===row.name && Number(p.price)===Number(row.price) && Number(p.discountPrice)===Number(row.discountPrice);
    });
  });
  await check("stock-match", () => {
    const inventory = new Map(admin.inventory.batches.map(b=>[b.id,b.quantity]));
    const items = store.products.data.flatMap(p=>p.inventory);
    return items.length > 0 && items.every(i=>inventory.get(i.id)===i.quantity);
  });
  for (const route of ["categories","cities","banners"]) {
    await check(route+"-match", () => {
      const rows = store[route].data ?? store[route][route];
      return rows.length > 0 && rows.every(item=>admin[route][route].some(a=>a.id===item.id && (a.name??a.title)===(item.name??item.title)));
    });
  }
  await check("bank-match", () => admin["bank-account"].accounts.some(a=>a.isActive && a.isDefault && a.cardNumber===store["bank-account"].bankAccount.cardNumber));
  const product = admin.products?.products?.find(p=>p.status==="PUBLISHED" && p.images?.length);
  await check("detail", async () => {
    const r = await get(shop+"/product/"+encodeURIComponent(product.id));
    return r.ok && (await r.text()).includes(product.name.slice(0,6));
  });
  await check("search", async () => (await json(shop+"/api/products?search="+encodeURIComponent(product.name))).data.some(p=>p.id===product.id));
  await check("image", async () => {
    const base = process.env.CLOUDFLARE_R2_PUBLIC_URL?.replace(/\/+$/, "");
    const image = admin.products.products.flatMap(p=>p.images).find(i=>base && i.imageUrl.startsWith(base+"/"));
    const path = image ? "/api/media/" + image.imageUrl.slice(base.length + 1) : product.images[0].imageUrl;
    if (!path.startsWith("/api/media/") && !path.startsWith("/uploads/")) return false;
    const r = await get(shop+path);
    return r.ok && r.headers.get("content-type")?.startsWith("image/");
  });
} finally {
  server.kill();
}
for (const [test,status] of results) {
  console.log(test, status);
  if (process.argv.includes("--report") && process.env.NETLIFY === "true" && process.env.CONTEXT === "production") {
    await mkdir("public/deployment-checks",{recursive:true});
    await writeFile("public/deployment-checks/"+test+"-"+status+".txt",status);
  }
}
