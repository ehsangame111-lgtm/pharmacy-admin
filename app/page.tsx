"use client";

import React, { useState, useEffect, useCallback } from "react";
import { AdminSidebar, AdminTab } from "@/components/admin/admin-sidebar";
import { AdminTopbar } from "@/components/admin/admin-topbar";
import { DashboardTab } from "@/components/admin/tabs/dashboard-tab";
import { OrdersTab } from "@/components/admin/tabs/orders-tab";
import { ProductsTab } from "@/components/admin/tabs/products-tab";
import { CategoriesTab } from "@/components/admin/tabs/categories-tab";
import { BrandsTab } from "@/components/admin/tabs/brands-tab";
import { InventoryTab } from "@/components/admin/tabs/inventory-tab";
import { PrescriptionsTab } from "@/components/admin/tabs/prescriptions-tab";
import { ShippingTab } from "@/components/admin/tabs/shipping-tab";
import { BannersTab } from "@/components/admin/tabs/banners-tab";
import { BankTab } from "@/components/admin/tabs/bank-tab";
import { CouponsTab } from "@/components/admin/tabs/coupons-tab";
import { CitiesTab } from "@/components/admin/tabs/cities-tab";
import { UsersTab } from "@/components/admin/tabs/users-tab";
import { R2Tab } from "@/components/admin/tabs/r2-tab";
import { toast } from "sonner";

export default function AdminPage() {
  const [currentTab, setCurrentTab] = useState<AdminTab>("dashboard");
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Core Data Stores
  const [stats, setStats] = useState<any>(null);
  const [orders, setOrders] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [brands, setBrands] = useState<any[]>([]);
  const [inventoryBatches, setInventoryBatches] = useState<any[]>([]);
  const [prescriptions, setPrescriptions] = useState<any[]>([]);
  const [banners, setBanners] = useState<any[]>([]);
  const [bankAccount, setBankAccount] = useState<any>(null);
  const [coupons, setCoupons] = useState<any[]>([]);
  const [cities, setCities] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);

  // Selected Order for Receipt modal
  const [selectedOrderForModal, setSelectedOrderForModal] = useState<any | null>(null);

  // Fetch all administrative data
  const fetchAllData = useCallback(async (isSilent = false) => {
    try {
      if (!isSilent) setIsRefreshing(true);

      const [
        statsRes,
        ordersRes,
        productsRes,
        categoriesRes,
        brandsRes,
        inventoryRes,
        prescriptionsRes,
        bannersRes,
        bankRes,
        couponsRes,
        citiesRes,
        usersRes,
      ] = await Promise.allSettled([
        fetch("/api/stats").then((r) => r.json()),
        fetch("/api/orders").then((r) => r.json()),
        fetch("/api/products").then((r) => r.json()),
        fetch("/api/categories").then((r) => r.json()),
        fetch("/api/brands").then((r) => r.json()),
        fetch("/api/inventory").then((r) => r.json()),
        fetch("/api/prescriptions").then((r) => r.json()),
        fetch("/api/banners").then((r) => r.json()),
        fetch("/api/bank-account").then((r) => r.json()),
        fetch("/api/coupons").then((r) => r.json()),
        fetch("/api/cities").then((r) => r.json()),
        fetch("/api/users").then((r) => r.json()),
      ]);

      if (statsRes.status === "fulfilled" && statsRes.value?.success) {
        setStats(statsRes.value.stats);
      }
      if (ordersRes.status === "fulfilled" && ordersRes.value?.success) {
        setOrders(ordersRes.value.orders || []);
      }
      if (productsRes.status === "fulfilled" && productsRes.value?.success) {
        setProducts(productsRes.value.products || []);
      }
      if (categoriesRes.status === "fulfilled" && categoriesRes.value?.success) {
        setCategories(categoriesRes.value.categories || []);
      }
      if (brandsRes.status === "fulfilled" && brandsRes.value?.success) {
        setBrands(brandsRes.value.brands || []);
      }
      if (inventoryRes.status === "fulfilled" && inventoryRes.value?.success) {
        setInventoryBatches(inventoryRes.value.batches || []);
      }
      if (prescriptionsRes.status === "fulfilled" && prescriptionsRes.value?.success) {
        setPrescriptions(prescriptionsRes.value.prescriptions || []);
      }
      if (bannersRes.status === "fulfilled" && bannersRes.value?.success) {
        setBanners(bannersRes.value.banners || []);
      }
      if (bankRes.status === "fulfilled" && bankRes.value?.success) {
        setBankAccount(bankRes.value.accounts?.[0] || bankRes.value.bankAccount || null);
      }
      if (couponsRes.status === "fulfilled" && couponsRes.value?.success) {
        setCoupons(couponsRes.value.coupons || []);
      }
      if (citiesRes.status === "fulfilled" && citiesRes.value?.success) {
        setCities(citiesRes.value.cities || []);
      }
      if (usersRes.status === "fulfilled" && usersRes.value?.success) {
        setUsers(usersRes.value.users || []);
      }
    } catch (err) {
      console.error("Error loading admin data:", err);
      toast.error("خطا در بارگذاری اطلاعات پنل مدیریت");
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchAllData();
  }, [fetchAllData]);

  // Order status update action
  const handleUpdateOrderStatus = async (
    id: string,
    status: string,
    paymentStatus?: string,
    trackingCode?: string
  ): Promise<boolean> => {
    try {
      const res = await fetch("/api/orders", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id,
          status,
          ...(paymentStatus ? { paymentStatus } : {}),
          ...(trackingCode ? { trackingCode } : {}),
        }),
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "خطا در تغییر وضعیت");
      }

      // Update local orders state
      setOrders((prev) =>
        prev.map((o) => (o.id === id ? { ...o, ...json.order } : o))
      );

      return true;
    } catch (err: any) {
      toast.error(err.message || "خطا در تغییر وضعیت سفارش");
      return false;
    }
  };

  // Badges calculations
  const pendingOrdersCount = orders.filter(
    (o) => o.status === "PENDING" || o.paymentStatus === "PENDING_VERIFICATION"
  ).length;

  const pendingPrescriptionsCount = prescriptions.filter(
    (p) => p.status === "PENDING"
  ).length;

  const expiringBatchesCount = inventoryBatches.filter((b) => {
    if (!b.expiryDate) return false;
    const diffDays = Math.ceil(
      (new Date(b.expiryDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
    );
    return diffDays <= 60;
  }).length;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">
      {/* Sleek Dark Sidebar */}
      <AdminSidebar
        currentTab={currentTab}
        onSelectTab={setCurrentTab}
        isOpen={isMobileMenuOpen}
        onClose={() => setIsMobileMenuOpen(false)}
        pendingOrdersCount={pendingOrdersCount}
        pendingPrescriptionsCount={pendingPrescriptionsCount}
        expiringBatchesCount={expiringBatchesCount}
      />

      {/* Main Content Area (offset by sidebar width on desktop) */}
      <div className="flex-1 md:mr-72 flex flex-col min-h-screen transition-all duration-300 bg-slate-950">
        {/* Top Header */}
        <AdminTopbar
          currentTab={currentTab}
          onOpenMobileMenu={() => setIsMobileMenuOpen(true)}
          onRefresh={() => fetchAllData(false)}
          isRefreshing={isRefreshing}
        />

        {/* Content Tabs */}
        <main className="flex-1 p-4 md:p-6 max-w-7xl w-full mx-auto">
          {isLoading ? (
            <div className="py-24 text-center space-y-3">
              <div className="w-10 h-10 border-3 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto" />
              <p className="text-xs font-bold text-slate-400">
                در حال همگام‌سازی با پایگاه داده Supabase و فضای ابری Cloudflare R2...
              </p>
            </div>
          ) : (
            <>
              {currentTab === "dashboard" && (
                <DashboardTab
                  stats={stats}
                  orders={orders}
                  inventoryBatches={inventoryBatches}
                  onNavigateTab={setCurrentTab}
                  onViewOrderReceipt={(order) => {
                    setSelectedOrderForModal(order);
                    setCurrentTab("orders");
                  }}
                />
              )}

              {currentTab === "orders" && (
                <OrdersTab
                  orders={orders}
                  onUpdateOrderStatus={handleUpdateOrderStatus}
                  selectedOrderForModal={selectedOrderForModal}
                  setSelectedOrderForModal={setSelectedOrderForModal}
                />
              )}

              {currentTab === "products" && (
                <ProductsTab
                  products={products}
                  categories={categories}
                  brands={brands}
                  onRefreshProducts={() => fetchAllData(true)}
                />
              )}

              {currentTab === "categories" && (
                <CategoriesTab
                  categories={categories}
                  onRefreshCategories={() => fetchAllData(true)}
                />
              )}

              {currentTab === "brands" && (
                <BrandsTab
                  brands={brands}
                  onRefreshBrands={() => fetchAllData(true)}
                />
              )}

              {currentTab === "inventory" && (
                <InventoryTab
                  batches={inventoryBatches}
                  products={products}
                  onRefreshInventory={() => fetchAllData(true)}
                />
              )}

              {currentTab === "prescriptions" && (
                <PrescriptionsTab
                  prescriptions={prescriptions}
                  onRefreshPrescriptions={() => fetchAllData(true)}
                />
              )}

              {currentTab === "shipping" && (
                <ShippingTab
                  orders={orders}
                  onRefreshOrders={() => fetchAllData(true)}
                />
              )}

              {currentTab === "banners" && (
                <BannersTab
                  banners={banners}
                  onRefreshBanners={() => fetchAllData(true)}
                />
              )}

              {currentTab === "bank" && (
                <BankTab
                  bankAccount={bankAccount}
                  onRefreshBank={() => fetchAllData(true)}
                />
              )}

              {currentTab === "coupons" && (
                <CouponsTab
                  coupons={coupons}
                  onRefreshCoupons={() => fetchAllData(true)}
                />
              )}

              {currentTab === "cities" && (
                <CitiesTab
                  cities={cities}
                  onRefreshCities={() => fetchAllData(true)}
                />
              )}

              {currentTab === "users" && (
                <UsersTab
                  users={users}
                  onRefreshUsers={() => fetchAllData(true)}
                />
              )}

              {currentTab === "r2" && (
                <R2Tab />
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
}
