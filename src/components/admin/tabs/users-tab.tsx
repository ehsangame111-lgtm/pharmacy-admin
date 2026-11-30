"use client";

import React, { useState } from "react";
import {
  Users,
  Search,
  User,
  Phone,
  Mail,
  Calendar,
  ShoppingBag,
  FileCheck2,
  Shield,
  CheckCircle2,
  XCircle,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

interface UsersTabProps {
  users: any[];
  onRefreshUsers: () => void;
}

export function UsersTab({
  users = [],
  onRefreshUsers,
}: UsersTabProps) {
  const [search, setSearch] = useState("");

  const filteredUsers = users.filter((u) => {
    const fullName = `${u.firstName || ""} ${u.lastName || ""}`.toLowerCase();
    const phone = u.phone || "";
    const email = u.email?.toLowerCase() || "";
    const term = search.toLowerCase();

    return fullName.includes(term) || phone.includes(term) || email.includes(term);
  });

  return (
    <div className="space-y-6">
      {/* Top Search */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-slate-900/80 p-4 rounded-2xl border border-slate-800 shadow-xl">
        <div className="flex items-center gap-2">
          <Users className="w-5 h-5 text-emerald-400" />
          <h3 className="text-xs font-bold text-white">
            لیست کاربران و خریداران داروخانه ({users.length} کاربر)
          </h3>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="جستجوی نام، شماره تلفن یا ایمیل..."
            className="pr-10 text-xs h-9"
          />
        </div>
      </div>

      {/* Users Table */}
      <div className="bg-slate-900/80 rounded-2xl border border-slate-800 overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-right text-xs">
            <thead className="bg-slate-800/80 text-slate-300 border-b border-slate-700/80 font-bold">
              <tr>
                <th className="py-3 px-4">نام و نام خانوادگی</th>
                <th className="py-3 px-4">شماره همراه</th>
                <th className="py-3 px-4">ایمیل</th>
                <th className="py-3 px-4">نقش سیستمی</th>
                <th className="py-3 px-4">سفارش‌های ثبت شده</th>
                <th className="py-3 px-4">نسخه‌ها</th>
                <th className="py-3 px-4">تاریخ عضویت</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 text-slate-300">
              {filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-500 text-xs">
                    کاربری با این مشخصات پیدا نشد.
                  </td>
                </tr>
              ) : (
                filteredUsers.map((u) => {
                  const name =
                    `${u.firstName || ""} ${u.lastName || ""}`.trim() || "کاربر ناشناس";
                  const joinDate = u.createdAt
                    ? new Intl.DateTimeFormat("fa-IR", {
                        dateStyle: "medium",
                      }).format(new Date(u.createdAt))
                    : "—";

                  return (
                    <tr key={u.id} className="hover:bg-slate-800/40 transition-colors">
                      <td className="py-3.5 px-4 font-bold text-white flex items-center gap-2">
                        <div className="w-7 h-7 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-emerald-400 shrink-0">
                          <User className="w-3.5 h-3.5" />
                        </div>
                        <span>{name}</span>
                      </td>

                      <td className="py-3.5 px-4 text-slate-300" dir="ltr">
                        {u.phone || "—"}
                      </td>

                      <td className="py-3.5 px-4 text-slate-400 font-mono text-[11px]" dir="ltr">
                        {u.email || "—"}
                      </td>

                      <td className="py-3.5 px-4">
                        <Badge
                          variant={
                            u.role === "ADMIN"
                              ? "success"
                              : u.role === "PHARMACIST"
                              ? "prescription"
                              : "default"
                          }
                        >
                          {u.role === "ADMIN"
                            ? "مدیر ارشد"
                            : u.role === "PHARMACIST"
                            ? "دکتر داروساز"
                            : "مشتری"}
                        </Badge>
                      </td>

                      <td className="py-3.5 px-4 font-bold text-emerald-400">
                        {(u.ordersCount || 0).toLocaleString("fa-IR")} سفارش
                      </td>

                      <td className="py-3.5 px-4 text-purple-300">
                        {(u.prescriptionsCount || 0).toLocaleString("fa-IR")} نسخه
                      </td>

                      <td className="py-3.5 px-4 text-slate-400 text-[11px]">
                        {joinDate}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
