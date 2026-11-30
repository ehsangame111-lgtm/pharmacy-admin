"use client";

import React from "react";
import Image from "next/image";
import {
  LayoutDashboard,
  ShoppingBag,
  Pill,
  Boxes,
  FileCheck2,
  Printer,
  Image as ImageIcon,
  CreditCard,
  FolderTree,
  Tag,
  Ticket,
  MapPin,
  Users,
  Cloud,
  ExternalLink,
  Stethoscope,
  X,
  ChevronLeft,
} from "lucide-react";

export type AdminTab =
  | "dashboard"
  | "orders"
  | "products"
  | "inventory"
  | "prescriptions"
  | "shipping"
  | "banners"
  | "bank"
  | "categories"
  | "brands"
  | "coupons"
  | "cities"
  | "users"
  | "r2";

interface AdminSidebarProps {
  currentTab: AdminTab;
  onSelectTab: (tab: AdminTab) => void;
  isOpen: boolean;
  onClose: () => void;
  pendingOrdersCount?: number;
  pendingPrescriptionsCount?: number;
  expiringBatchesCount?: number;
}

export function AdminSidebar({
  currentTab,
  onSelectTab,
  isOpen,
  onClose,
  pendingOrdersCount = 0,
  pendingPrescriptionsCount = 0,
  expiringBatchesCount = 0,
}: AdminSidebarProps) {
  const menuItems = [
    {
      id: "dashboard" as AdminTab,
      label: "داشبورد و وضعیت کل",
      icon: LayoutDashboard,
    },
    {
      id: "orders" as AdminTab,
      label: "سفارش‌ها و فیش‌های بانکی",
      icon: ShoppingBag,
      badge: pendingOrdersCount > 0 ? `${pendingOrdersCount} فیش` : undefined,
      badgeVariant: "amber",
    },
    {
      id: "products" as AdminTab,
      label: "کاتالوگ و مدیریت داروها",
      icon: Pill,
    },
    {
      id: "categories" as AdminTab,
      label: "دسته‌بندی‌های دارویی",
      icon: FolderTree,
    },
    {
      id: "brands" as AdminTab,
      label: "شرکت‌ها و برندهای سازنده",
      icon: Tag,
    },
    {
      id: "inventory" as AdminTab,
      label: "انبارداری و انقضا (FEFO)",
      icon: Boxes,
      badge: expiringBatchesCount > 0 ? `${expiringBatchesCount} بحرانی` : undefined,
      badgeVariant: "rose",
    },
    {
      id: "prescriptions" as AdminTab,
      label: "کارتابل بررسی نسخه‌ها",
      icon: FileCheck2,
      badge: pendingPrescriptionsCount > 0 ? `${pendingPrescriptionsCount}` : undefined,
      badgeVariant: "purple",
    },
    {
      id: "shipping" as AdminTab,
      label: "بارکد و برچسب‌های پستی",
      icon: Printer,
    },
    {
      id: "banners" as AdminTab,
      label: "بنرهای تبلیغاتی هیرو ۵۰/۵۰",
      icon: ImageIcon,
    },
    {
      id: "bank" as AdminTab,
      label: "تنظیمات کارت به کارت",
      icon: CreditCard,
    },
    {
      id: "coupons" as AdminTab,
      label: "کدهای تخفیف و پروموشن‌ها",
      icon: Ticket,
    },
    {
      id: "cities" as AdminTab,
      label: "شهرهای ارسال و تعرفه پیک",
      icon: MapPin,
    },
    {
      id: "users" as AdminTab,
      label: "کاربران و مشتریان داروخانه",
      icon: Users,
    },
    {
      id: "r2" as AdminTab,
      label: "فضای ابری Cloudflare R2",
      icon: Cloud,
    },
  ];

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/80 backdrop-blur-sm md:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed top-0 right-0 z-50 h-screen w-72 bg-slate-900 border-l border-slate-800 flex flex-col justify-between transition-transform duration-300 ease-in-out md:translate-x-0 ${
          isOpen ? "translate-x-0" : "translate-x-full md:translate-x-0"
        }`}
      >
        {/* Brand Header */}
        <div>
          <div className="p-4 border-b border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="relative w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center p-1.5 shadow-md shadow-emerald-950/40">
                <Image
                  src="/br_logo.png"
                  alt="AZ Drug Store"
                  width={32}
                  height={32}
                  className="object-contain"
                  onError={(e) => {
                    (e.target as any).src = "/logo.png";
                  }}
                />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <h1 className="text-sm font-black text-white tracking-tight">
                    داروخانه آنلاین AZ
                  </h1>
                  <span className="text-[10px] px-1.5 py-0.2 rounded-md bg-emerald-500/20 text-emerald-400 font-bold border border-emerald-500/30">
                    ادمین
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 mt-0.5 flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  سامانه مدیریت و کارتابل داروساز
                </p>
              </div>
            </div>

            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 md:hidden"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Navigation Links with Dark Theme & Glowing Active State */}
          <nav className="p-2.5 space-y-0.5 overflow-y-auto max-h-[calc(100vh-200px)]">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentTab === item.id;

              return (
                <button
                  key={item.id}
                  onClick={() => {
                    onSelectTab(item.id);
                    onClose();
                  }}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all duration-200 cursor-pointer ${
                    isActive
                      ? "bg-emerald-600 text-white shadow-lg shadow-emerald-900/40"
                      : "text-slate-300 hover:text-white hover:bg-slate-800/80"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon
                      className={`w-4 h-4 ${
                        isActive ? "text-white" : "text-slate-400"
                      }`}
                    />
                    <span>{item.label}</span>
                  </div>

                  {item.badge && (
                    <span
                      className={`px-2 py-0.5 text-[10px] rounded-full font-bold border ${
                        isActive
                          ? "bg-white/20 text-white border-white/30"
                          : item.badgeVariant === "amber"
                          ? "bg-amber-500/20 text-amber-300 border-amber-500/30"
                          : item.badgeVariant === "rose"
                          ? "bg-rose-500/20 text-rose-300 border-rose-500/30 animate-pulse"
                          : "bg-purple-500/20 text-purple-300 border-purple-500/30"
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Profile & Storefront Link */}
        <div className="p-3.5 border-t border-slate-800 bg-slate-950/70">
          <div className="flex items-center justify-between mb-3 px-1">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center text-emerald-400">
                <Stethoscope className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs font-bold text-white">دکتر احمد ذکی</p>
                <p className="text-[10px] text-slate-400">داروساز مسئول فنی (آنلاین)</p>
              </div>
            </div>
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          </div>

          <a
            href="http://localhost:3000"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 w-full py-2 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white border border-slate-700 text-xs font-bold transition-all group shadow-sm"
          >
            <span>مشاهده فروشگاه آنلاین</span>
            <ExternalLink className="w-3.5 h-3.5 text-slate-400 group-hover:text-emerald-400 transition-colors" />
          </a>
        </div>
      </aside>
    </>
  );
}
