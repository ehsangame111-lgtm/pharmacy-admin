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
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
        <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-xs">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-700 flex items-center justify-center shrink-0">
              <Clock className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-amber-900">
                {pendingOrders.length} سفارش جدید در انتظار تأیید فیش بانکی است!
              </h4>
              <p className="text-xs text-amber-700 mt-0.5">
                مشتریان فیش کارت به کارت را بارگذاری کرده‌اند. لطفاً پس از تطبیق حساب، سفارش را تأیید فرمایید.
              </p>
            </div>
          </div>
          <Button
            size="sm"
            onClick={() => onNavigateTab("orders")}
            className="bg-amber-600 hover:bg-amber-700 text-white shrink-0 text-xs"
          >
            مشاهده و تأیید فیش‌ها
          </Button>
        </div>
      )}

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Total Inventory Value */}
        <Card className="hover:shadow-md transition-shadow">
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500">ارزش کل دارایی انبار</span>
              <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <TrendingUp className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-3">
              <p className="text-xl font-black text-slate-900">
                {formatToman(stats?.totalInventoryValueToman || 0)}
              </p>
              <p className="text-[11px] text-slate-400 mt-1 flex items-center gap-1">
                <span>تعداد موجودی:</span>
                <strong className="text-slate-700">
                  {(stats?.totalStockUnits || 0).toLocaleString("fa-IR")} قلم کالا
                </strong>
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Card 2: Orders */}
        <Card className="hover:shadow-md transition-shadow">
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500">کل سفارش‌های ثبت‌شده</span>
              <div className="w-9 h-9 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center">
                <ShoppingBag className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-3">
              <p className="text-xl font-black text-slate-900">
                {(stats?.totalOrders || orders.length).toLocaleString("fa-IR")}
              </p>
              <p className="text-[11px] text-amber-600 mt-1 flex items-center gap-1 font-medium">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                <span>{pendingOrders.length} فیش در انتظار بررسی</span>
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Card 3: Total Medicines Catalog */}
        <Card className="hover:shadow-md transition-shadow">
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500">تنوع داروها و کاتالوگ</span>
              <div className="w-9 h-9 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
                <Pill className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-3">
              <p className="text-xl font-black text-slate-900">
                {(stats?.totalProducts || 0).toLocaleString("fa-IR")}{" "}
                <span className="text-xs font-normal text-slate-500">دارو و مکمل</span>
              </p>
              <p className="text-[11px] text-slate-400 mt-1">
                در {(stats?.totalCategories || 0).toLocaleString("fa-IR")} دسته‌بندی تخصصی
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Card 4: FEFO Expiry Alerts */}
        <Card className="hover:shadow-md transition-shadow">
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500">هشدارهای انبار (FEFO)</span>
              <div className="w-9 h-9 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
                <AlertTriangle className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-3">
              <p className="text-xl font-black text-slate-900">
                {criticalBatches.length.toLocaleString("fa-IR")}{" "}
                <span className="text-xs font-normal text-slate-500">سری ساخت حساس</span>
              </p>
              <p className="text-[11px] text-rose-600 mt-1 font-medium">
                انقضا کمتر از ۶ ماه آینده
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Two Column Layout: Recent Orders & Expiring Batches */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Recent Orders Stream */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                آخرین سفارش‌های ثبت‌شده
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                برای تأیید فیش واریز یا ثبت کد رهگیری روی دکمه بررسی کلیک کنید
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

          <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-xs">
            {orders.length === 0 ? (
              <div className="p-8 text-center text-slate-400 text-xs">
                هنوز سفارشی ثبت نشده است.
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {orders.slice(0, 5).map((order) => {
                  const hasReceipt = Boolean(order.paymentReceiptUrl);
                  const isPending =
                    order.status === "PENDING" ||
                    order.paymentStatus === "PENDING_VERIFICATION";

                  return (
                    <div
                      key={order.id}
                      className="p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 hover:bg-slate-50/80 transition-colors"
                    >
                      <div className="flex items-start gap-3">
                        <div
                          className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                            isPending
                              ? "bg-amber-50 text-amber-600 border border-amber-200/60"
                              : "bg-emerald-50 text-emerald-600 border border-emerald-200/60"
                          }`}
                        >
                          <ShoppingBag className="w-4 h-4" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-slate-900">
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
                                  : "default"
                              }
                            >
                              {order.status === "PENDING"
                                ? "در انتظار بررسی فیش"
                                : order.status === "CONFIRMED"
                                ? "تأیید شده"
                                : order.status === "PROCESSING"
                                ? "در حال آماده‌سازی"
                                : order.status === "SHIPPED"
                                ? "ارسال شده"
                                : order.status === "DELIVERED"
                                ? "تحویل مشتری"
                                : order.status}
                            </Badge>
                          </div>
                          <p className="text-[11px] text-slate-500 mt-1">
                            مشتری:{" "}
                            <span className="font-medium text-slate-700">
                              {order.customerName ||
                                `${order.user?.firstName || ""} ${order.user?.lastName || ""}`.trim() ||
                                "ناشناس"}
                            </span>{" "}
                            • همراه: {order.customerPhone || order.user?.phone || "—"}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-end">
                        <span className="text-xs font-bold text-slate-900">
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
            <h3 className="text-sm font-bold text-slate-900">
              اقلام اولویت خروج (FEFO)
            </h3>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onNavigateTab("inventory")}
              className="text-xs text-slate-500 hover:text-slate-900"
            >
              مدیریت انبار
            </Button>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs space-y-3">
            {criticalBatches.length === 0 ? (
              <div className="py-8 text-center">
                <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto mb-2" />
                <p className="text-xs font-medium text-slate-700">
                  وضعیت انقضای تمامی داروها استاندارد است.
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
                      className="p-3 rounded-xl bg-slate-50 border border-slate-200/60 flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-slate-900 truncate">
                          {batch.product?.name || "داروی بدون نام"}
                        </p>
                        <p className="text-[10px] text-slate-400 mt-0.5">
                          بچ: {batch.batchNumber} • موقعیت: {batch.warehouseLocation || "قفسه اصلی"}
                        </p>
                      </div>

                      <div className="text-left shrink-0">
                        <Badge variant={isExpired ? "danger" : diffDays < 60 ? "warning" : "default"}>
                          {isExpired ? "منقضی شده" : `${diffDays} روز تا انقضا`}
                        </Badge>
                        <p className="text-[10px] text-slate-500 mt-1 font-medium">
                          {batch.quantity} عدد موجود
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Quick System Status Card */}
          <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200/60 text-emerald-900">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <h4 className="text-xs font-bold text-emerald-800">
                پروتکل سلامت داروخانه
              </h4>
            </div>
            <p className="text-[11px] text-emerald-700 mt-1.5 leading-relaxed">
              تمامی عکس‌های رسید بانکی و تصاویر داروها به‌صورت رمزگذاری شده در فضای ابری Cloudflare R2 ذخیره می‌گردند.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
