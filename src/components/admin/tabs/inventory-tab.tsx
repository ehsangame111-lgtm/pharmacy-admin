"use client";

import React, { useState } from "react";
import {
  Boxes,
  Plus,
  AlertTriangle,
  Clock,
  CheckCircle2,
  Calendar,
  MapPin,
  Search,
  Filter,
  Check,
  X,
  Loader2,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { formatToman } from "@/lib/utils";
import { toast } from "sonner";

interface InventoryTabProps {
  batches: any[];
  products: any[];
  onRefreshInventory: () => void;
}

export function InventoryTab({
  batches = [],
  products = [],
  onRefreshInventory,
}: InventoryTabProps) {
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState("all");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    productId: "",
    batchNumber: "",
    quantity: "50",
    expiryDate: new Date(Date.now() + 730 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
    purchasePrice: "",
    warehouseLocation: "قفسه مرکزی A",
  });

  // Filter batches
  const filteredBatches = batches.filter((b) => {
    const matchesSearch =
      b.product?.name?.toLowerCase().includes(search.toLowerCase()) ||
      b.batchNumber?.toLowerCase().includes(search.toLowerCase()) ||
      b.warehouseLocation?.toLowerCase().includes(search.toLowerCase());

    if (!matchesSearch) return false;

    if (!b.expiryDate) return filterType === "all";
    const diffDays = Math.ceil(
      (new Date(b.expiryDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
    );

    if (filterType === "critical") return diffDays <= 60;
    if (filterType === "warning") return diffDays > 60 && diffDays <= 180;
    if (filterType === "healthy") return diffDays > 180;
    return true;
  });

  const handleAddBatch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.productId || !formData.batchNumber || !formData.quantity || !formData.expiryDate) {
      toast.error("لطفاً فیلدهای الزامی را تکمیل کنید.");
      return;
    }

    try {
      setIsSubmitting(true);
      const res = await fetch("/api/inventory", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "خطا در ثبت سری ساخت جدید");
      }

      toast.success("سری ساخت جدید با موفقیت ثبت شد.");
      setIsModalOpen(false);
      onRefreshInventory();
    } catch (err: any) {
      toast.error(err.message || "خطا در ارتباط با سرور");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner explaining FEFO */}
      <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-md">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
            <Boxes className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-white">
              سیستم انبارداری هوشمند FEFO (First Expired, First Out)
            </h4>
            <p className="text-xs text-slate-400 mt-0.5">
              داروهایی که تاریخ انقضای نزدیک‌تری دارند به صورت خودکار در صدر صف تحویل و اولویت خروج از انبار قرار می‌گیرند.
            </p>
          </div>
        </div>
        <Button
          onClick={() => {
            setFormData({
              productId: products[0]?.id || "",
              batchNumber: `BTH-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 900)}`,
              quantity: "50",
              expiryDate: new Date(Date.now() + 730 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
              purchasePrice: "",
              warehouseLocation: "قفسه مرکزی A",
            });
            setIsModalOpen(true);
          }}
          className="h-9 px-4 text-xs font-bold rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white gap-1.5 shrink-0 shadow-lg shadow-emerald-950"
        >
          <Plus className="w-4 h-4" />
          <span>ثبت سری ساخت جدید</span>
        </Button>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-slate-900/80 p-4 rounded-2xl border border-slate-800 shadow-xl">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
          {[
            { id: "all", label: "همه بچ‌ها" },
            { id: "critical", label: "بحرانی (< ۶۰ روز)" },
            { id: "warning", label: "هشدار (< ۱۸۰ روز)" },
            { id: "healthy", label: "معتبر (> ۶ ماه)" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setFilterType(tab.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-colors cursor-pointer ${
                filterType === tab.id
                  ? "bg-emerald-600 text-white shadow-md shadow-emerald-950"
                  : "bg-slate-800/80 text-slate-400 hover:text-white hover:bg-slate-800"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="جستجوی دارو، شماره بچ یا قفسه..."
            className="pr-10 text-xs h-9"
          />
        </div>
      </div>

      {/* Batches Table */}
      <div className="bg-slate-900/80 rounded-2xl border border-slate-800 overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-right text-xs">
            <thead className="bg-slate-800/80 text-slate-300 border-b border-slate-700/80 font-bold">
              <tr>
                <th className="py-3 px-4">نام دارو و دسته‌بندی</th>
                <th className="py-3 px-4">شماره سری ساخت (Batch)</th>
                <th className="py-3 px-4">محل در انبار</th>
                <th className="py-3 px-4">موجودی این بچ</th>
                <th className="py-3 px-4">تاریخ دقیق انقضا</th>
                <th className="py-3 px-4">وضعیت سلامت انقضا</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 text-slate-300">
              {filteredBatches.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-500 text-xs">
                    موردی یافت نشد.
                  </td>
                </tr>
              ) : (
                filteredBatches.map((batch) => {
                  const diffDays = batch.expiryDate
                    ? Math.ceil(
                        (new Date(batch.expiryDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
                      )
                    : 999;
                  const isExpired = diffDays <= 0;
                  const isCritical = diffDays > 0 && diffDays <= 60;
                  const isWarning = diffDays > 60 && diffDays <= 180;

                  const expiryDateFormatted = batch.expiryDate
                    ? new Intl.DateTimeFormat("fa-IR", {
                        dateStyle: "medium",
                      }).format(new Date(batch.expiryDate))
                    : "—";

                  return (
                    <tr key={batch.id} className="hover:bg-slate-800/40 transition-colors">
                      <td className="py-3.5 px-4">
                        <p className="font-bold text-white">
                          {batch.product?.name || "داروی حذف شده"}
                        </p>
                        <p className="text-[10px] text-slate-400 mt-0.5">
                          {batch.product?.category?.name || "بدون دسته"} • SKU: {batch.product?.sku || "—"}
                        </p>
                      </td>

                      <td className="py-3.5 px-4 font-mono font-bold text-white">
                        <span className="px-2 py-0.5 rounded-md bg-slate-800 border border-slate-700">
                          {batch.batchNumber}
                        </span>
                      </td>

                      <td className="py-3.5 px-4">
                        <span className="inline-flex items-center gap-1 text-slate-300">
                          <MapPin className="w-3.5 h-3.5 text-slate-500" />
                          <span>{batch.warehouseLocation || "قفسه مرکزی"}</span>
                        </span>
                      </td>

                      <td className="py-3.5 px-4">
                        <span className="font-black text-white">
                          {batch.quantity.toLocaleString("fa-IR")} عدد
                        </span>
                      </td>

                      <td className="py-3.5 px-4">
                        <span className="font-medium text-slate-200">{expiryDateFormatted}</span>
                        <span className="block text-[10px] text-slate-500 font-mono" dir="ltr">
                          {batch.expiryDate ? batch.expiryDate.split("T")[0] : ""}
                        </span>
                      </td>

                      <td className="py-3.5 px-4">
                        {isExpired ? (
                          <Badge variant="danger">منقضی شده (خروج اضطراری)</Badge>
                        ) : isCritical ? (
                          <Badge variant="danger">بحرانی ({diffDays} روز باقی‌مانده)</Badge>
                        ) : isWarning ? (
                          <Badge variant="warning">هشدار ({diffDays} روز باقی‌مانده)</Badge>
                        ) : (
                          <Badge variant="success">معتبر و استاندارد ({diffDays} روز)</Badge>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal: Add New Batch */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-slate-900 rounded-3xl border border-slate-800 shadow-2xl max-w-lg w-full p-6 space-y-6 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between pb-4 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
                  <Boxes className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">
                    ثبت سری ساخت جدید در انبار
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    افزودن پارت جدید دارویی با کد TTAC و انقضای مجزا
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddBatch} className="space-y-4 text-xs">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">
                  انتخاب داروی مقصد *
                </label>
                <select
                  value={formData.productId}
                  onChange={(e) => setFormData({ ...formData, productId: e.target.value })}
                  className="w-full h-10 rounded-xl border border-slate-700 bg-slate-800/90 px-3 text-xs text-white focus:outline-none focus:border-emerald-500"
                  required
                >
                  <option value="">انتخاب دارو</option>
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} (SKU: {p.sku || "—"})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">
                    شماره سری ساخت (Batch) *
                  </label>
                  <Input
                    value={formData.batchNumber}
                    onChange={(e) => setFormData({ ...formData, batchNumber: e.target.value })}
                    placeholder="BTH-2026-90"
                    className="font-mono text-xs"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">
                    تعداد موجودی ورودی *
                  </label>
                  <Input
                    type="number"
                    value={formData.quantity}
                    onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">
                    تاریخ انقضا *
                  </label>
                  <Input
                    type="date"
                    value={formData.expiryDate}
                    onChange={(e) => setFormData({ ...formData, expiryDate: e.target.value })}
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">
                    محل قفسه در انبار
                  </label>
                  <Input
                    value={formData.warehouseLocation}
                    onChange={(e) => setFormData({ ...formData, warehouseLocation: e.target.value })}
                    placeholder="قفسه A-2"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsModalOpen(false)}
                  className="text-xs rounded-xl"
                >
                  انصراف
                </Button>
                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="text-xs rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold gap-1.5"
                >
                  {isSubmitting ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Check className="w-4 h-4" />
                  )}
                  <span>ثبت سری ساخت</span>
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
