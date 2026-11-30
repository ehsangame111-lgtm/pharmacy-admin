"use client";

import React, { useState } from "react";
import {
  FolderTree,
  Plus,
  Trash2,
  Boxes,
  Check,
  X,
  Loader2,
  Search,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";

interface CategoriesTabProps {
  categories: any[];
  onRefreshCategories: () => void;
}

export function CategoriesTab({
  categories = [],
  onRefreshCategories,
}: CategoriesTabProps) {
  const [search, setSearch] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const filteredCategories = categories.filter((c) =>
    c.name?.toLowerCase().includes(search.toLowerCase()) ||
    c.slug?.toLowerCase().includes(search.toLowerCase())
  );

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error("نام دسته‌بندی الزامی است.");
      return;
    }

    try {
      setIsSubmitting(true);
      const res = await fetch("/api/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          description: description.trim() || null,
        }),
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "خطا در ثبت دسته‌بندی");
      }

      toast.success("دسته‌بندی جدید با موفقیت اضافه شد.");
      setName("");
      setDescription("");
      setIsModalOpen(false);
      onRefreshCategories();
    } catch (err: any) {
      toast.error(err.message || "خطا در ثبت دسته‌بندی");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string, catName: string) => {
    if (!confirm(`آیا از حذف دسته‌بندی «${catName}» اطمینان دارید؟`)) return;

    try {
      setDeletingId(id);
      const res = await fetch(`/api/categories?id=${id}`, {
        method: "DELETE",
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "خطا در حذف دسته‌بندی");
      }

      toast.success("دسته‌بندی با موفقیت حذف شد.");
      onRefreshCategories();
    } catch (err: any) {
      toast.error(err.message || "خطا در حذف دسته‌بندی");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner Notice */}
      <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-md">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
            <FolderTree className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-white">
              مدیریت دسته‌بندی‌های تخصصی داروها ({categories.length} دسته)
            </h4>
            <p className="text-xs text-slate-400 mt-0.5">
              دسته‌بندی‌های دارویی در منوی سایت، فیلتر محصولات و دسترسی سریع کاربران نمایش داده می‌شوند.
            </p>
          </div>
        </div>

        <Button
          onClick={() => setIsModalOpen(true)}
          className="h-9 px-4 text-xs font-bold rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white gap-1.5 shrink-0 shadow-lg shadow-emerald-900/30"
        >
          <Plus className="w-4 h-4" />
          <span>افزودن دسته‌بندی جدید</span>
        </Button>
      </div>

      {/* Search Bar */}
      <div className="flex items-center justify-between gap-3 bg-slate-900/80 p-4 rounded-2xl border border-slate-800 shadow-xl">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="جستجوی دسته‌بندی با نام یا شناسه انگلیسی..."
            className="pr-10 text-xs h-9"
          />
        </div>
      </div>

      {/* Categories Table */}
      <div className="bg-slate-900/80 rounded-2xl border border-slate-800 overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-right text-xs">
            <thead className="bg-slate-800/80 text-slate-300 border-b border-slate-700/80 font-bold">
              <tr>
                <th className="py-3 px-4">نام دسته‌بندی</th>
                <th className="py-3 px-4">شناسه یکتا (Slug)</th>
                <th className="py-3 px-4">توضیحات و کاربرد</th>
                <th className="py-3 px-4">تعداد داروهای متصل</th>
                <th className="py-3 px-4 text-center">عملیات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 text-slate-300">
              {filteredCategories.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-slate-500">
                    دسته‌بندی با این مشخصات یافت نشد.
                  </td>
                </tr>
              ) : (
                filteredCategories.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="py-3.5 px-4 font-bold text-white flex items-center gap-2">
                      <FolderTree className="w-4 h-4 text-emerald-400 shrink-0" />
                      <span>{c.name}</span>
                    </td>

                    <td className="py-3.5 px-4 font-mono text-slate-400" dir="ltr">
                      {c.slug}
                    </td>

                    <td className="py-3.5 px-4 text-slate-400 max-w-sm truncate">
                      {c.description || "—"}
                    </td>

                    <td className="py-3.5 px-4">
                      <Badge variant="success">
                        {(c.productsCount || 0).toLocaleString("fa-IR")} قلم دارو
                      </Badge>
                    </td>

                    <td className="py-3.5 px-4 text-center">
                      <button
                        onClick={() => handleDelete(c.id, c.name)}
                        disabled={deletingId === c.id}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
                        title="حذف دسته‌بندی"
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

      {/* Modal: Create Category */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-slate-900 rounded-3xl border border-slate-800 shadow-2xl max-w-md w-full p-6 space-y-4 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <FolderTree className="w-4 h-4 text-emerald-400" />
                <span>افزودن دسته‌بندی دارویی جدید</span>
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
                  نام فارسی دسته‌بندی *
                </label>
                <Input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="مثال: ویتامین‌ها و مکمل‌های غذایی"
                  required
                />
              </div>

              <div>
                <label className="block font-bold text-slate-300 mb-1">
                  توضیحات کوتاه
                </label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="توضیحاتی برای آشنایی خریداران و بهینه‌سازی سئو..."
                  className="w-full rounded-xl border border-slate-700 bg-slate-800/90 p-3 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-emerald-500"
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
                  {isSubmitting ? "در حال ثبت..." : "ثبت دسته‌بندی"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
