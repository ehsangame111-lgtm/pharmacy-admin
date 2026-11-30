"use client";

import React, { useState, useEffect } from "react";
import {
  Menu,
  RefreshCw,
  ExternalLink,
  Cloud,
  Database,
  Calendar,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { AdminTab } from "./admin-sidebar";

interface AdminTopbarProps {
  currentTab: AdminTab;
  onOpenMobileMenu: () => void;
  onRefresh: () => void;
  isRefreshing?: boolean;
}

const tabTitles: Record<AdminTab, { title: string; subtitle: string }> = {
  dashboard: {
    title: "داشبورد و آمار لحظه‌ای",
    subtitle: "بررسی کلی فروش، موجودی انبار و وضعیت سفارش‌ها",
  },
  orders: {
    title: "سفارش‌ها و فیش‌های بانکی",
    subtitle: "بررسی فیش‌های کارت به کارت، تأیید و صدور کد رهگیری پستی",
  },
  products: {
    title: "کاتالوگ داروها و مکمل‌ها",
    subtitle: "افزودن، ویرایش، قیمت‌گذاری و آپلود مستقیم عکس در Cloudflare R2",
  },
  inventory: {
    title: "انبارداری و کنترل انقضا (FEFO)",
    subtitle: "مدیریت سری ساخت (Batch)، پایش تاریخ انقضا و خروج بر اساس اولویت",
  },
  prescriptions: {
    title: "کارتابل بررسی نسخه‌های پزشکی",
    subtitle: "تأیید نسخه‌های ارسالی بیماران توسط داروساز و ثبت قیمت",
  },
  shipping: {
    title: "بارکد و چاپ برچسب‌های پستی",
    subtitle: "تولید برچسب استاندارد پست و پیک با بارکد و QR کد",
  },
  banners: {
    title: "بنرهای تبلیغاتی هیرو ۵۰/۵۰",
    subtitle: "مدیریت اسلایدر صفحه اصلی فروشگاه با عکس پرتره و پیشنهادهای ویژه",
  },
  bank: {
    title: "تنظیمات حساب بانکی و کارت به کارت",
    subtitle: "ویرایش شماره کارت، شبا و نام صاحب حساب نمایش داده شده در سبد خرید",
  },
  taxonomy: {
    title: "دسته‌بندی‌ها و برندها",
    subtitle: "ساماندهی دسته‌های دارویی و شرکت‌های سازنده دارو",
  },
  users: {
    title: "مدیریت کاربران و مشتریان",
    subtitle: "مشاهده خریداران، شماره تماس‌ها و سابقه خرید",
  },
};

export function AdminTopbar({
  currentTab,
  onOpenMobileMenu,
  onRefresh,
  isRefreshing = false,
}: AdminTopbarProps) {
  const [persianDate, setPersianDate] = useState<string>("");

  useEffect(() => {
    try {
      const now = new Date();
      const formatted = new Intl.DateTimeFormat("fa-IR", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      }).format(now);
      setPersianDate(formatted);
    } catch {
      setPersianDate("امروز");
    }
  }, []);

  const meta = tabTitles[currentTab] || {
    title: "پنل مدیریت",
    subtitle: "داروخانه آنلاین AZ",
  };

  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200/80 px-4 md:px-8 py-3.5 flex items-center justify-between gap-4">
      {/* Left: Mobile Toggle & Title */}
      <div className="flex items-center gap-3">
        <button
          onClick={onOpenMobileMenu}
          className="p-2 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 md:hidden"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div>
          <h2 className="text-base md:text-lg font-bold text-slate-900 tracking-tight">
            {meta.title}
          </h2>
          <p className="text-xs text-slate-500 hidden sm:block mt-0.5">
            {meta.subtitle}
          </p>
        </div>
      </div>

      {/* Right: Cloud Sync Badges, Date & Actions */}
      <div className="flex items-center gap-2.5 md:gap-3">
        {/* Cloudflare R2 Status Pill */}
        <div className="hidden lg:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200/60 text-emerald-700 text-xs font-medium">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <Cloud className="w-3.5 h-3.5 text-emerald-600" />
          <span>Cloudflare R2 فعال</span>
        </div>

        {/* Database Status Pill */}
        <div className="hidden xl:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-100 border border-slate-200 text-slate-700 text-xs font-medium">
          <Database className="w-3.5 h-3.5 text-slate-500" />
          <span>Supabase متصل</span>
        </div>

        {/* Persian Date */}
        {persianDate && (
          <div className="hidden sm:flex items-center gap-1.5 text-xs text-slate-500 bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-200/70">
            <Calendar className="w-3.5 h-3.5 text-slate-400" />
            <span>{persianDate}</span>
          </div>
        )}

        {/* Refresh Button */}
        <Button
          variant="outline"
          size="sm"
          onClick={onRefresh}
          disabled={isRefreshing}
          className="h-9 px-3 gap-1.5 text-xs font-medium rounded-xl border-slate-200 hover:bg-slate-50"
          title="بروزرسانی داده‌ها"
        >
          <RefreshCw
            className={`w-3.5 h-3.5 text-slate-600 ${
              isRefreshing ? "animate-spin text-emerald-600" : ""
            }`}
          />
          <span className="hidden sm:inline">بروزرسانی</span>
        </Button>

        {/* View Storefront */}
        <a
          href="http://localhost:3000"
          target="_blank"
          rel="noopener noreferrer"
          className="hidden md:inline-flex items-center gap-1.5 h-9 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium transition-colors"
        >
          <span>سایت اصلی</span>
          <ExternalLink className="w-3 h-3 text-slate-300" />
        </a>
      </div>
    </header>
  );
}
