"use client";

import React, { useState, useRef } from "react";
import Image from "next/image";
import {
  Cloud,
  UploadCloud,
  CheckCircle2,
  Copy,
  ExternalLink,
  ShieldCheck,
  Server,
  Loader2,
  FileText,
  Lock,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export function R2Tab() {
  const [isUploading, setIsUploading] = useState(false);
  const [uploadedUrl, setUploadedUrl] = useState<string | null>(null);
  const [uploadedKey, setUploadedKey] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleTestUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setIsUploading(true);
      const data = new FormData();
      data.append("file", file);
      data.append("folder", "diagnostics");

      const res = await fetch("/api/upload", {
        method: "POST",
        body: data,
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "خطا در آپلود در Cloudflare R2");
      }

      setUploadedUrl(json.url);
      setUploadedKey(json.key);
      toast.success("فایل تست با موفقیت در باکت Cloudflare R2 ذخیره شد!");
    } catch (err: any) {
      toast.error(err.message || "خطا در آپلود فایل");
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success("آدرس در حافظه کپی شد.");
  };

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Top Banner Notice */}
      <div className="p-5 rounded-3xl bg-slate-900/90 border border-slate-800 space-y-4 shadow-xl">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
            <Cloud className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white">
              اتصال فعال به Cloudflare R2 Object Storage
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              تمامی عکس‌های داروها، بنرهای تبلیغاتی و فیش‌های واریز بیماران در باکت امن ذخیره و با شبکه توزیع محتوای جهانی Cloudflare ارائه می‌شوند.
            </p>
          </div>
        </div>

        {/* Status Indicators Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 pt-4 border-t border-slate-800 text-xs">
          <div className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800 space-y-1">
            <span className="text-slate-400 text-[11px]">نام باکت اختصاصی:</span>
            <p className="font-mono font-bold text-emerald-400">az-drug-store</p>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800 space-y-1">
            <span className="text-slate-400 text-[11px]">پروتکل توزیع محتوا:</span>
            <p className="font-bold text-slate-200">S3-Compatible API (AWS SDK v3)</p>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800 space-y-1">
            <span className="text-slate-400 text-[11px]">پروکسی یکپارچه مدیا:</span>
            <p className="font-mono font-bold text-sky-400">/api/media/[...key]</p>
          </div>
        </div>
      </div>

      {/* Test Uploader Box */}
      <div className="p-6 rounded-3xl bg-slate-900/80 border border-slate-800 space-y-4 shadow-xl">
        <div>
          <h4 className="text-sm font-bold text-white flex items-center gap-2">
            <UploadCloud className="w-4 h-4 text-emerald-400" />
            <span>آزمایش صحت آپلود و اتصال R2</span>
          </h4>
          <p className="text-xs text-slate-400 mt-1">
            می‌توانید یک فایل تصویری را جهت بررسی سرعت و ذخیره مستقیم در کلودفلر آپلود کنید.
          </p>
        </div>

        <input
          type="file"
          ref={fileInputRef}
          onChange={handleTestUpload}
          accept="image/*"
          className="hidden"
        />

        <div className="p-6 rounded-2xl border-2 border-dashed border-slate-800 bg-slate-950/40 text-center space-y-3">
          <Button
            onClick={() => fileInputRef.current?.click()}
            disabled={isUploading}
            className="text-xs rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold gap-2 px-5 py-2.5 shadow-lg shadow-emerald-950"
          >
            {isUploading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <UploadCloud className="w-4 h-4" />
            )}
            <span>{isUploading ? "در حال آپلود در باکت R2..." : "انتخاب فایل جهت تست آپلود ابری"}</span>
          </Button>

          <p className="text-[11px] text-slate-500">
            بدون ذخیره‌سازی محلی در دیسک؛ فایل بلافاصله در کلودفلر ثبت می‌گردد.
          </p>
        </div>

        {/* Uploaded Result Preview */}
        {uploadedUrl && (
          <div className="p-4 rounded-2xl bg-emerald-950/40 border border-emerald-800/60 space-y-3 animate-in fade-in duration-200">
            <div className="flex items-center gap-2 text-emerald-300 font-bold text-xs">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>فایل با موفقیت در Cloudflare R2 ذخیره شد!</span>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-3">
              <div className="relative w-20 h-20 rounded-xl bg-slate-900 border border-slate-800 overflow-hidden shrink-0">
                <Image
                  src={uploadedUrl}
                  alt="تست R2"
                  fill
                  className="object-contain p-1"
                  unoptimized
                />
              </div>

              <div className="flex-1 space-y-1.5 w-full">
                <span className="text-[10px] text-slate-400">آدرس پروکسی مدیا:</span>
                <div className="flex items-center gap-2">
                  <input
                    readOnly
                    value={uploadedUrl}
                    className="w-full bg-slate-900 border border-slate-800 text-slate-300 px-3 py-1.5 rounded-lg text-xs font-mono"
                    dir="ltr"
                  />
                  <button
                    onClick={() => handleCopy(uploadedUrl)}
                    className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors cursor-pointer shrink-0"
                    title="کپی لینک"
                  >
                    <Copy className="w-4 h-4" />
                  </button>
                  <a
                    href={uploadedUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white transition-colors cursor-pointer shrink-0"
                    title="مشاهده"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </a>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
