"use client";

import React, { useState, useRef } from "react";
import Image from "next/image";
import {
  Plus,
  Search,
  Filter,
  Pencil,
  Trash2,
  UploadCloud,
  Check,
  X,
  Pill,
  ShieldAlert,
  Boxes,
  Loader2,
  Sparkles,
  ExternalLink,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { formatToman } from "@/lib/utils";
import { toast } from "sonner";

interface ProductsTabProps {
  products: any[];
  categories: any[];
  brands: any[];
  onRefreshProducts: () => void;
}

export function ProductsTab({
  products = [],
  categories = [],
  brands = [],
  onRefreshProducts,
}: ProductsTabProps) {
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<any | null>(null);
  const [isDeleting, setIsDeleting] = useState<string | null>(null);

  // Form State
  const [formData, setFormData] = useState({
    name: "",
    sku: "",
    categoryId: "",
    brandId: "",
    price: "",
    costPrice: "",
    discountPrice: "",
    requiresPrescription: false,
    storageConditions: "دمای اتاق (۱۵ تا ۲۵ درجه)",
    dosageInstructions: "",
    description: "",
    batchNumber: "BTH-2026-INIT",
    quantity: "10",
    expiryDate: "2028-01-01",
    warehouseLocation: "قفسه اصلی A",
    imageUrl: "",
  });

  const [isUploading, setIsUploading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Filter products
  const filteredProducts = products.filter((p) => {
    const matchesSearch =
      p.name?.toLowerCase().includes(search.toLowerCase()) ||
      p.sku?.toLowerCase().includes(search.toLowerCase());

    const matchesCategory =
      selectedCategory === "all" || p.categoryId === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  const openCreateModal = () => {
    setEditingProduct(null);
    setFormData({
      name: "",
      sku: `AZ-${Date.now().toString().slice(-6)}`,
      categoryId: categories[0]?.id || "",
      brandId: brands[0]?.id || "",
      price: "",
      costPrice: "",
      discountPrice: "",
      requiresPrescription: false,
      storageConditions: "دمای اتاق (۱۵ تا ۲۵ درجه)",
      dosageInstructions: "",
      description: "",
      batchNumber: `BTH-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 900)}`,
      quantity: "20",
      expiryDate: new Date(Date.now() + 730 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
      warehouseLocation: "قفسه اصلی A",
      imageUrl: "",
    });
    setIsModalOpen(true);
  };

  const openEditModal = (product: any) => {
    setEditingProduct(product);
    const primaryImg = product.images?.[0]?.imageUrl || "";
    const firstBatch = product.inventory?.[0] || {};

    setFormData({
      name: product.name || "",
      sku: product.sku || "",
      categoryId: product.categoryId || categories[0]?.id || "",
      brandId: product.brandId || "",
      price: product.price?.toString() || "",
      costPrice: product.costPrice?.toString() || "",
      discountPrice: product.discountPrice?.toString() || "",
      requiresPrescription: Boolean(product.requiresPrescription),
      storageConditions: product.storageConditions || "دمای اتاق (۱۵ تا ۲۵ درجه)",
      dosageInstructions: product.dosageInstructions || "",
      description: product.description || "",
      batchNumber: firstBatch.batchNumber || "BTH-2026-EDIT",
      quantity: firstBatch.quantity?.toString() || "10",
      expiryDate: firstBatch.expiryDate
        ? new Date(firstBatch.expiryDate).toISOString().split("T")[0]
        : "2028-01-01",
      warehouseLocation: firstBatch.warehouseLocation || "قفسه اصلی A",
      imageUrl: primaryImg,
    });
    setIsModalOpen(true);
  };

  // Cloudflare R2 Upload
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setIsUploading(true);
      const data = new FormData();
      data.append("file", file);
      data.append("folder", "products");

      const res = await fetch("/api/upload", {
        method: "POST",
        body: data,
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "خطا در آپلود عکس در Cloudflare R2");
      }

      setFormData((prev) => ({ ...prev, imageUrl: json.url }));
      toast.success("تصویر دارو با موفقیت در فضای ابری Cloudflare R2 ذخیره شد.");
    } catch (err: any) {
      toast.error(err.message || "خطا در آپلود فایل");
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.price || !formData.categoryId) {
      toast.error("لطفاً نام دارو، قیمت و دسته‌بندی را وارد نمایید.");
      return;
    }

    try {
      setIsSubmitting(true);
      const isEdit = Boolean(editingProduct);
      const endpoint = "/api/products";
      const method = isEdit ? "PUT" : "POST";

      const payload = {
        ...(isEdit ? { id: editingProduct.id } : {}),
        name: formData.name.trim(),
        sku: formData.sku.trim(),
        categoryId: formData.categoryId,
        brandId: formData.brandId || null,
        price: Number(formData.price),
        costPrice: formData.costPrice ? Number(formData.costPrice) : null,
        discountPrice: formData.discountPrice ? Number(formData.discountPrice) : null,
        requiresPrescription: formData.requiresPrescription,
        storageConditions: formData.storageConditions,
        dosageInstructions: formData.dosageInstructions,
        description: formData.description,
        batchNumber: formData.batchNumber,
        quantity: Number(formData.quantity) || 0,
        expiryDate: formData.expiryDate,
        warehouseLocation: formData.warehouseLocation,
        imageUrl: formData.imageUrl || null,
      };

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "خطا در ذخیره دارو");
      }

      toast.success(isEdit ? "دارو با موفقیت ویرایش شد." : "داروی جدید در سیستم ثبت شد.");
      setIsModalOpen(false);
      onRefreshProducts();
    } catch (err: any) {
      toast.error(err.message || "خطا در ثبت دارو");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`آیا از حذف داروی «${name}» اطمینان دارید؟`)) return;

    try {
      setIsDeleting(id);
      const res = await fetch(`/api/products?id=${id}`, {
        method: "DELETE",
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "خطا در حذف دارو");
      }

      toast.success("دارو با موفقیت حذف شد.");
      onRefreshProducts();
    } catch (err: any) {
      toast.error(err.message || "خطا در حذف دارو");
    } finally {
      setIsDeleting(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Controls */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 flex-1">
          {/* Search */}
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="جستجوی نام دارو، کد SKU یا برند..."
              className="pr-10 text-xs h-9 rounded-xl"
            />
          </div>

          {/* Category Filter */}
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="bg-slate-50 border border-slate-200 text-slate-700 text-xs rounded-xl px-3 h-9 focus:outline-none focus:ring-1 focus:ring-emerald-500 cursor-pointer"
          >
            <option value="all">همه دسته‌بندی‌ها ({products.length})</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        {/* Add Product Button */}
        <Button
          onClick={openCreateModal}
          className="h-9 px-4 text-xs font-semibold rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white gap-1.5 shrink-0 shadow-xs"
        >
          <Plus className="w-4 h-4" />
          <span>افزودن داروی جدید</span>
        </Button>
      </div>

      {/* Products Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-right text-xs">
            <thead className="bg-slate-50/80 text-slate-600 border-b border-slate-200/80 font-bold">
              <tr>
                <th className="py-3 px-4">تصویر</th>
                <th className="py-3 px-4">نام دارو و کد اختصاصی (SKU)</th>
                <th className="py-3 px-4">دسته‌بندی و سازنده</th>
                <th className="py-3 px-4">قیمت فروش</th>
                <th className="py-3 px-4">موجودی انبار</th>
                <th className="py-3 px-4">نوع دارو</th>
                <th className="py-3 px-4 text-center">عملیات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400 text-xs">
                    هیچ دارویی با این مشخصات یافت نشد.
                  </td>
                </tr>
              ) : (
                filteredProducts.map((p) => {
                  const image = p.images?.[0]?.imageUrl;
                  const totalStock = (p.inventory || []).reduce(
                    (acc: number, item: any) => acc + (Number(item.quantity) || 0),
                    0
                  );

                  return (
                    <tr key={p.id} className="hover:bg-slate-50/80 transition-colors">
                      {/* Image Thumbnail */}
                      <td className="py-3 px-4 w-16">
                        <div className="relative w-12 h-12 rounded-xl border border-slate-200 bg-slate-50 overflow-hidden flex items-center justify-center">
                          {image ? (
                            <Image
                              src={image}
                              alt={p.name}
                              fill
                              className="object-cover"
                              unoptimized
                            />
                          ) : (
                            <Pill className="w-5 h-5 text-slate-300" />
                          )}
                        </div>
                      </td>

                      {/* Name & SKU */}
                      <td className="py-3 px-4">
                        <p className="font-bold text-slate-900">{p.name}</p>
                        <p className="text-[10px] text-slate-400 font-mono mt-0.5">
                          SKU: {p.sku || "—"}
                        </p>
                      </td>

                      {/* Category & Brand */}
                      <td className="py-3 px-4">
                        <span className="inline-block px-2 py-0.5 bg-slate-100 rounded-md text-[11px] font-medium text-slate-700">
                          {p.category?.name || "بدون دسته‌بندی"}
                        </span>
                        {p.brand?.name && (
                          <p className="text-[10px] text-slate-400 mt-0.5">
                            برند: {p.brand.name}
                          </p>
                        )}
                      </td>

                      {/* Price */}
                      <td className="py-3 px-4">
                        <span className="font-bold text-slate-900">
                          {formatToman(p.price)}
                        </span>
                        {p.discountPrice && (
                          <span className="block text-[10px] text-emerald-600 line-through">
                            {formatToman(p.discountPrice)}
                          </span>
                        )}
                      </td>

                      {/* Stock Quantity */}
                      <td className="py-3 px-4">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md font-bold text-[11px] ${
                            totalStock > 20
                              ? "bg-emerald-50 text-emerald-700 border border-emerald-200/60"
                              : totalStock > 0
                              ? "bg-amber-50 text-amber-700 border border-amber-200/60"
                              : "bg-rose-50 text-rose-700 border border-rose-200/60"
                          }`}
                        >
                          <Boxes className="w-3 h-3" />
                          <span>{totalStock.toLocaleString("fa-IR")} عدد</span>
                        </span>
                      </td>

                      {/* Prescription Tag */}
                      <td className="py-3 px-4">
                        {p.requiresPrescription ? (
                          <Badge variant="prescription">نیاز به نسخه</Badge>
                        ) : (
                          <Badge variant="success">آزاد (OTC)</Badge>
                        )}
                      </td>

                      {/* Actions */}
                      <td className="py-3 px-4 text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            onClick={() => openEditModal(p)}
                            className="p-1.5 rounded-lg text-slate-600 hover:text-emerald-700 hover:bg-emerald-50 transition-colors cursor-pointer"
                            title="ویرایش دارو"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(p.id, p.name)}
                            disabled={isDeleting === p.id}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                            title="حذف دارو"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal: Add / Edit Product */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-6 animate-in fade-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                  <Pill className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    {editingProduct ? "ویرایش اطلاعات دارو" : "ثبت داروی جدید در سامانه"}
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    عکس مستقیماً در Cloudflare R2 ذخیره شده و اطلاعات در Supabase ثبت می‌شود
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleSubmit} className="space-y-5 text-xs">
              {/* Row 1: Name, SKU */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    نام فارسی دارو یا مکمل *
                  </label>
                  <Input
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="مثال: شربت استامینوفن ۱۲۰ میلی‌گرم"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    کد اختصاصی (SKU)
                  </label>
                  <Input
                    value={formData.sku}
                    onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                    placeholder="مثال: AZ-10024"
                    className="font-mono"
                  />
                </div>
              </div>

              {/* Row 2: Category & Brand */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    دسته‌بندی دارویی *
                  </label>
                  <select
                    value={formData.categoryId}
                    onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })}
                    className="w-full h-10 rounded-xl border border-slate-200 bg-white px-3 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                    required
                  >
                    <option value="">انتخاب دسته‌بندی</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    برند یا شرکت سازنده
                  </label>
                  <select
                    value={formData.brandId}
                    onChange={(e) => setFormData({ ...formData, brandId: e.target.value })}
                    className="w-full h-10 rounded-xl border border-slate-200 bg-white px-3 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                  >
                    <option value="">انتخاب برند (اختیاری)</option>
                    {brands.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Row 3: Prices */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    قیمت فروش مصرف‌کننده (تومان) *
                  </label>
                  <Input
                    type="number"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    placeholder="مثال: ۱۲۵۰۰۰"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    قیمت خرید داروساز (تومان)
                  </label>
                  <Input
                    type="number"
                    value={formData.costPrice}
                    onChange={(e) => setFormData({ ...formData, costPrice: e.target.value })}
                    placeholder="مثال: ۹۵۰۰۰"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    قیمت با تخفیف ویژه (تومان)
                  </label>
                  <Input
                    type="number"
                    value={formData.discountPrice}
                    onChange={(e) => setFormData({ ...formData, discountPrice: e.target.value })}
                    placeholder="اختیاری"
                  />
                </div>
              </div>

              {/* Row 4: Cloudflare R2 Image Uploader */}
              <div className="space-y-2">
                <label className="block text-xs font-bold text-slate-700">
                  تصویر دارو (Cloudflare R2 Storage)
                </label>

                <div className="flex flex-col sm:flex-row items-center gap-4 p-4 rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50/50">
                  {/* Preview Box */}
                  <div className="relative w-24 h-24 rounded-2xl bg-white border border-slate-200 overflow-hidden flex items-center justify-center shrink-0 shadow-xs">
                    {formData.imageUrl ? (
                      <Image
                        src={formData.imageUrl}
                        alt="پیش‌نمایش تصویر دارو"
                        fill
                        className="object-cover"
                        unoptimized
                      />
                    ) : (
                      <Pill className="w-8 h-8 text-slate-300" />
                    )}
                  </div>

                  {/* Upload Controls */}
                  <div className="flex-1 space-y-2 text-center sm:text-right">
                    <input
                      type="file"
                      ref={fileInputRef}
                      onChange={handleFileUpload}
                      accept="image/*"
                      className="hidden"
                    />

                    <div className="flex flex-wrap items-center gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={isUploading}
                        onClick={() => fileInputRef.current?.click()}
                        className="text-xs rounded-xl gap-1.5"
                      >
                        {isUploading ? (
                          <Loader2 className="w-4 h-4 animate-spin text-emerald-600" />
                        ) : (
                          <UploadCloud className="w-4 h-4 text-emerald-600" />
                        )}
                        <span>{isUploading ? "در حال آپلود در R2..." : "انتخاب و آپلود عکس جدید"}</span>
                      </Button>

                      {formData.imageUrl && (
                        <button
                          type="button"
                          onClick={() => setFormData({ ...formData, imageUrl: "" })}
                          className="text-rose-600 hover:text-rose-700 text-xs font-medium cursor-pointer"
                        >
                          حذف عکس
                        </button>
                      )}
                    </div>

                    <p className="text-[11px] text-slate-400">
                      عکس دارو مستقیماً به باکت Cloudflare R2 منتقل می‌شود (بدون پر کردن دیسک لوکال).
                    </p>
                  </div>
                </div>
              </div>

              {/* Row 5: Initial Batch & Expiry (FEFO) */}
              <div className="p-4 rounded-2xl bg-emerald-50/50 border border-emerald-100 space-y-3">
                <div className="flex items-center gap-1.5 text-emerald-900 font-bold">
                  <Boxes className="w-4 h-4 text-emerald-600" />
                  <span>اطلاعات سری ساخت و موجودی انبار اولیه (FEFO):</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                  <div>
                    <label className="block text-[11px] font-medium text-slate-700 mb-1">
                      شماره بچ / سری ساخت
                    </label>
                    <Input
                      value={formData.batchNumber}
                      onChange={(e) => setFormData({ ...formData, batchNumber: e.target.value })}
                      placeholder="BTH-2026-01"
                      className="text-xs font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-medium text-slate-700 mb-1">
                      تعداد موجودی اولیه
                    </label>
                    <Input
                      type="number"
                      value={formData.quantity}
                      onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                      placeholder="تعداد عدد"
                      className="text-xs"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-medium text-slate-700 mb-1">
                      تاریخ انقضا (YYYY-MM-DD)
                    </label>
                    <Input
                      type="date"
                      value={formData.expiryDate}
                      onChange={(e) => setFormData({ ...formData, expiryDate: e.target.value })}
                      className="text-xs"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-medium text-slate-700 mb-1">
                      محل قفسه در انبار
                    </label>
                    <Input
                      value={formData.warehouseLocation}
                      onChange={(e) => setFormData({ ...formData, warehouseLocation: e.target.value })}
                      placeholder="قفسه A-1"
                      className="text-xs"
                    />
                  </div>
                </div>
              </div>

              {/* Row 6: Toggles & Clinical notes */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    شرایط نگهداری
                  </label>
                  <Input
                    value={formData.storageConditions}
                    onChange={(e) => setFormData({ ...formData, storageConditions: e.target.value })}
                    placeholder="مثال: یخچال ۲ تا ۸ درجه سانتی‌گراد"
                  />
                </div>

                <div className="flex items-center gap-3 pt-6">
                  <input
                    type="checkbox"
                    id="requiresPrescription"
                    checked={formData.requiresPrescription}
                    onChange={(e) =>
                      setFormData({ ...formData, requiresPrescription: e.target.checked })
                    }
                    className="w-4 h-4 rounded text-emerald-600 focus:ring-emerald-500 cursor-pointer"
                  />
                  <label
                    htmlFor="requiresPrescription"
                    className="text-xs font-bold text-slate-800 cursor-pointer"
                  >
                    فروش این دارو نیازمند آپلود نسخه پزشک است
                  </label>
                </div>
              </div>

              {/* Row 7: Description */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  توضیحات و مشخصات دارویی
                </label>
                <textarea
                  rows={3}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="موارد مصرف، عوارض احتمالی و هشدارهای داروساز..."
                  className="w-full rounded-xl border border-slate-200 bg-white p-3 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                />
              </div>

              {/* Modal Actions */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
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
                  className="text-xs rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white gap-1.5"
                >
                  {isSubmitting ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Check className="w-4 h-4" />
                  )}
                  <span>{editingProduct ? "بروزرسانی اطلاعات دارو" : "ثبت نهایی دارو"}</span>
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
