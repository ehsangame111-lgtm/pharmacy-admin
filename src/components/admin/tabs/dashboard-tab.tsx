"use client";

import React from "react";
import {
  TrendingUp,
  ShoppingBag,
  Pill,
  Boxes,
  FileCheck2,
  AlertTriangle,
  ArrowUpRight,
  ShieldCheck,
  Clock,
  Eye,
  CheckCircle2,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatToman } from "@/lib/utils";
import { AdminTab } from "../admin-sidebar";

interface DashboardTabProps {
  stats: any;
  orders: any[];
  inventoryBatches: any[];
  onNavigateTab: (tab: AdminTab) => void;
  onViewOrderReceipt: (order: any) => void;
}

export function DashboardTab({
  stats,
  orders = [],
  inventoryBatches = [],
  onNavigateTab,
  onViewOrderReceipt,
}: DashboardTabProps) {
  const pendingOrders = orders.filter(
    (o) => o.status === "PENDING" || o.paymentStatus === "PENDING_VERIFICATION"
  );

  const criticalBatches = inventoryBatches.filter((b) => {
    if (!b.expiryDate) return false;
    const diffDays = Math.ceil(
      (new Date(b.expiryDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
    );
    return diffDays <= 180;
  });

  return (
    <div className="space-y-6">
      {/* Pending Orders Callout Banner */}
      {pendingOrders.length > 0 && (
        <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-lg">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-300 flex items-center justify-center shrink-0">
              <Clock className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-amber-200">
                {pendingOrders.length} سفارش جدید در انتظار تأیید فیش بانکی است!
              </h4>
              <p className="text-xs text-amber-300/80 mt-0.5">
                مشتریان فیش کارت به کارت را بارگذاری کرده‌اند. لطفاً پس از تطبیق حساب، سفارش را تأیید فرمایید.
              </p>
            </div>
          </div>
          <Button
            size="sm"
            onClick={() => onNavigateTab("orders")}
            className="bg-amber-600 hover:bg-amber-500 text-white shrink-0 text-xs font-bold"
          >
            مشاهده و تأیید فیش‌ها
          </Button>
        </div>
      )}

      {/* 4 Dark KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Total Inventory Value */}
        <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 shadow-xl hover:border-slate-700 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400">ارزش کل دارایی انبار</span>
            <div className="w-9 h-9 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <p className="text-xl font-black text-white">
              {formatToman(stats?.totalInventoryValueToman || 0)}
            </p>
            <p className="text-[11px] text-slate-400 mt-1 flex items-center gap-1">
              <span>تعداد موجودی:</span>
              <strong className="text-emerald-400">
                {(stats?.totalStockUnits || 0).toLocaleString("fa-IR")} قلم کالا
              </strong>
            </p>
          </div>
        </div>

        {/* Card 2: Orders */}
        <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 shadow-xl hover:border-slate-700 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400">کل سفارش‌های ثبت‌شده</span>
            <div className="w-9 h-9 rounded-xl bg-sky-500/20 text-sky-400 flex items-center justify-center">
              <ShoppingBag className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <p className="text-xl font-black text-white">
              {(stats?.totalOrders || orders.length).toLocaleString("fa-IR")}
            </p>
            <p className="text-[11px] text-amber-400 mt-1 flex items-center gap-1 font-bold">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
              <span>{pendingOrders.length} فیش در انتظار بررسی</span>
            </p>
          </div>
        </div>

        {/* Card 3: Total Medicines Catalog */}
        <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 shadow-xl hover:border-slate-700 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400">تنوع داروها و اقلام</span>
            <div className="w-9 h-9 rounded-xl bg-purple-500/20 text-purple-300 flex items-center justify-center">
              <Pill className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <p className="text-xl font-black text-white">
              {(stats?.totalProducts || 0).toLocaleString("fa-IR")}{" "}
              <span className="text-xs font-normal text-slate-400">دارو و مکمل</span>
            </p>
            <p className="text-[11px] text-slate-400 mt-1">
              در {(stats?.totalCategories || 0).toLocaleString("fa-IR")} دسته‌بندی تخصصی
            </p>
          </div>
        </div>

        {/* Card 4: FEFO Expiry Alerts */}
        <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 shadow-xl hover:border-slate-700 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400">هشدارهای انبار (FEFO)</span>
            <div className="w-9 h-9 rounded-xl bg-rose-500/20 text-rose-400 flex items-center justify-center">
              <AlertTriangle className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <p className="text-xl font-black text-white">
              {criticalBatches.length.toLocaleString("fa-IR")}{" "}
              <span className="text-xs font-normal text-slate-400">سری ساخت حساس</span>
            </p>
            <p className="text-[11px] text-rose-400 mt-1 font-bold">
              انقضا کمتر از ۶ ماه آینده
            </p>
          </div>
        </div>
      </div>

      {/* Two Column Layout: Recent Orders & Expiring Batches */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Recent Orders Stream */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-white">
                آخرین سفارش‌های ثبت‌شده
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                برای تأیید فیش واریز یا صدور کد رهگیری پستی کلیک فرمایید
              </p>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => onNavigateTab("orders")}
              className="text-xs rounded-xl"
            >
              <span>مشاهده همه سفارش‌ها</span>
              <ArrowUpRight className="w-3.5 h-3.5 mr-1" />
            </Button>
          </div>

          <div className="bg-slate-900/80 rounded-2xl border border-slate-800 overflow-hidden shadow-xl">
            {orders.length === 0 ? (
              <div className="p-8 text-center text-slate-500 text-xs">
                هنوز سفارشی در سامانه ثبت نشده است.
              </div>
            ) : (
              <div className="divide-y divide-slate-800">
                {orders.slice(0, 5).map((order) => {
                  const hasReceipt = Boolean(order.paymentReceiptUrl);
                  const isPending =
                    order.status === "PENDING" ||
                    order.paymentStatus === "PENDING_VERIFICATION";

                  return (
                    <div
                      key={order.id}
                      className="p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 hover:bg-slate-800/40 transition-colors"
                    >
                      <div className="flex items-start gap-3">
                        <div
                          className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                            isPending
                              ? "bg-amber-500/20 text-amber-300 border border-amber-500/30"
                              : "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                          }`}
                        >
                          <ShoppingBag className="w-4 h-4" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-white">
                              سفارش #{order.orderNumber || order.id?.slice(0, 8)}
                            </span>
                            <Badge
                              variant={
                                order.status === "DELIVERED"
                                  ? "success"
                                  : order.status === "CANCELLED"
                                  ? "danger"
                                  : isPending
                                  ? "warning"
                                  : "sky"
                              }
                            >
                              {order.status === "PENDING"
                                ? "در انتظار بررسی فیش"
                                : order.status === "CONFIRMED"
                                ? "تأیید شده"
                                : order.status === "PROCESSING"
                                ? "در حال بسته‌بندی"
                                : order.status === "SHIPPED"
                                ? "ارسال شده"
                                : order.status === "DELIVERED"
                                ? "تحویل مشتری"
                                : order.status}
                            </Badge>
                          </div>
                          <p className="text-[11px] text-slate-400 mt-1">
                            مشتری:{" "}
                            <span className="font-bold text-slate-200">
                              {order.customerName ||
                                `${order.user?.firstName || ""} ${order.user?.lastName || ""}`.trim() ||
                                "ناشناس"}
                            </span>{" "}
                            • همراه: {order.customerPhone || order.user?.phone || "—"}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-end">
                        <span className="text-xs font-black text-white">
                          {formatToman(order.total)}
                        </span>

                        <Button
                          size="sm"
                          variant={hasReceipt ? "primary" : "outline"}
                          onClick={() => onViewOrderReceipt(order)}
                          className="h-8 text-xs rounded-xl gap-1"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>{hasReceipt ? "بررسی فیش" : "جزئیات"}</span>
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right 1 Col: FEFO Expiry Quick Alert List */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white">
              اقلام اولویت خروج (FEFO)
            </h3>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onNavigateTab("inventory")}
              className="text-xs text-slate-400 hover:text-white"
            >
              مدیریت انبار
            </Button>
          </div>

          <div className="bg-slate-900/80 rounded-2xl border border-slate-800 p-4 shadow-xl space-y-3">
            {criticalBatches.length === 0 ? (
              <div className="py-8 text-center">
                <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto mb-2" />
                <p className="text-xs font-bold text-slate-200">
                  وضعیت انقضای داروها استاندارد است.
                </p>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  هیچ سری ساختی تا ۶ ماه آینده منقضی نمی‌شود.
                </p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {criticalBatches.slice(0, 4).map((batch) => {
                  const diffDays = Math.ceil(
                    (new Date(batch.expiryDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
                  );
                  const isExpired = diffDays <= 0;

                  return (
                    <div
                      key={batch.id}
                      className="p-3 rounded-xl bg-slate-950/60 border border-slate-800 flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-white truncate">
                          {batch.product?.name || "داروی بدون نام"}
                        </p>
                        <p className="text-[10px] text-slate-400 mt-0.5">
                          بچ: {batch.batchNumber} • قفسه: {batch.warehouseLocation || "قفسه اصلی"}
                        </p>
                      </div>

                      <div className="text-left shrink-0">
                        <Badge variant={isExpired ? "danger" : diffDays < 60 ? "danger" : "warning"}>
                          {isExpired ? "منقضی شده" : `${diffDays} روز`}
                        </Badge>
                        <p className="text-[10px] text-slate-400 mt-1 font-bold">
                          {batch.quantity} عدد موجود
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Quick Security Card */}
          <div className="p-4 rounded-2xl bg-emerald-950/40 border border-emerald-800/60 text-emerald-300">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <h4 className="text-xs font-bold text-emerald-200">
                پروتکل سلامت و اصالت داروخانه
              </h4>
            </div>
            <p className="text-[11px] text-emerald-300/80 mt-1.5 leading-relaxed">
              تمامی عکس‌های رسید بانکی و تصاویر داروها به‌صورت مستقیم در باکت امن Cloudflare R2 ذخیره می‌گردند.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
