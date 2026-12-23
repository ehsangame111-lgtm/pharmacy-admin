"use client";

import { storefront } from "@/lib/storefront";
import React, { useState, useEffect } from "react";
import {
  Menu,
  RefreshCw,
  ExternalLink,
  Cloud,
  Database,
  Calendar,
  Send,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { AdminTab } from "./admin-sidebar";
import { toast } from "sonner";

interface AdminTopbarProps {
  currentTab: AdminTab;
  onOpenMobileMenu: () => void;
  onRefresh: () => void;
  isRefreshing?: boolean;
}

const tabTitles: Record<AdminTab, { title: string; subtitle: string }> = {
  dashboard: {
    title: "داشبورد و وضعیت کل سیستم",
    subtitle: "بررسی کلی فروش، موجودی انبار، هشدارهای انقضا و فیش‌های بانکی",
  },
  orders: {
    title: "مدیریت سفارش‌ها و فیش‌های بانکی",
    subtitle: "بررسی فیش‌های کارت به کارت، تأیید و صدور کد رهگیری پستی",
  },
  products: {
    title: "کاتالوگ و مدیریت داروها",
    subtitle: "افزودن، ویرایش، قیمت‌گذاری و آپلود مستقیم عکس در Cloudflare R2",
  },
  categories: {
    title: "دسته‌بندی‌های دارویی و مکمل‌ها",
    subtitle: "ساماندهی دسته‌بندی‌های تخصصی و ساختار درختی داروها",
  },
  brands: {
    title: "شرکت‌ها و برندهای داروسازی",
    subtitle: "مدیریت کمپانی‌های داروسازی معتبر داخلی و بین‌المللی",
  },
  inventory: {
    title: "انبارداری و کنترل تاریخ انقضا (FEFO)",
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
  coupons: {
    title: "کدهای تخفیف و کوپن‌های تبلیغاتی",
    subtitle: "تعریف کدهای تخفیف درصدی یا مبلغ ثابت و تعیین سقف سفارش",
  },
  cities: {
    title: "شهرهای ارسال و تعرفه پیک و پست",
    subtitle: "تعیین محدوده پوشش‌دهی تهران، شهرستان‌ها و هزینه ارسال اکسپرس",
  },
  users: {
    title: "مدیریت کاربران و خریداران داروخانه",
    subtitle: "مشاهده خریداران، شماره تماس‌ها، سابقه خرید و نقش‌های کاربری",
  },
  r2: {
    title: "تنظیمات فضای ابری Cloudflare R2",
    subtitle: "مدیریت باکت اختصاصی فروشگاه و توزیع پرسرعت مدیا",
  },
};

export function AdminTopbar({
  currentTab,
  onOpenMobileMenu,
  onRefresh,
  isRefreshing = false,
}: AdminTopbarProps) {
  const [persianDate, setPersianDate] = useState<string>("");
  const [isTestingTelegram, setIsTestingTelegram] = useState(false);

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

  const handleTestTelegram = async () => {
    try {
      setIsTestingTelegram(true);
      const res = await fetch("/api/telegram/test", { method: "POST" });
      const data = await res.json();
      if (data.success) {
        toast.success(`پیام تست با موفقیت به تلگرام ارسال شد! (شناسه چت: ${data.chatId || "ثبت‌شده"})`);
      } else {
        toast.warning(data.message || "لطفاً ابتدا ربات تلگرام را استارت کنید.");
      }
    } catch (e: any) {
      toast.error("خطا در برقراری ارتباط با بات تلگرام");
    } finally {
      setIsTestingTelegram(false);
    }
  };

  const meta = tabTitles[currentTab] || {
    title: "پنل مدیریت",
    subtitle: "داروخانه آنلاین AZ",
  };

  return (
    <header className="sticky top-0 z-30 bg-slate-900/90 backdrop-blur-md border-b border-slate-800 px-4 md:px-6 py-3 flex items-center justify-between gap-4">
      {/* Left: Mobile Toggle & Title */}
      <div className="flex items-center gap-3">
        <button
          onClick={onOpenMobileMenu}
          className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 md:hidden"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div>
          <h2 className="text-sm md:text-base font-black text-white tracking-tight">
            {meta.title}
          </h2>
          <p className="text-[11px] text-slate-400 hidden sm:block mt-0.5">
            {meta.subtitle}
          </p>
        </div>
      </div>

      {/* Right: Actions, Telegram test, Date & Sync */}
      <div className="flex items-center gap-2 md:gap-3">
        {/* Telegram Test Button */}
        <Button
          variant="outline"
          size="sm"
          onClick={handleTestTelegram}
          disabled={isTestingTelegram}
          className="h-8.5 px-3 text-xs font-bold rounded-xl bg-sky-950/60 border-sky-800/80 text-sky-300 hover:bg-sky-900 hover:text-white gap-1.5"
          title="تست ارسال وب‌هوک به بات تلگرام"
        >
          {isTestingTelegram ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <Send className="w-3.5 h-3.5 text-sky-400" />
          )}
          <span className="hidden md:inline">تست تلگرام</span>
        </Button>

        {/* Cloudflare R2 Status Pill */}
        <div className="hidden lg:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-950/60 border border-emerald-800/60 text-emerald-300 text-[11px] font-bold">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <Cloud className="w-3 h-3 text-emerald-400" />
          <span>Cloudflare R2 فعال</span>
        </div>

        {/* Database Status Pill */}
        <div className="hidden xl:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-800/80 border border-slate-700 text-slate-300 text-[11px] font-bold">
          <Database className="w-3 h-3 text-emerald-400" />
          <span>Supabase متصل</span>
        </div>

        {/* Persian Date */}
        {persianDate && (
          <div className="hidden sm:flex items-center gap-1.5 text-[11px] text-slate-300 bg-slate-800/80 px-2.5 py-1 rounded-xl border border-slate-700">
            <Calendar className="w-3 h-3 text-slate-400" />
            <span>{persianDate}</span>
          </div>
        )}

        {/* Refresh Button */}
        <Button
          variant="outline"
          size="sm"
          onClick={onRefresh}
          disabled={isRefreshing}
          className="h-8.5 px-3 gap-1.5 text-xs font-bold rounded-xl border-slate-700 bg-slate-800/80 text-slate-200 hover:bg-slate-700 hover:text-white"
          title="همگام‌سازی دیتابیس"
        >
          <RefreshCw
            className={`w-3.5 h-3.5 text-slate-400 ${
              isRefreshing ? "animate-spin text-emerald-400" : ""
            }`}
          />
          <span className="hidden sm:inline">همگام‌سازی</span>
        </Button>

        {/* View Storefront */}
        <a
          href={storefront}
          target="_blank"
          rel="noopener noreferrer"
          className="hidden md:inline-flex items-center gap-1.5 h-8.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-all shadow-md shadow-emerald-950"
        >
          <span>سایت اصلی</span>
          <ExternalLink className="w-3 h-3 text-white" />
        </a>
      </div>
    </header>
  );
}
