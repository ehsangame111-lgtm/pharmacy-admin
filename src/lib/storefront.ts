export const storefront = process.env.NEXT_PUBLIC_STOREFRONT_URL ||
  (process.env.NODE_ENV === "development" ? "http://127.0.0.1:3000" : "https://pharmacy-store-pharmacy-store.netlify.app");

// Private attachments require a staff session on the storefront origin.
export function attachmentUrl(url?: string | null) {
  return url?.startsWith("/api/media/") ? storefront + url : url;
}
