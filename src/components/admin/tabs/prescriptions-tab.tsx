"use client";

import React, { useState } from "react";
import Image from "next/image";
import {
  FileCheck2,
  CheckCircle2,
  XCircle,
  Eye,
  Clock,
  User,
  Phone,
  Calendar,
  ExternalLink,
  X,
  Stethoscope,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";

interface PrescriptionsTabProps {
  prescriptions: any[];
  onRefreshPrescriptions: () => void;
}

export function PrescriptionsTab({
  prescriptions = [],
  onRefreshPrescriptions,
}: PrescriptionsTabProps) {
  const [selectedRx, setSelectedRx] = useState<any | null>(null);
  const [reviewNotes, setReviewNotes] = useState("");
  const [isUpdating, setIsUpdating] = useState(false);

  const handleUpdateStatus = async (id: string, status: "APPROVED" | "REJECTED") => {
    try {
      setIsUpdating(true);
      const res = await fetch("/api/prescriptions", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id,
          status,
          reviewNotes: reviewNotes.trim() || (status === "APPROVED" ? "تأیید شد" : "نیاز به اصلاح"),
        }),
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "خطا در تغییر وضعیت نسخه");
      }

      toast.success(
        status === "APPROVED"
          ? "نسخه بیمار توسط داروساز تأیید شد."
          : "نسخه رد شد و وضعیت ثبت گردید."
      );
      setSelectedRx(null);
      setReviewNotes("");
      onRefreshPrescriptions();
    } catch (err: any) {
      toast.error(err.message || "خطا در بررسی نسخه");
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Info */}
      <div className="p-4 rounded-2xl bg-purple-500/10 border border-purple-500/20 flex items-center gap-3 shadow-md">
        <div className="w-10 h-10 rounded-xl bg-purple-500/20 text-purple-400 flex items-center justify-center shrink-0">
          <Stethoscope className="w-5 h-5" />
        </div>
        <div>
          <h4 className="text-sm font-bold text-white">
            کارتابل تخصصی بررسی نسخه‌های پزشکی
          </h4>
          <p className="text-xs text-slate-400 mt-0.5">
            بررسی دست‌خط پزشک، اصالت نسخه و تطبیق دوز دارو قبل از تحویل به بیمار توسط دکتر داروساز.
          </p>
        </div>
      </div>

      {/* Prescriptions List */}
      <div className="bg-slate-900/80 rounded-2xl border border-slate-800 overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-right text-xs">
            <thead className="bg-slate-800/80 text-slate-300 border-b border-slate-700/80 font-bold">
              <tr>
                <th className="py-3 px-4">مشخصات بیمار</th>
                <th className="py-3 px-4">شماره تماس</th>
                <th className="py-3 px-4">تاریخ ارسال</th>
                <th className="py-3 px-4">تصویر نسخه</th>
                <th className="py-3 px-4">وضعیت بررسی</th>
                <th className="py-3 px-4">توضیحات داروساز</th>
                <th className="py-3 px-4 text-center">عملیات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 text-slate-300">
              {prescriptions.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-500 text-xs">
                    نسخه‌ای برای بررسی وجود ندارد.
                  </td>
                </tr>
              ) : (
                prescriptions.map((rx) => {
                  const patientName =
                    rx.patientName ||
                    `${rx.user?.firstName || ""} ${rx.user?.lastName || ""}`.trim() ||
                    "ناشناس";
                  const phone = rx.patientPhone || rx.user?.phone || "—";
                  const date = rx.createdAt
                    ? new Intl.DateTimeFormat("fa-IR", {
                        dateStyle: "medium",
                        timeStyle: "short",
                      }).format(new Date(rx.createdAt))
                    : "—";

                  return (
                    <tr key={rx.id} className="hover:bg-slate-800/40 transition-colors">
                      <td className="py-3.5 px-4 font-bold text-white">
                        {patientName}
                      </td>

                      <td className="py-3.5 px-4 text-slate-300" dir="ltr">
                        {phone}
                      </td>

                      <td className="py-3.5 px-4 text-slate-400">
                        {date}
                      </td>

                      <td className="py-3.5 px-4">
                        {rx.imageUrl ? (
                          <button
                            onClick={() => {
                              setSelectedRx(rx);
                              setReviewNotes(rx.reviewNotes || "");
                            }}
                            className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-purple-500/15 hover:bg-purple-500/25 border border-purple-500/30 text-purple-300 text-[11px] font-bold transition-colors cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>مشاهده نسخه</span>
                          </button>
                        ) : (
                          <span className="text-slate-500">بدون تصویر</span>
                        )}
                      </td>

                      <td className="py-3.5 px-4">
                        {rx.status === "APPROVED" ? (
                          <Badge variant="success">تأیید شده</Badge>
                        ) : rx.status === "REJECTED" ? (
                          <Badge variant="danger">رد شده</Badge>
                        ) : (
                          <Badge variant="warning">در انتظار بررسی</Badge>
                        )}
                      </td>

                      <td className="py-3.5 px-4 text-slate-400 max-w-xs truncate">
                        {rx.reviewNotes || "—"}
                      </td>

                      <td className="py-3.5 px-4 text-center">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setSelectedRx(rx);
                            setReviewNotes(rx.reviewNotes || "");
                          }}
                          className="h-7 text-xs rounded-lg gap-1 border-slate-700 bg-slate-800/80 text-slate-300 hover:text-white"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>بررسی</span>
                        </Button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal: View & Approve Prescription */}
      {selectedRx && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-slate-900 rounded-3xl border border-slate-800 shadow-2xl max-w-2xl w-full p-6 space-y-6 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between pb-4 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <div className="w-10 h-10 rounded-xl bg-purple-500/20 text-purple-400 flex items-center justify-center">
                  <Stethoscope className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">
                    بررسی نسخه بیمار:{" "}
                    {selectedRx.patientName ||
                      `${selectedRx.user?.firstName || ""} ${selectedRx.user?.lastName || ""}`.trim()}
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    شماره همراه: {selectedRx.patientPhone || selectedRx.user?.phone || "—"}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSelectedRx(null)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Prescription Image */}
            <div className="relative w-full h-80 rounded-2xl border border-slate-800 bg-slate-950 overflow-hidden flex items-center justify-center">
              {selectedRx.imageUrl ? (
                <>
                  <Image
                    src={selectedRx.imageUrl}
                    alt="تصویر نسخه"
                    fill
                    className="object-contain p-2"
                    unoptimized
                  />
                  <a
                    href={selectedRx.imageUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="absolute bottom-3 left-3 bg-slate-900/90 hover:bg-slate-800 text-white text-xs px-3 py-1.5 rounded-xl flex items-center gap-1.5 backdrop-blur-xs transition-colors border border-slate-700"
                  >
                    <span>مشاهده با وضوح اصلی</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </>
              ) : (
                <p className="text-slate-500 text-xs">تصویر نسخه در دسترس نیست.</p>
              )}
            </div>

            {/* Pharmacist Notes */}
            <div className="space-y-1.5 text-xs">
              <label className="block font-bold text-slate-300">
                یادداشت داروساز (جهت اطلاع بیمار یا پرونده):
              </label>
              <textarea
                rows={2}
                value={reviewNotes}
                onChange={(e) => setReviewNotes(e.target.value)}
                placeholder="توضیحات دوز دارو، اقلام تایید شده یا دلیل رد نسخه..."
                className="w-full rounded-xl border border-slate-700 bg-slate-800/90 p-3 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-purple-500"
              />
            </div>

            {/* Actions */}
            <div className="flex items-center justify-between gap-3 pt-4 border-t border-slate-800">
              <Button
                variant="outline"
                onClick={() => setSelectedRx(null)}
                className="text-xs rounded-xl"
              >
                بستن
              </Button>

              <div className="flex items-center gap-2">
                <Button
                  variant="danger"
                  disabled={isUpdating}
                  onClick={() => handleUpdateStatus(selectedRx.id, "REJECTED")}
                  className="text-xs rounded-xl gap-1.5"
                >
                  <XCircle className="w-4 h-4" />
                  <span>رد نسخه</span>
                </Button>

                <Button
                  variant="primary"
                  disabled={isUpdating}
                  onClick={() => handleUpdateStatus(selectedRx.id, "APPROVED")}
                  className="text-xs rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold gap-1.5"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>تأیید نسخه توسط داروساز</span>
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
