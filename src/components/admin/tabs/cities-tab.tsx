"use client";

import React, { useState } from "react";
import {
  MapPin,
  Plus,
  Trash2,
  Truck,
  Clock,
  Check,
  X,
  Loader2,
  Search,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { formatToman } from "@/lib/utils";
import { toast } from "sonner";

interface CitiesTabProps {
  cities: any[];
  onRefreshCities: () => void;
}

export function CitiesTab({
  cities = [],
  onRefreshCities,
}: CitiesTabProps) {
  const [search, setSearch] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    name: "",
    province: "تهران",
    deliveryFee: "45000",
    estimatedHours: "۱ الی ۳ ساعت (پیک اکسپرس)",
    isActive: true,
  });

  const filteredCities = cities.filter((c) =>
    c.name?.toLowerCase().includes(search.toLowerCase()) ||
    c.province?.toLowerCase().includes(search.toLowerCase())
  );

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      toast.error("نام شهر الزامی است.");
      return;
    }

    try {
      setIsSubmitting(true);
      const res = await fetch("/api/cities", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "خطا در ثبت شهر جدید");
      }

      toast.success(`شهر ${formData.name} با موفقیت به لیست اضافه شد.`);
      setIsModalOpen(false);
      setFormData({
        name: "",
        province: "تهران",
        deliveryFee: "45000",
        estimatedHours: "۱ الی ۳ ساعت (پیک اکسپرس)",
        isActive: true,
      });
      onRefreshCities();
    } catch (err: any) {
      toast.error(err.message || "خطا در ثبت شهر");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`آیا از حذف شهر «${name}» اطمینان دارید؟`)) return;

    try {
      setDeletingId(id);
      const res = await fetch(`/api/cities?id=${id}`, {
        method: "DELETE",
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "خطا در حذف شهر");
      }

      toast.success("شهر با موفقیت حذف شد.");
      onRefreshCities();
    } catch (err: any) {
      toast.error(err.message || "خطا در حذف شهر");
    } finally {
      setDeletingId(null);
    }
  };

  const handleToggleActive = async (city: any) => {
    try {
      const res = await fetch("/api/cities", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: city.id,
          isActive: !city.isActive,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "خطا در ویرایش شهر");
      }

      toast.success(`وضعیت شهر ${city.name} تغییر یافت.`);
      onRefreshCities();
    } catch (err: any) {
      toast.error(err.message || "خطا در تغییر وضعیت");
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner Notice */}
      <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-md">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
            <MapPin className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-white">
              شهرهای تحت پوشش و تعرفه ارسال پیک و پست ({cities.length} شهر)
            </h4>
            <p className="text-xs text-slate-400 mt-0.5">
              تنظیم هزینه پیک در ۲۲ منطقه شهرداری تهران و تعرفه پست پیشتاز برای ارسال به سایر نقاط کشور.
            </p>
          </div>
        </div>

        <Button
          onClick={() => setIsModalOpen(true)}
          className="h-9 px-4 text-xs font-bold rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white gap-1.5 shrink-0 shadow-lg shadow-emerald-900/30"
        >
          <Plus className="w-4 h-4" />
          <span>افزودن شهر جدید</span>
        </Button>
      </div>

      {/* Search Bar */}
      <div className="flex items-center justify-between gap-3 bg-slate-900/80 p-4 rounded-2xl border border-slate-800 shadow-xl">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="جستجوی نام شهر یا استان..."
            className="pr-10 text-xs h-9"
          />
        </div>
      </div>

      {/* Cities Table */}
      <div className="bg-slate-900/80 rounded-2xl border border-slate-800 overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-right text-xs">
            <thead className="bg-slate-800/80 text-slate-300 border-b border-slate-700/80 font-bold">
              <tr>
                <th className="py-3 px-4">نام شهر و محدوده</th>
                <th className="py-3 px-4">استان</th>
                <th className="py-3 px-4">هزینه ارسال</th>
                <th className="py-3 px-4">زمان تقریبی تحویل</th>
                <th className="py-3 px-4">وضعیت سرویس‌دهی</th>
                <th className="py-3 px-4 text-center">عملیات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 text-slate-300">
              {filteredCities.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-500">
                    شهری ثبت نشده است.
                  </td>
                </tr>
              ) : (
                filteredCities.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="py-3.5 px-4 font-bold text-white flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-emerald-400 shrink-0" />
                      <span>{c.name}</span>
                    </td>

                    <td className="py-3.5 px-4 text-slate-400">
                      {c.province || "تهران"}
                    </td>

                    <td className="py-3.5 px-4 font-bold text-emerald-400">
                      {c.deliveryFee === 0 ? "رایگان" : formatToman(c.deliveryFee)}
                    </td>

                    <td className="py-3.5 px-4 text-slate-300 flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-slate-500" />
                      <span>{c.estimatedHours || "۱ الی ۳ ساعت"}</span>
                    </td>

                    <td className="py-3.5 px-4">
                      <button
                        onClick={() => handleToggleActive(c)}
                        className={`px-2 py-0.5 rounded-lg text-[11px] font-bold border transition-colors cursor-pointer ${
                          c.isActive
                            ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/30"
                            : "bg-slate-800 text-slate-500 border-slate-700"
                        }`}
                      >
                        {c.isActive ? "فعال در سبد خرید" : "غیرفعال"}
                      </button>
                    </td>

                    <td className="py-3.5 px-4 text-center">
                      <button
                        onClick={() => handleDelete(c.id, c.name)}
                        disabled={deletingId === c.id}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
                        title="حذف شهر"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal: Add City */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-slate-900 rounded-3xl border border-slate-800 shadow-2xl max-w-md w-full p-6 space-y-4 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <MapPin className="w-4 h-4 text-emerald-400" />
                <span>افزودن شهر / محدوده ارسال جدید</span>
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
                  نام شهر یا منطقه *
                </label>
                <Input
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="مثال: تهران (مناطق ۱ تا ۲۲) یا کرج"
                  required
                />
              </div>

              <div>
                <label className="block font-bold text-slate-300 mb-1">
                  نام استان *
                </label>
                <Input
                  value={formData.province}
                  onChange={(e) => setFormData({ ...formData, province: e.target.value })}
                  placeholder="تهران"
                  required
                />
              </div>

              <div>
                <label className="block font-bold text-slate-300 mb-1">
                  هزینه ارسال پیک / پست (تومان) *
                </label>
                <Input
                  type="number"
                  value={formData.deliveryFee}
                  onChange={(e) => setFormData({ ...formData, deliveryFee: e.target.value })}
                  placeholder="45000"
                  required
                />
              </div>

              <div>
                <label className="block font-bold text-slate-300 mb-1">
                  زمان تقریبی تحویل
                </label>
                <Input
                  value={formData.estimatedHours}
                  onChange={(e) => setFormData({ ...formData, estimatedHours: e.target.value })}
                  placeholder="۱ الی ۳ ساعت (پیک اکسپرس)"
                />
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
                  className="text-xs rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold"
                >
                  {isSubmitting ? "در حال ثبت..." : "افزودن شهر"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
