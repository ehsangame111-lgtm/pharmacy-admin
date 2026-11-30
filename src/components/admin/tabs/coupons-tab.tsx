"use client";

import React, { useState } from "react";
import {
  Ticket,
  Plus,
  Trash2,
  Percent,
  Calendar,
  Check,
  X,
  Loader2,
  Search,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { formatToman } from "@/lib/utils";
import { toast } from "sonner";

interface CouponsTabProps {
  coupons: any[];
  onRefreshCoupons: () => void;
}

export function CouponsTab({
  coupons = [],
  onRefreshCoupons,
}: CouponsTabProps) {
  const [search, setSearch] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    code: "",
    discountPercent: "15",
    maxDiscount: "100000",
    minOrderAmount: "300000",
    validUntil: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
  });

  const filteredCoupons = coupons.filter((c) =>
    c.code?.toLowerCase().includes(search.toLowerCase())
  );

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.code.trim() || !formData.discountPercent) {
      toast.error("کد تخفیف و درصد تخفیف الزامی هستند.");
      return;
    }

    try {
      setIsSubmitting(true);
      const res = await fetch("/api/coupons", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "خطا در ایجاد کد تخفیف");
      }

      toast.success(`کد تخفیف ${formData.code.toUpperCase()} با موفقیت ساخته شد.`);
      setIsModalOpen(false);
      setFormData({
        code: "",
        discountPercent: "15",
        maxDiscount: "100000",
        minOrderAmount: "300000",
        validUntil: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
      });
      onRefreshCoupons();
    } catch (err: any) {
      toast.error(err.message || "خطا در ثبت کد تخفیف");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string, code: string) => {
    if (!confirm(`آیا از حذف کد تخفیف «${code}» اطمینان دارید؟`)) return;

    try {
      setDeletingId(id);
      const res = await fetch(`/api/coupons?id=${id}`, {
        method: "DELETE",
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "خطا در حذف کوپن");
      }

      toast.success("کد تخفیف با موفقیت حذف شد.");
      onRefreshCoupons();
    } catch (err: any) {
      toast.error(err.message || "خطا در حذف کوپن");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner Notice */}
      <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-md">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center shrink-0">
            <Ticket className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-white">
              مدیریت کدهای تخفیف و جشنواره‌ها ({coupons.length} کوپن)
            </h4>
            <p className="text-xs text-slate-400 mt-0.5">
              مشتریان می‌توانند این کدها را در سبد خرید وارد کنند تا تخفیف روی فاکتور اعمال شود.
            </p>
          </div>
        </div>

        <Button
          onClick={() => setIsModalOpen(true)}
          className="h-9 px-4 text-xs font-bold rounded-xl bg-amber-600 hover:bg-amber-500 text-white gap-1.5 shrink-0 shadow-lg shadow-amber-900/30"
        >
          <Plus className="w-4 h-4" />
          <span>ایجاد کد تخفیف جدید</span>
        </Button>
      </div>

      {/* Search Bar */}
      <div className="flex items-center justify-between gap-3 bg-slate-900/80 p-4 rounded-2xl border border-slate-800 shadow-xl">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="جستجوی کد تخفیف..."
            className="pr-10 text-xs h-9 font-mono"
          />
        </div>
      </div>

      {/* Coupons Table */}
      <div className="bg-slate-900/80 rounded-2xl border border-slate-800 overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-right text-xs">
            <thead className="bg-slate-800/80 text-slate-300 border-b border-slate-700/80 font-bold">
              <tr>
                <th className="py-3 px-4">کد اختصاصی کوپن</th>
                <th className="py-3 px-4">درصد تخفیف</th>
                <th className="py-3 px-4">سقف تخفیف مجاز</th>
                <th className="py-3 px-4">حداقل مبلغ سفارش</th>
                <th className="py-3 px-4">مهلت اعتبار</th>
                <th className="py-3 px-4">وضعیت</th>
                <th className="py-3 px-4 text-center">عملیات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 text-slate-300">
              {filteredCoupons.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-500">
                    کد تخفیفی تعریف نشده است.
                  </td>
                </tr>
              ) : (
                filteredCoupons.map((c) => {
                  const isExpired = c.validUntil && new Date(c.validUntil) < new Date();
                  const expireFormatted = c.validUntil
                    ? new Intl.DateTimeFormat("fa-IR", { dateStyle: "medium" }).format(
                        new Date(c.validUntil)
                      )
                    : "نامحدود";

                  return (
                    <tr key={c.id} className="hover:bg-slate-800/40 transition-colors">
                      <td className="py-3.5 px-4 font-mono font-bold text-white flex items-center gap-2">
                        <span className="px-2.5 py-1 rounded-lg bg-amber-500/10 text-amber-300 border border-amber-500/30">
                          {c.code}
                        </span>
                      </td>

                      <td className="py-3.5 px-4 font-bold text-emerald-400">
                        {c.discountPercent}٪
                      </td>

                      <td className="py-3.5 px-4 text-slate-300 font-bold">
                        {c.maxDiscount ? formatToman(c.maxDiscount) : "بدون سقف"}
                      </td>

                      <td className="py-3.5 px-4 text-slate-400">
                        {c.minOrderAmount ? formatToman(c.minOrderAmount) : "بدون حداقل"}
                      </td>

                      <td className="py-3.5 px-4 text-slate-300">
                        {expireFormatted}
                      </td>

                      <td className="py-3.5 px-4">
                        {isExpired ? (
                          <Badge variant="danger">منقضی شده</Badge>
                        ) : c.isActive ? (
                          <Badge variant="success">فعال</Badge>
                        ) : (
                          <Badge variant="default">غیرفعال</Badge>
                        )}
                      </td>

                      <td className="py-3.5 px-4 text-center">
                        <button
                          onClick={() => handleDelete(c.id, c.code)}
                          disabled={deletingId === c.id}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
                          title="حذف کوپن"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal: Create Coupon */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-slate-900 rounded-3xl border border-slate-800 shadow-2xl max-w-md w-full p-6 space-y-4 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Ticket className="w-4 h-4 text-amber-400" />
                <span>تعریف کد تخفیف جدید</span>
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreate} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-300 mb-1">
                  کد کوپن (حروف انگلیسی یا عدد) *
                </label>
                <Input
                  value={formData.code}
                  onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                  placeholder="مثال: AZMEDIC15"
                  className="font-mono text-sm tracking-wider uppercase"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-300 mb-1">
                    درصد تخفیف (٪) *
                  </label>
                  <Input
                    type="number"
                    value={formData.discountPercent}
                    onChange={(e) => setFormData({ ...formData, discountPercent: e.target.value })}
                    placeholder="15"
                    min="1"
                    max="100"
                    required
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-300 mb-1">
                    سقف تخفیف (تومان)
                  </label>
                  <Input
                    type="number"
                    value={formData.maxDiscount}
                    onChange={(e) => setFormData({ ...formData, maxDiscount: e.target.value })}
                    placeholder="مثال: ۱۰۰۰۰۰"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-300 mb-1">
                    حداقل سفارش (تومان)
                  </label>
                  <Input
                    type="number"
                    value={formData.minOrderAmount}
                    onChange={(e) => setFormData({ ...formData, minOrderAmount: e.target.value })}
                    placeholder="مثال: ۳۰۰۰۰۰"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-300 mb-1">
                    تاریخ پایان اعتبار
                  </label>
                  <Input
                    type="date"
                    value={formData.validUntil}
                    onChange={(e) => setFormData({ ...formData, validUntil: e.target.value })}
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-800">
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
                  className="text-xs rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-bold"
                >
                  {isSubmitting ? "در حال ایجاد..." : "ایجاد کد تخفیف"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
