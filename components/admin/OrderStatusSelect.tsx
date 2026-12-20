"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { updateOrderStatusAction } from "@/lib/actions/admin";
import { ORDER_STATUS_LABELS, PAYMENT_STATUS_LABELS } from "@/lib/order-status";

const ORDER_STATUS_OPTIONS = ["PENDING", "PROCESSING", "SHIPPED", "DELIVERED", "CANCELED"] as const;
const PAYMENT_STATUS_OPTIONS = ["PENDING", "PAID", "FAILED", "REFUNDED"] as const;

export function OrderStatusSelect({
  orderId,
  status,
  paymentStatus,
}: {
  orderId: string;
  status: string;
  paymentStatus: string;
}) {
  const router = useRouter();
  const [orderStatus, setOrderStatus] = useState(status);
  const [payStatus, setPayStatus] = useState(paymentStatus);
  const [saving, setSaving] = useState(false);

  async function save(nextStatus: string, nextPayment: string) {
    setOrderStatus(nextStatus);
    setPayStatus(nextPayment);
    setSaving(true);
    try {
      const res = await updateOrderStatusAction(orderId, nextStatus, nextPayment);
      if (res?.ok) {
        toast.success("وضعیت سفارش به‌روزرسانی شد.");
        router.refresh();
      } else {
        toast.error("به‌روزرسانی وضعیت سفارش انجام نشد.");
      }
    } catch {
      toast.error("به‌روزرسانی وضعیت سفارش انجام نشد.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <label className="block">
        <span className="label">وضعیت سفارش</span>
        <select
          value={orderStatus}
          disabled={saving}
          onChange={(e) => save(e.target.value, payStatus)}
          className="input"
        >
          {ORDER_STATUS_OPTIONS.map((s) => (
            <option key={s} value={s}>
              {ORDER_STATUS_LABELS[s]?.label ?? s}
            </option>
          ))}
        </select>
      </label>
      <label className="block">
        <span className="label">وضعیت پرداخت</span>
        <select
          value={payStatus}
          disabled={saving}
          onChange={(e) => save(orderStatus, e.target.value)}
          className="input"
        >
          {PAYMENT_STATUS_OPTIONS.map((s) => (
            <option key={s} value={s}>
              {PAYMENT_STATUS_LABELS[s]?.label ?? s}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}