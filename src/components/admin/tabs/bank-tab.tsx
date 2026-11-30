"use client";

import React, { useState, useEffect } from "react";
import {
  CreditCard,
  Building2,
  User,
  Hash,
  Check,
  Copy,
  Loader2,
  Sparkles,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";

interface BankTabProps {
  bankAccount: any;
  onRefreshBank: () => void;
}

export function BankTab({
  bankAccount,
  onRefreshBank,
}: BankTabProps) {
  const [formData, setFormData] = useState({
    id: "",
    bankName: "بانک تجارت",
    accountHolder: "علی طالع زاده",
    cardNumber: "5576408983185859",
    iban: "IR680180000000279011133614",
    isActive: true,
  });

  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (bankAccount) {
      setFormData({
        id: bankAccount.id || "",
        bankName: bankAccount.bankName || "بانک تجارت",
        accountHolder: bankAccount.accountHolder || "علی طالع زاده",
        cardNumber: bankAccount.cardNumber || "5576408983185859",
        iban: bankAccount.iban || "IR680180000000279011133614",
        isActive: bankAccount.isActive !== undefined ? bankAccount.isActive : true,
      });
    }
  }, [bankAccount]);

  // Format 16-digit card number into groups of 4
  const formatCardDisplay = (num: string) => {
    const clean = (num || "").replace(/\D/g, "");
    const parts = [];
    for (let i = 0; i < clean.length; i += 4) {
      parts.push(clean.slice(i, i + 4));
    }
    return parts.join(" ") || "---- ---- ---- ----";
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.bankName.trim() || !formData.accountHolder.trim() || !formData.cardNumber.trim()) {
      toast.error("لطفاً نام بانک، نام صاحب حساب و شماره کارت را تکمیل کنید.");
      return;
    }

    try {
      setIsSaving(true);
      const res = await fetch("/api/bank-account", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "خطا در ذخیره اطلاعات بانکی");
      }

      toast.success("اطلاعات حساب بانکی با موفقیت بروزرسانی شد.");
      onRefreshBank();
    } catch (err: any) {
      toast.error(err.message || "خطا در ارتباط با سرور");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Header Info */}
      <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center gap-3 shadow-md">
        <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
          <CreditCard className="w-5 h-5" />
        </div>
        <div>
          <h4 className="text-sm font-bold text-white">
            مدیریت حساب واریز کارت به کارت داروخانه
          </h4>
          <p className="text-xs text-slate-400 mt-0.5">
            این اطلاعات در مرحله پرداخت سبد خرید به خریداران نمایش داده می‌شود تا مبلغ سفارش را واریز و فیش را بارگذاری کنند.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
        {/* Left Column: Interactive Credit Card Visualizer */}
        <div className="space-y-4">
          <label className="block text-xs font-bold text-slate-300">
            پیش‌نمایش زنده کارت بانکی (مطابق سبد خرید مشتری):
          </label>

          <div className="relative w-full aspect-[1.586/1] rounded-3xl p-6 bg-gradient-to-tr from-slate-950 via-slate-900 to-emerald-950 text-white shadow-2xl border border-slate-700/80 overflow-hidden flex flex-col justify-between">
            {/* Background Glows */}
            <div className="absolute -top-12 -right-12 w-48 h-48 bg-emerald-500/20 rounded-full blur-2xl pointer-events-none" />
            <div className="absolute -bottom-12 -left-12 w-48 h-48 bg-emerald-500/10 rounded-full blur-2xl pointer-events-none" />

            {/* Card Header: EMV Chip & Bank Name */}
            <div className="flex items-center justify-between relative z-10">
              {/* Gold Chip */}
              <div className="w-11 h-8 rounded-lg bg-gradient-to-br from-amber-200 via-amber-400 to-amber-600 border border-amber-300 shadow-sm flex items-center justify-center">
                <div className="w-8 h-5 border border-amber-800/30 rounded-xs" />
              </div>

              <div className="flex items-center gap-2">
                <Building2 className="w-4 h-4 text-emerald-400" />
                <span className="text-sm font-bold tracking-tight">
                  {formData.bankName || "بانک تجارت"}
                </span>
              </div>
            </div>

            {/* Card Number */}
            <div className="relative z-10 my-auto text-center" dir="ltr">
              <span className="text-[11px] text-slate-400 font-bold block text-right mb-1">
                شماره کارت جهت واریز:
              </span>
              <p className="font-mono text-lg sm:text-xl font-bold tracking-widest text-emerald-300 drop-shadow-md select-all">
                {formatCardDisplay(formData.cardNumber)}
              </p>
            </div>

            {/* Card Footer: Shaba & Account Holder */}
            <div className="relative z-10 flex items-end justify-between text-xs pt-2 border-t border-slate-800">
              <div>
                <span className="text-[10px] text-slate-400 block">شماره شبا:</span>
                <span className="font-mono text-[11px] text-slate-300 select-all" dir="ltr">
                  {formData.iban || "IR------------------------"}
                </span>
              </div>

              <div className="text-left">
                <span className="text-[10px] text-slate-400 block">نام صاحب حساب:</span>
                <span className="font-bold text-white text-xs">
                  {formData.accountHolder || "علی طالع زاده"}
                </span>
              </div>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 text-[11px] text-slate-400 flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>تغییرات شما بلافاصله در فرم سبد خرید خریداران فعال خواهد شد.</span>
          </div>
        </div>

        {/* Right Column: Settings Form */}
        <div className="bg-slate-900/80 rounded-3xl border border-slate-800 p-6 shadow-xl">
          <form onSubmit={handleSave} className="space-y-4 text-xs">
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">
                نام بانک صادرکننده *
              </label>
              <Input
                value={formData.bankName}
                onChange={(e) => setFormData({ ...formData, bankName: e.target.value })}
                placeholder="مثال: بانک تجارت"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">
                نام و نام خانوادگی صاحب حساب *
              </label>
              <Input
                value={formData.accountHolder}
                onChange={(e) => setFormData({ ...formData, accountHolder: e.target.value })}
                placeholder="مثال: علی طالع زاده"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">
                شماره کارت ۱۶ رقمی *
              </label>
              <Input
                value={formData.cardNumber}
                onChange={(e) => setFormData({ ...formData, cardNumber: e.target.value.replace(/\s+/g, "") })}
                placeholder="مثال: ۵۵۷۶۴۰۸۹۸۳۱۸۵۸۵۹"
                className="font-mono"
                maxLength={19}
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">
                شماره شبا (با پیشوند IR)
              </label>
              <Input
                value={formData.iban}
                onChange={(e) => setFormData({ ...formData, iban: e.target.value.trim() })}
                placeholder="IR680180000000279011133614"
                className="font-mono text-xs"
              />
            </div>

            <div className="flex items-center gap-2 pt-2">
              <input
                type="checkbox"
                id="isActiveBank"
                checked={formData.isActive}
                onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                className="w-4 h-4 rounded text-emerald-600 focus:ring-emerald-500 cursor-pointer bg-slate-800 border-slate-700"
              />
              <label htmlFor="isActiveBank" className="text-xs font-bold text-slate-200 cursor-pointer">
                این حساب به عنوان حساب فعال دریافت وجه فعال باشد
              </label>
            </div>

            <div className="pt-4 border-t border-slate-800">
              <Button
                type="submit"
                disabled={isSaving}
                className="w-full text-xs rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white gap-2 font-bold h-10 shadow-lg shadow-emerald-950"
              >
                {isSaving ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Check className="w-4 h-4" />
                )}
                <span>ذخیره و بروزرسانی کارت بانکی</span>
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
