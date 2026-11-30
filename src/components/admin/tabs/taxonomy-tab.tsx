"use client";

import React, { useState } from "react";
import {
  FolderTree,
  Tag,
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

interface TaxonomyTabProps {
  categories: any[];
  brands: any[];
  onRefreshTaxonomy: () => void;
}

export function TaxonomyTab({
  categories = [],
  brands = [],
  onRefreshTaxonomy,
}: TaxonomyTabProps) {
  const [activeSubTab, setActiveSubTab] = useState<"categories" | "brands">("categories");
  const [search, setSearch] = useState("");

  // Category Modal
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [categoryName, setCategoryName] = useState("");
  const [categoryDesc, setCategoryDesc] = useState("");
  const [isSubmittingCat, setIsSubmittingCat] = useState(false);

  // Brand Modal
  const [isBrandModalOpen, setIsBrandModalOpen] = useState(false);
  const [brandName, setBrandName] = useState("");
  const [brandDesc, setBrandDesc] = useState("");
  const [isSubmittingBrand, setIsSubmittingBrand] = useState(false);

  const filteredCategories = categories.filter((c) =>
    c.name?.toLowerCase().includes(search.toLowerCase())
  );

  const filteredBrands = brands.filter((b) =>
    b.name?.toLowerCase().includes(search.toLowerCase())
  );

  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!categoryName.trim()) {
      toast.error("نام دسته‌بندی الزامی است.");
      return;
    }

    try {
      setIsSubmittingCat(true);
      const res = await fetch("/api/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: categoryName.trim(),
          description: categoryDesc.trim() || null,
        }),
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "خطا در ثبت دسته‌بندی");
      }

      toast.success("دسته‌بندی جدید با موفقیت اضافه شد.");
      setCategoryName("");
      setCategoryDesc("");
      setIsCategoryModalOpen(false);
      onRefreshTaxonomy();
    } catch (err: any) {
      toast.error(err.message || "خطا در ثبت دسته‌بندی");
    } finally {
      setIsSubmittingCat(false);
    }
  };

  const handleCreateBrand = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!brandName.trim()) {
      toast.error("نام برند الزامی است.");
      return;
    }

    try {
      setIsSubmittingBrand(true);
      const res = await fetch("/api/brands", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: brandName.trim(),
          description: brandDesc.trim() || null,
        }),
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "خطا در ثبت برند");
      }

      toast.success("برند جدید با موفقیت ثبت شد.");
      setBrandName("");
      setBrandDesc("");
      setIsBrandModalOpen(false);
      onRefreshTaxonomy();
    } catch (err: any) {
      toast.error(err.message || "خطا در ثبت برند");
    } finally {
      setIsSubmittingBrand(false);
    }
  };

  const handleDeleteCategory = async (id: string, name: string) => {
    if (!confirm(`آیا از حذف دسته‌بندی «${name}» اطمینان دارید؟`)) return;

    try {
      const res = await fetch(`/api/categories?id=${id}`, {
        method: "DELETE",
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "خطا در حذف دسته‌بندی");
      }

      toast.success("دسته‌بندی حذف شد.");
      onRefreshTaxonomy();
    } catch (err: any) {
      toast.error(err.message || "خطا در حذف");
    }
  };

  const handleDeleteBrand = async (id: string, name: string) => {
    if (!confirm(`آیا از حذف برند «${name}» اطمینان دارید؟`)) return;

    try {
      const res = await fetch(`/api/brands?id=${id}`, {
        method: "DELETE",
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "خطا در حذف برند");
      }

      toast.success("برند حذف شد.");
      onRefreshTaxonomy();
    } catch (err: any) {
      toast.error(err.message || "خطا در حذف");
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Toggle & Add Actions */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs">
        {/* Sub-tab pills */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveSubTab("categories")}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-medium transition-colors cursor-pointer ${
              activeSubTab === "categories"
                ? "bg-emerald-600 text-white font-semibold shadow-xs"
                : "bg-slate-50 text-slate-600 hover:bg-slate-100"
            }`}
          >
            دسته‌بندی‌های دارویی ({categories.length})
          </button>
          <button
            onClick={() => setActiveSubTab("brands")}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-medium transition-colors cursor-pointer ${
              activeSubTab === "brands"
                ? "bg-emerald-600 text-white font-semibold shadow-xs"
                : "bg-slate-50 text-slate-600 hover:bg-slate-100"
            }`}
          >
            شرکت‌ها و برندها ({brands.length})
          </button>
        </div>

        {/* Search & Add Button */}
        <div className="flex items-center gap-2">
          <div className="relative w-48 sm:w-60">
            <Search className="w-3.5 h-3.5 absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="جستجو..."
              className="pr-9 text-xs h-9 rounded-xl"
            />
          </div>

          <Button
            onClick={() =>
              activeSubTab === "categories"
                ? setIsCategoryModalOpen(true)
                : setIsBrandModalOpen(true)
            }
            className="h-9 px-3 text-xs font-semibold rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white gap-1 shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>
              {activeSubTab === "categories" ? "افزودن دسته‌بندی" : "افزودن برند"}
            </span>
          </Button>
        </div>
      </div>

      {/* Categories Table View */}
      {activeSubTab === "categories" && (
        <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-xs">
          <table className="w-full text-right text-xs">
            <thead className="bg-slate-50/80 text-slate-600 border-b border-slate-200/80 font-bold">
              <tr>
                <th className="py-3 px-4">نام دسته‌بندی</th>
                <th className="py-3 px-4">نام انگلیسی / شناسه (Slug)</th>
                <th className="py-3 px-4">توضیحات</th>
                <th className="py-3 px-4">تعداد داروهای متصل</th>
                <th className="py-3 px-4 text-center">حذف</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredCategories.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-slate-400">
                    هیچ دسته‌بندی‌ای یافت نشد.
                  </td>
                </tr>
              ) : (
                filteredCategories.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3.5 px-4 font-bold text-slate-900">
                      {c.name}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-[11px] text-slate-500" dir="ltr">
                      {c.slug}
                    </td>
                    <td className="py-3.5 px-4 text-slate-500 max-w-xs truncate">
                      {c.description || "—"}
                    </td>
                    <td className="py-3.5 px-4 font-bold text-slate-800">
                      {(c.productsCount || 0).toLocaleString("fa-IR")} قلم
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      <button
                        onClick={() => handleDeleteCategory(c.id, c.name)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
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
      )}

      {/* Brands Table View */}
      {activeSubTab === "brands" && (
        <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-xs">
          <table className="w-full text-right text-xs">
            <thead className="bg-slate-50/80 text-slate-600 border-b border-slate-200/80 font-bold">
              <tr>
                <th className="py-3 px-4">نام برند / شرکت سازنده</th>
                <th className="py-3 px-4">شناسه یکتا (Slug)</th>
                <th className="py-3 px-4">توضیحات برند</th>
                <th className="py-3 px-4">تعداد محصولات</th>
                <th className="py-3 px-4 text-center">حذف</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredBrands.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-slate-400">
                    هیچ برندی یافت نشد.
                  </td>
                </tr>
              ) : (
                filteredBrands.map((b) => (
                  <tr key={b.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3.5 px-4 font-bold text-slate-900">
                      {b.name}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-[11px] text-slate-500" dir="ltr">
                      {b.slug}
                    </td>
                    <td className="py-3.5 px-4 text-slate-500 max-w-xs truncate">
                      {b.description || "—"}
                    </td>
                    <td className="py-3.5 px-4 font-bold text-slate-800">
                      {(b.productsCount || 0).toLocaleString("fa-IR")} قلم
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      <button
                        onClick={() => handleDeleteBrand(b.id, b.name)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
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
      )}

      {/* Modal: Create Category */}
      {isCategoryModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-md w-full p-6 space-y-4 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-base font-bold text-slate-900">
                افزودن دسته‌بندی دارویی جدید
              </h3>
              <button
                onClick={() => setIsCategoryModalOpen(false)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateCategory} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  نام دسته‌بندی *
                </label>
                <Input
                  value={categoryName}
                  onChange={(e) => setCategoryName(e.target.value)}
                  placeholder="مثال: مکمل‌های قلب و عروق"
                  required
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  توضیحات کوتاه
                </label>
                <textarea
                  rows={2}
                  value={categoryDesc}
                  onChange={(e) => setCategoryDesc(e.target.value)}
                  placeholder="اختیاری..."
                  className="w-full rounded-xl border border-slate-200 bg-white p-2.5 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsCategoryModalOpen(false)}
                  className="text-xs rounded-xl"
                >
                  انصراف
                </Button>
                <Button
                  type="submit"
                  disabled={isSubmittingCat}
                  className="text-xs rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white"
                >
                  {isSubmittingCat ? "در حال ثبت..." : "افزودن دسته‌بندی"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Create Brand */}
      {isBrandModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-md w-full p-6 space-y-4 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-base font-bold text-slate-900">
                افزودن برند / شرکت سازنده جدید
              </h3>
              <button
                onClick={() => setIsBrandModalOpen(false)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateBrand} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  نام برند دارویی *
                </label>
                <Input
                  value={brandName}
                  onChange={(e) => setBrandName(e.target.value)}
                  placeholder="مثال: داروسازی دکتر عبیدی"
                  required
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  توضیحات برند
                </label>
                <textarea
                  rows={2}
                  value={brandDesc}
                  onChange={(e) => setBrandDesc(e.target.value)}
                  placeholder="اختیاری..."
                  className="w-full rounded-xl border border-slate-200 bg-white p-2.5 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsBrandModalOpen(false)}
                  className="text-xs rounded-xl"
                >
                  انصراف
                </Button>
                <Button
                  type="submit"
                  disabled={isSubmittingBrand}
                  className="text-xs rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white"
                >
                  {isSubmittingBrand ? "در حال ثبت..." : "افزودن برند"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
