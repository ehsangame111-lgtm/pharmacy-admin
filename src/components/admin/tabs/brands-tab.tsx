"use client";

import React, { useState } from "react";
import Image from "next/image";
import {
  Tag,
  Plus,
  Trash2,
  Boxes,
  Check,
  X,
  Loader2,
  Search,
  Building2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";

interface BrandsTabProps {
  brands: any[];
  onRefreshBrands: () => void;
}

export function BrandsTab({
  brands = [],
  onRefreshBrands,
}: BrandsTabProps) {
  const [search, setSearch] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const filteredBrands = brands.filter((b) =>
    b.name?.toLowerCase().includes(search.toLowerCase()) ||
    b.slug?.toLowerCase().includes(search.toLowerCase())
  );

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error("نام برند الزامی است.");
      return;
    }

    try {
      setIsSubmitting(true);
      const res = await fetch("/api/brands", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          description: description.trim() || null,
        }),
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "خطا در ثبت برند");
      }

      toast.success("برند دارویی جدید با موفقیت اضافه شد.");
      setName("");
      setDescription("");
      setIsModalOpen(false);
      onRefreshBrands();
    } catch (err: any) {
      toast.error(err.message || "خطا در ثبت برند");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string, brandName: string) => {
    if (!confirm(`آیا از حذف برند «${brandName}» اطمینان دارید؟`)) return;

    try {
      setDeletingId(id);
      const res = await fetch(`/api/brands?id=${id}`, {
        method: "DELETE",
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "خطا در حذف برند");
      }

      toast.success("برند دارویی حذف شد.");
      onRefreshBrands();
    } catch (err: any) {
      toast.error(err.message || "خطا در حذف برند");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner Notice */}
      <div className="p-4 rounded-2xl bg-sky-500/10 border border-sky-500/20 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-md">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-sky-500/20 text-sky-400 flex items-center justify-center shrink-0">
            <Building2 className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-white">
              مدیریت برندها و شرکت‌های سازنده دارو ({brands.length} شرکت)
            </h4>
            <p className="text-xs text-slate-400 mt-0.5">
              شرکت‌های داروسازی معتبر تولیدکننده اقلام کاتالوگ داروخانه AZ (شامل عبیدی، داروپخش، رازک و...).
            </p>
          </div>
        </div>

        <Button
          onClick={() => setIsModalOpen(true)}
          className="h-9 px-4 text-xs font-bold rounded-xl bg-sky-600 hover:bg-sky-500 text-white gap-1.5 shrink-0 shadow-lg shadow-sky-900/30"
        >
          <Plus className="w-4 h-4" />
          <span>افزودن برند جدید</span>
        </Button>
      </div>

      {/* Search Bar */}
      <div className="flex items-center justify-between gap-3 bg-slate-900/80 p-4 rounded-2xl border border-slate-800 shadow-xl">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="جستجوی برند با نام فارسی یا انگلیسی..."
            className="pr-10 text-xs h-9"
          />
        </div>
      </div>

      {/* Brands Table */}
      <div className="bg-slate-900/80 rounded-2xl border border-slate-800 overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-right text-xs">
            <thead className="bg-slate-800/80 text-slate-300 border-b border-slate-700/80 font-bold">
              <tr>
                <th className="py-3 px-4">نام برند / شرکت</th>
                <th className="py-3 px-4">شناسه یکتا (Slug)</th>
                <th className="py-3 px-4">توضیحات و اصالت</th>
                <th className="py-3 px-4">تعداد محصولات</th>
                <th className="py-3 px-4 text-center">عملیات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 text-slate-300">
              {filteredBrands.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-slate-500">
                    برندی با این مشخصات یافت نشد.
                  </td>
                </tr>
              ) : (
                filteredBrands.map((b) => (
                  <tr key={b.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="py-3.5 px-4 font-bold text-white flex items-center gap-2">
                      <Tag className="w-4 h-4 text-sky-400 shrink-0" />
                      <span>{b.name}</span>
                    </td>

                    <td className="py-3.5 px-4 font-mono text-slate-400" dir="ltr">
                      {b.slug}
                    </td>

                    <td className="py-3.5 px-4 text-slate-400 max-w-sm truncate">
                      {b.description || "—"}
                    </td>

                    <td className="py-3.5 px-4">
                      <Badge variant="sky">
                        {(b.productsCount || 0).toLocaleString("fa-IR")} قلم دارو
                      </Badge>
                    </td>

                    <td className="py-3.5 px-4 text-center">
                      <button
                        onClick={() => handleDelete(b.id, b.name)}
                        disabled={deletingId === b.id}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
                        title="حذف برند"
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

      {/* Modal: Create Brand */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-slate-900 rounded-3xl border border-slate-800 shadow-2xl max-w-md w-full p-6 space-y-4 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Building2 className="w-4 h-4 text-sky-400" />
                <span>افزودن شرکت / برند دارویی جدید</span>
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
                  نام شرکت داروسازی *
                </label>
                <Input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="مثال: داروسازی دکتر عبیدی"
                  required
                />
              </div>

              <div>
                <label className="block font-bold text-slate-300 mb-1">
                  توضیحات برند
                </label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="توضیحات درباره استانداردها، گواهینامه‌های GMP و..."
                  className="w-full rounded-xl border border-slate-700 bg-slate-800/90 p-3 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-sky-500"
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
                  className="text-xs rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-bold"
                >
                  {isSubmitting ? "در حال ثبت..." : "ثبت برند"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
