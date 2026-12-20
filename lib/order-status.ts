export const ORDER_STATUS_LABELS: Record<string, { label: string; className: string }> = {
  PENDING: { label: "در انتظار پرداخت", className: "bg-yellow/30 text-navy" },
  PROCESSING: { label: "در حال پردازش", className: "bg-blue-soft text-navy" },
  SHIPPED: { label: "ارسال شده", className: "bg-turquoise-soft text-navy" },
  DELIVERED: { label: "تحویل شده", className: "bg-turquoise-soft text-navy" },
  CANCELED: { label: "لغو شده", className: "bg-pink-soft text-primary" },
};

export const PAYMENT_STATUS_LABELS: Record<string, { label: string; className: string }> = {
  PENDING: { label: "در انتظار پرداخت", className: "bg-cream text-muted" },
  PAID: { label: "پرداخت شده", className: "bg-turquoise-soft text-navy" },
  FAILED: { label: "ناموفق", className: "bg-pink-soft text-primary" },
  REFUNDED: { label: "بازگشت وجه", className: "bg-blue-soft text-navy" },
};

export const ORDER_STEPS = ["PENDING", "PROCESSING", "SHIPPED", "DELIVERED"] as const;
