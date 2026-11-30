"use client";

import React, { useState, useRef } from "react";
import Image from "next/image";
import {
  Image as ImageIcon,
  Plus,
  Pencil,
  Trash2,
  Check,
  X,
  UploadCloud,
  Loader2,
  Eye,
  ExternalLink,
  ShoppingBag,
  Sparkles,
  ShieldCheck,
  Tag,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";

interface BannersTabProps {
  banners: any[];
  onRefreshBanners: () => void;
}

export function BannersTab({
  banners = [],
  onRefreshBanners,
}: BannersTabProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBanner, setEditingBanner] = useState<any | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const [formData, setFormData] = useState({
    title: "",
    subtitle: "",
    badge: "ویژه این ماه",
    tagText: "سلامت شما اولویت ماست",
    buttonText: "همین حالا خرید کنید",
    buttonLink: "/category/all",
    imageUrl: "",
    isActive: true,
    sortOrder: 0,
  });

  const openCreateModal = () => {
    setEditingBanner(null);
    setFormData({
      title: "",
      subtitle: "",
      badge: "پیشنهاد ویژه",
      tagText: "ارسال سریع در تهران",
      buttonText: "مشاهده محصولات",
      buttonLink: "/category/all",
      imageUrl: "",
      isActive: true,
      sortOrder: banners.length,
    });
    setIsModalOpen(true);
  };

  const openEditModal = (banner: any) => {
    setEditingBanner(banner);
    setFormData({
      title: banner.title || "",
      subtitle: banner.subtitle || "",
      badge: banner.badge || "ویژه این ماه",
      tagText: banner.tagText || "سلامت شما اولویت ماست",
      buttonText: banner.buttonText || "همین حالا خرید کنید",
      buttonLink: banner.buttonLink || "/category/all",
      imageUrl: banner.imageUrl || "",
      isActive: banner.isActive !== undefined ? banner.isActive : true,
      sortOrder: banner.sortOrder || 0,
    });
    setIsModalOpen(true);
  };

  // Upload to Cloudflare R2
  const handleUploadBannerImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setIsUploading(true);
      const data = new FormData();
      data.append("file", file);
      data.append("folder", "banners");

      const res = await fetch("/api/upload", {
        method: "POST",
        body: data,
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "خطا در آپلود عکس بنر");
      }

      setFormData((prev) => ({ ...prev, imageUrl: json.url }));
      toast.success("عکس بنر در Cloudflare R2 آپلود شد.");
    } catch (err: any) {
      toast.error(err.message || "خطا در آپلود بنر");
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title.trim()) {
      toast.error("عنوان بنر الزامی است.");
      return;
    }

    try {
      setIsSubmitting(true);
      const isEdit = Boolean(editingBanner);
      const res = await fetch("/api/banners", {
        method: isEdit ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...(isEdit ? { id: editingBanner.id } : {}),
          ...formData,
        }),
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "خطا در ذخیره بنر");
      }

      toast.success(isEdit ? "بنر با موفقیت ویرایش شد." : "بنر جدید با موفقیت اضافه شد.");
      setIsModalOpen(false);
      onRefreshBanners();
    } catch (err: any) {
      toast.error(err.message || "خطا در ثبت بنر");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string, title: string) => {
    if (!confirm(`آیا از حذف بنر «${title}» اطمینان دارید؟`)) return;

    try {
      setDeletingId(id);
      const res = await fetch(`/api/banners?id=${id}`, {
        method: "DELETE",
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "خطا در حذف بنر");
      }

      toast.success("بنر با موفقیت حذف شد.");
      onRefreshBanners();
    } catch (err: any) {
      toast.error(err.message || "خطا در حذف بنر");
    } finally {
      setDeletingId(null);
    }
  };

  const handleToggleActive = async (banner: any) => {
    try {
      const res = await fetch("/api/banners", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: banner.id,
          isActive: !banner.isActive,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "خطا در تغییر وضعیت");
      }
      toast.success(
        !banner.isActive
          ? "بنر در فروشگاه فعال شد."
          : "بنر از صفحه اصلی مخفی شد."
      );
      onRefreshBanners();
    } catch (err: any) {
      toast.error(err.message || "خطا در تغییر وضعیت بنر");
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner Notice & Add Button */}
      <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-md">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
            <ImageIcon className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-white">
              مدیریت بنرهای تبلیغاتی هیرو ۵۰/۵۰ در صفحه اصلی
            </h4>
            <p className="text-xs text-slate-400 mt-0.5">
              طراحی اختصاصی با تفکیک متقارن: سمت چپ عکس پرتره محصول یا مدل و سمت راست عنوان، تگ و دکمه خرید.
            </p>
          </div>
        </div>

        <Button
          onClick={openCreateModal}
          className="h-9 px-4 text-xs font-bold rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white gap-1.5 shrink-0 shadow-lg shadow-emerald-950"
        >
          <Plus className="w-4 h-4" />
          <span>افزودن بنر جدید</span>
        </Button>
      </div>

      {/* Banners Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {banners.length === 0 ? (
          <div className="xl:col-span-2 bg-slate-900/80 rounded-3xl border border-slate-800 p-12 text-center text-slate-500 text-xs shadow-xl">
            هنوز بنری برای صفحه اصلی ثبت نشده است. با کلیک بر روی دکمه «افزودن بنر جدید» اولین بنر را بسازید.
          </div>
        ) : (
          banners.map((banner) => (
            <div
              key={banner.id}
              className="bg-slate-900/80 rounded-3xl border border-slate-800 p-5 shadow-xl flex flex-col justify-between gap-4 hover:border-slate-700 transition-all"
            >
              {/* Live 50/50 Card Preview */}
              <div className="relative w-full rounded-2xl border border-slate-700/80 bg-slate-950 overflow-hidden flex flex-col sm:flex-row items-stretch min-h-[220px]">
                {/* Left Half: Portrait Image */}
                <div className="w-full sm:w-1/2 relative bg-slate-900 min-h-[160px] sm:min-h-full flex items-center justify-center">
                  {banner.imageUrl ? (
                    <Image
                      src={banner.imageUrl}
                      alt={banner.title}
                      fill
                      className="object-cover"
                      unoptimized
                    />
                  ) : (
                    <div className="text-slate-500 text-[11px] flex flex-col items-center gap-1">
                      <ImageIcon className="w-6 h-6" />
                      <span>بدون تصویر</span>
                    </div>
                  )}

                  {/* Tag on Top Left */}
                  {banner.tagText && (
                    <div className="absolute top-2.5 left-2.5 bg-emerald-500/90 text-white text-[10px] font-bold px-2 py-0.5 rounded-full backdrop-blur-xs flex items-center gap-1 shadow-sm">
                      <ShieldCheck className="w-3 h-3" />
                      <span>{banner.tagText}</span>
                    </div>
                  )}
                </div>

                {/* Right Half: Text & Button */}
                <div className="w-full sm:w-1/2 p-4 flex flex-col justify-between items-start text-right bg-slate-900/90">
                  <div className="w-full space-y-2">
                    {/* Badge */}
                    <div className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-300 bg-emerald-500/15 px-2.5 py-0.5 rounded-full border border-emerald-500/30">
                      <Tag className="w-3 h-3" />
                      <span>{banner.badge || "ویژه این ماه"}</span>
                    </div>

                    {/* Title */}
                    <h3 className="text-sm font-bold text-white line-clamp-2">
                      {banner.title}
                    </h3>

                    {/* Subtitle */}
                    {banner.subtitle && (
                      <p className="text-[11px] text-slate-400 line-clamp-2 leading-relaxed">
                        {banner.subtitle}
                      </p>
                    )}
                  </div>

                  {/* CTA Button Mock */}
                  <div className="mt-3 w-full">
                    <div className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-emerald-600 text-white text-[11px] font-bold shadow-md shadow-emerald-950">
                      <ShoppingBag className="w-3 h-3" />
                      <span>{banner.buttonText || "همین حالا خرید کنید"}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Banner Metadata & Management Controls */}
              <div className="flex items-center justify-between pt-2 border-t border-slate-800 text-xs">
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleToggleActive(banner)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors cursor-pointer border ${
                      banner.isActive
                        ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/30"
                        : "bg-slate-800 text-slate-400 border-slate-700"
                    }`}
                  >
                    {banner.isActive ? "فعال در سایت" : "غیرفعال"}
                  </button>
                  <span className="text-[11px] text-slate-400">
                    اولویت: {banner.sortOrder || 0}
                  </span>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => openEditModal(banner)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-emerald-400 hover:bg-emerald-500/10 transition-colors cursor-pointer"
                    title="ویرایش بنر"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(banner.id, banner.title)}
                    disabled={deletingId === banner.id}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
                    title="حذف بنر"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Modal: Add / Edit Banner */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-slate-900 rounded-3xl border border-slate-800 shadow-2xl max-w-xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-6 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between pb-4 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
                  <ImageIcon className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">
                    {editingBanner ? "ویرایش بنر هیرو" : "افزودن بنر تبلیغاتی جدید"}
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    عکس مستقیماً در Cloudflare R2 آپلود می‌شود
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

            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">
                  عنوان اصلی بنر *
                </label>
                <Input
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="مثال: مکمل‌های تخصصی ورزشی و دارویی"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">
                  زیرعنوان / متن توضیحی
                </label>
                <Input
                  value={formData.subtitle}
                  onChange={(e) => setFormData({ ...formData, subtitle: e.target.value })}
                  placeholder="مثال: تضمین ۱۰۰٪ اصالت و استعلام اصالت TTAC"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">
                    نشان بالا راست (Badge)
                  </label>
                  <Input
                    value={formData.badge}
                    onChange={(e) => setFormData({ ...formData, badge: e.target.value })}
                    placeholder="مثال: پیشنهاد ویژه"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">
                    تگ بالا چپ تصویر (Tag Text)
                  </label>
                  <Input
                    value={formData.tagText}
                    onChange={(e) => setFormData({ ...formData, tagText: e.target.value })}
                    placeholder="مثال: سلامت شما اولویت ماست"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">
                    متن دکمه (Button Text)
                  </label>
                  <Input
                    value={formData.buttonText}
                    onChange={(e) => setFormData({ ...formData, buttonText: e.target.value })}
                    placeholder="مثال: همین حالا خرید کنید"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">
                    لینک دکمه (Button Link)
                  </label>
                  <Input
                    value={formData.buttonLink}
                    onChange={(e) => setFormData({ ...formData, buttonLink: e.target.value })}
                    placeholder="/category/all"
                    className="font-mono text-xs"
                  />
                </div>
              </div>

              {/* Image Upload Box */}
              <div className="space-y-2">
                <label className="block text-xs font-bold text-slate-300">
                  تصویر بنر (سمت چپ - پرتره)
                </label>

                <div className="flex items-center gap-4 p-4 rounded-2xl border-2 border-dashed border-slate-700 bg-slate-950/60">
                  <div className="relative w-20 h-24 rounded-xl bg-slate-900 border border-slate-700 overflow-hidden flex items-center justify-center shrink-0">
                    {formData.imageUrl ? (
                      <Image
                        src={formData.imageUrl}
                        alt="پیش‌نمایش"
                        fill
                        className="object-cover"
                        unoptimized
                      />
                    ) : (
                      <ImageIcon className="w-6 h-6 text-slate-600" />
                    )}
                  </div>

                  <div className="flex-1 space-y-2">
                    <input
                      type="file"
                      ref={fileInputRef}
                      onChange={handleUploadBannerImage}
                      accept="image/*"
                      className="hidden"
                    />

                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={isUploading}
                      onClick={() => fileInputRef.current?.click()}
                      className="text-xs rounded-xl gap-1.5"
                    >
                      {isUploading ? (
                        <Loader2 className="w-4 h-4 animate-spin text-emerald-400" />
                      ) : (
                        <UploadCloud className="w-4 h-4 text-emerald-400" />
                      )}
                      <span>{isUploading ? "در حال آپلود..." : "انتخاب عکس بنر"}</span>
                    </Button>

                    <p className="text-[11px] text-slate-400">
                      عکس پرتره یا برش‌خورده محصول (آپلود در Cloudflare R2).
                    </p>
                  </div>
                </div>
              </div>

              {/* Toggles */}
              <div className="flex items-center justify-between pt-2">
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="isActive"
                    checked={formData.isActive}
                    onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                    className="w-4 h-4 rounded text-emerald-600 focus:ring-emerald-500 cursor-pointer bg-slate-800 border-slate-700"
                  />
                  <label htmlFor="isActive" className="text-xs font-bold text-slate-200 cursor-pointer">
                    فعال در اسلایدر صفحه اصلی
                  </label>
                </div>

                <div className="flex items-center gap-2">
                  <label className="text-xs text-slate-400">ترتیب نمایش:</label>
                  <Input
                    type="number"
                    value={formData.sortOrder}
                    onChange={(e) => setFormData({ ...formData, sortOrder: Number(e.target.value) })}
                    className="w-16 h-8 text-center text-xs"
                  />
                </div>
              </div>

              {/* Actions */}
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
                  <span>{editingBanner ? "بروزرسانی بنر" : "ثبت بنر"}</span>
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
