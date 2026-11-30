"use client";

import React, { useState } from "react";
import Image from "next/image";
import {
  Search,
  Filter,
  CheckCircle2,
  XCircle,
  Clock,
  Truck,
  Eye,
  FileText,
  MapPin,
  Phone,
  User,
  CreditCard,
  Send,
  ExternalLink,
  ChevronDown,
  X,
  AlertCircle,
  Copy,
  Check,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { formatToman } from "@/lib/utils";
import { toast } from "sonner";

interface OrdersTabProps {
  orders: any[];
  onUpdateOrderStatus: (
    id: string,
    status: string,
    paymentStatus?: string,
    trackingCode?: string
  ) => Promise<boolean>;
  selectedOrderForModal: any | null;
  setSelectedOrderForModal: (order: any | null) => void;
}

export function OrdersTab({
  orders = [],
  onUpdateOrderStatus,
  selectedOrderForModal,
  setSelectedOrderForModal,
}: OrdersTabProps) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [trackingCodeInput, setTrackingCodeInput] = useState("");
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  // Filtered orders
  const filteredOrders = orders.filter((order) => {
    const matchesSearch =
      (order.orderNumber && order.orderNumber.toLowerCase().includes(search.toLowerCase())) ||
      (order.customerName && order.customerName.toLowerCase().includes(search.toLowerCase())) ||
      (order.customerPhone && order.customerPhone.includes(search)) ||
      (order.user?.phone && order.user.phone.includes(search)) ||
      (order.user?.firstName && order.user.firstName.toLowerCase().includes(search.toLowerCase())) ||
      (order.user?.lastName && order.user.lastName.toLowerCase().includes(search.toLowerCase()));

    if (!matchesSearch) return false;

    if (statusFilter === "all") return true;
    if (statusFilter === "PENDING_RECEIPT") {
      return (
        order.status === "PENDING" ||
        order.paymentStatus === "PENDING_VERIFICATION" ||
        Boolean(order.paymentReceiptUrl)
      );
    }
    return order.status === statusFilter;
  });

  const handleQuickStatusChange = async (orderId: string, newStatus: string) => {
    try {
      setUpdatingId(orderId);
      const paymentStatus =
        newStatus === "CONFIRMED" || newStatus === "PROCESSING" || newStatus === "SHIPPED"
          ? "PAID"
          : undefined;

      const success = await onUpdateOrderStatus(orderId, newStatus, paymentStatus);
      if (success) {
        toast.success(`وضعیت سفارش به «${getStatusLabel(newStatus)}» تغییر یافت.`);
      }
    } catch {
      toast.error("خطا در تغییر وضعیت سفارش");
    } finally {
      setUpdatingId(null);
    }
  };

  const handleSaveTrackingCode = async (order: any) => {
    if (!trackingCodeInput.trim()) {
      toast.error("لطفاً کد رهگیری پستی را وارد کنید.");
      return;
    }
    try {
      setUpdatingId(order.id);
      const success = await onUpdateOrderStatus(
        order.id,
        "SHIPPED",
        undefined,
        trackingCodeInput.trim()
      );
      if (success) {
        toast.success("کد رهگیری پستی با موفقیت ثبت شد و وضعیت به «ارسال شده» تغییر یافت.");
        if (selectedOrderForModal?.id === order.id) {
          setSelectedOrderForModal({
            ...selectedOrderForModal,
            trackingCode: trackingCodeInput.trim(),
            status: "SHIPPED",
          });
        }
      }
    } catch {
      toast.error("خطا در ثبت کد رهگیری");
    } finally {
      setUpdatingId(null);
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "PENDING":
        return "در انتظار بررسی فیش";
      case "CONFIRMED":
        return "تأیید فیش بانکی";
      case "PROCESSING":
        return "در حال بسته‌بندی و آماده‌سازی";
      case "SHIPPED":
        return "ارسال شده (تحویل پست/پیک)";
      case "DELIVERED":
        return "تحویل داده شده";
      case "CANCELLED":
        return "لغو شده";
      default:
        return status;
    }
  };

  const getStatusBadgeVariant = (status: string): "default" | "warning" | "success" | "danger" | "sky" => {
    switch (status) {
      case "PENDING":
        return "warning";
      case "CONFIRMED":
      case "PROCESSING":
        return "sky";
      case "SHIPPED":
      case "DELIVERED":
        return "success";
      case "CANCELLED":
        return "danger";
      default:
        return "default";
    }
  };

  return (
    <div className="space-y-6">
      {/* Search & Status Filter Tabs */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 bg-slate-900/80 p-4 rounded-2xl border border-slate-800 shadow-xl">
        {/* Status Filter Chips */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
          {[
            { id: "all", label: "همه سفارش‌ها" },
            { id: "PENDING_RECEIPT", label: "در انتظار بررسی فیش" },
            { id: "PROCESSING", label: "در حال بسته‌بندی" },
            { id: "SHIPPED", label: "ارسال شده" },
            { id: "DELIVERED", label: "تحویل شده" },
            { id: "CANCELLED", label: "لغو شده" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setStatusFilter(tab.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-colors cursor-pointer ${
                statusFilter === tab.id
                  ? "bg-emerald-600 text-white shadow-md shadow-emerald-950"
                  : "bg-slate-800/80 text-slate-400 hover:text-white hover:bg-slate-800"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Search Input */}
        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="جستجو با شماره سفارش، نام یا تلفن..."
            className="pr-10 text-xs h-9"
          />
        </div>
      </div>

      {/* Orders Table */}
      <div className="bg-slate-900/80 rounded-2xl border border-slate-800 overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-right text-xs">
            <thead className="bg-slate-800/80 text-slate-300 border-b border-slate-700/80 font-bold">
              <tr>
                <th className="py-3 px-4">شماره سفارش و تاریخ</th>
                <th className="py-3 px-4">مشخصات خریدار و آدرس تهران</th>
                <th className="py-3 px-4">اقلام دارو و فاکتور</th>
                <th className="py-3 px-4">مبلغ فاکتور</th>
                <th className="py-3 px-4">فیش کارت به کارت</th>
                <th className="py-3 px-4">وضعیت سفارش</th>
                <th className="py-3 px-4">کد رهگیری پستی</th>
                <th className="py-3 px-4 text-center">عملیات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 text-slate-300">
              {filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-500 text-xs">
                    سفارشی با این فیلترها یافت نشد.
                  </td>
                </tr>
              ) : (
                filteredOrders.map((order) => {
                  const hasReceipt = Boolean(order.paymentReceiptUrl);
                  const customerName =
                    order.customerName ||
                    `${order.user?.firstName || ""} ${order.user?.lastName || ""}`.trim() ||
                    "ناشناس";
                  const phone = order.customerPhone || order.user?.phone || "—";
                  const address = order.deliveryAddress || "آدرس ثبت نشده";

                  const orderDate = order.createdAt
                    ? new Intl.DateTimeFormat("fa-IR", {
                        dateStyle: "medium",
                        timeStyle: "short",
                      }).format(new Date(order.createdAt))
                    : "—";

                  return (
                    <tr
                      key={order.id}
                      className="hover:bg-slate-800/40 transition-colors"
                    >
                      {/* Order Number & Date */}
                      <td className="py-3.5 px-4">
                        <p className="font-bold text-white">
                          #{order.orderNumber || order.id?.slice(0, 8)}
                        </p>
                        <p className="text-[10px] text-slate-400 mt-0.5">
                          {orderDate}
                        </p>
                      </td>

                      {/* Customer Info & Address */}
                      <td className="py-3.5 px-4 max-w-xs">
                        <div className="flex items-center gap-1.5 font-bold text-white">
                          <User className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          <span className="truncate">{customerName}</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-slate-400 text-[11px] mt-0.5">
                          <Phone className="w-3 h-3 text-slate-500 shrink-0" />
                          <span dir="ltr">{phone}</span>
                        </div>
                        <div className="flex items-start gap-1 text-[10px] text-slate-400 mt-1 line-clamp-1">
                          <MapPin className="w-3 h-3 text-slate-500 shrink-0 mt-0.5" />
                          <span className="truncate">{address}</span>
                        </div>
                      </td>

                      {/* Order Items */}
                      <td className="py-3.5 px-4 max-w-xs">
                        {order.items && order.items.length > 0 ? (
                          <div className="space-y-0.5">
                            {order.items.slice(0, 2).map((item: any) => (
                              <p key={item.id} className="text-slate-200 text-[11px] truncate">
                                • {item.product?.name || "دارو"} (×{item.quantity})
                              </p>
                            ))}
                            {order.items.length > 2 && (
                              <p className="text-[10px] text-slate-400">
                                و {order.items.length - 2} قلم دیگر...
                              </p>
                            )}
                          </div>
                        ) : (
                          <span className="text-slate-400 text-[11px]">۱ قلم کالا</span>
                        )}
                      </td>

                      {/* Total Amount */}
                      <td className="py-3.5 px-4">
                        <span className="font-black text-white">
                          {formatToman(order.total)}
                        </span>
                      </td>

                      {/* Payment Receipt */}
                      <td className="py-3.5 px-4">
                        {hasReceipt ? (
                          <button
                            onClick={() => {
                              setSelectedOrderForModal(order);
                              setTrackingCodeInput(order.trackingCode || "");
                            }}
                            className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-400 text-[11px] font-bold transition-colors cursor-pointer"
                          >
                            <CreditCard className="w-3.5 h-3.5" />
                            <span>مشاهده فیش</span>
                          </button>
                        ) : (
                          <span className="text-slate-500 text-[11px]">بدون فیش</span>
                        )}
                      </td>

                      {/* Status */}
                      <td className="py-3.5 px-4">
                        <select
                          value={order.status}
                          disabled={updatingId === order.id}
                          onChange={(e) => handleQuickStatusChange(order.id, e.target.value)}
                          className="bg-slate-800 border border-slate-700 text-slate-200 text-[11px] font-bold rounded-lg px-2 py-1 focus:outline-none focus:border-emerald-500 cursor-pointer"
                        >
                          <option value="PENDING">در انتظار بررسی فیش</option>
                          <option value="CONFIRMED">تأیید فیش بانکی</option>
                          <option value="PROCESSING">در حال بسته‌بندی</option>
                          <option value="SHIPPED">ارسال به پست/پیک</option>
                          <option value="DELIVERED">تحویل مشتری</option>
                          <option value="CANCELLED">لغو سفارش</option>
                        </select>
                      </td>

                      {/* Tracking Code */}
                      <td className="py-3.5 px-4">
                        {order.trackingCode ? (
                          <span className="font-mono text-[11px] bg-slate-800 px-2 py-0.5 rounded-md text-emerald-300 font-bold border border-slate-700">
                            {order.trackingCode}
                          </span>
                        ) : (
                          <span className="text-slate-500 text-[10px]">ثبت نشده</span>
                        )}
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 px-4 text-center">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setSelectedOrderForModal(order);
                            setTrackingCodeInput(order.trackingCode || "");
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

      {/* Modal: Receipt & Order Details */}
      {selectedOrderForModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-slate-900 rounded-3xl border border-slate-800 shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-6 animate-in fade-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-4 border-b border-slate-800">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <span>جزئیات و فیش سفارش #{selectedOrderForModal.orderNumber || selectedOrderForModal.id?.slice(0, 8)}</span>
                  <Badge variant={getStatusBadgeVariant(selectedOrderForModal.status)}>
                    {getStatusLabel(selectedOrderForModal.status)}
                  </Badge>
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  تطبیق فیش واریز کارت به کارت و ثبت مرسوله پستی
                </p>
              </div>
              <button
                onClick={() => setSelectedOrderForModal(null)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Receipt Image Preview */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                <CreditCard className="w-4 h-4 text-emerald-400" />
                <span>تصویر فیش واریز مشتری:</span>
              </label>

              {selectedOrderForModal.paymentReceiptUrl ? (
                <div className="relative w-full h-80 rounded-2xl border border-slate-800 bg-slate-950 overflow-hidden flex items-center justify-center group">
                  <Image
                    src={selectedOrderForModal.paymentReceiptUrl}
                    alt="فیش واریز بانکی"
                    fill
                    className="object-contain p-2"
                    unoptimized
                  />
                  <a
                    href={selectedOrderForModal.paymentReceiptUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="absolute bottom-3 left-3 bg-slate-900/90 hover:bg-slate-800 text-white text-xs px-3 py-1.5 rounded-xl flex items-center gap-1.5 backdrop-blur-xs transition-colors border border-slate-700"
                  >
                    <span>مشاهده اندازه اصلی</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              ) : (
                <div className="p-8 text-center rounded-2xl bg-slate-950 border border-slate-800 text-slate-500 text-xs">
                  عکسی برای فیش واریز ثبت نشده است.
                </div>
              )}
            </div>

            {/* Customer & Address Details */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-2xl bg-slate-950/60 border border-slate-800 text-xs">
              <div>
                <span className="text-slate-400">نام گیرنده:</span>
                <p className="font-bold text-white mt-0.5">
                  {selectedOrderForModal.customerName ||
                    `${selectedOrderForModal.user?.firstName || ""} ${selectedOrderForModal.user?.lastName || ""}`.trim() ||
                    "ناشناس"}
                </p>
              </div>

              <div>
                <span className="text-slate-400">تلفن هماهنگی:</span>
                <p className="font-bold text-white mt-0.5" dir="ltr">
                  {selectedOrderForModal.customerPhone || selectedOrderForModal.user?.phone || "—"}
                </p>
              </div>

              <div className="sm:col-span-2">
                <span className="text-slate-400">آدرس دقیق تحویل:</span>
                <p className="font-bold text-slate-200 mt-0.5 leading-relaxed">
                  {selectedOrderForModal.deliveryAddress || "آدرس ثبت نشده"}
                </p>
              </div>

              <div>
                <span className="text-slate-400">مبلغ کل فاکتور:</span>
                <p className="text-sm font-black text-emerald-400 mt-0.5">
                  {formatToman(selectedOrderForModal.total)}
                </p>
              </div>

              <div>
                <span className="text-slate-400">وضعیت پرداخت:</span>
                <p className="font-bold text-slate-200 mt-0.5">
                  {selectedOrderForModal.paymentStatus === "PAID"
                    ? "پرداخت شده و مورد تأیید"
                    : "در انتظار بررسی توسط داروساز"}
                </p>
              </div>
            </div>

            {/* Postal Tracking Code Input */}
            <div className="space-y-2 p-4 rounded-2xl bg-sky-950/40 border border-sky-800/60">
              <label className="text-xs font-bold text-sky-300 flex items-center gap-1.5">
                <Truck className="w-4 h-4 text-sky-400" />
                <span>کد رهگیری مرسوله پستی / بارکد پیک:</span>
              </label>
              <div className="flex gap-2">
                <Input
                  value={trackingCodeInput}
                  onChange={(e) => setTrackingCodeInput(e.target.value)}
                  placeholder="مثال: ۲۴۳۶۸۰۰۰۰۱۱۸۲۳۶..."
                  className="font-mono text-xs"
                />
                <Button
                  onClick={() => handleSaveTrackingCode(selectedOrderForModal)}
                  disabled={updatingId === selectedOrderForModal.id}
                  className="shrink-0 text-xs rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-bold"
                >
                  ثبت و تغییر به ارسال شده
                </Button>
              </div>
            </div>

            {/* Modal Actions */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 border-t border-slate-800">
              <Button
                variant="outline"
                onClick={() => setSelectedOrderForModal(null)}
                className="w-full sm:w-auto text-xs rounded-xl"
              >
                بستن
              </Button>

              <div className="flex items-center gap-2 w-full sm:w-auto">
                <Button
                  variant="primary"
                  onClick={() => {
                    handleQuickStatusChange(selectedOrderForModal.id, "CONFIRMED");
                    setSelectedOrderForModal(null);
                  }}
                  disabled={updatingId === selectedOrderForModal.id}
                  className="flex-1 sm:flex-none text-xs rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white gap-1.5 font-bold"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>تأیید فیش و انتقال به پردازش</span>
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
