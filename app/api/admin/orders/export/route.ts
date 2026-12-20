import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatFaDate } from "@/lib/format";
import { ORDER_STATUS_LABELS, PAYMENT_STATUS_LABELS } from "@/lib/order-status";

export async function GET() {
  const user = await getSessionUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const orders = await prisma.order.findMany({
    orderBy: { createdAt: "desc" },
    include: { items: { select: { id: true } } },
  });

  const cell = (value: string | number | null | undefined): string => {
    const s = value === null || value === undefined ? "" : String(value);
    return `"${s.replace(/"/g, '""')}"`;
  };

  const headers = [
    "شماره سفارش",
    "تاریخ",
    "مشتری",
    "موبایل",
    "استان",
    "شهر",
    "مبلغ کل",
    "وضعیت",
    "وضعیت پرداخت",
    "کد رهگیری",
  ];

  const lines = [
    headers.map(cell).join(","),
    ...orders.map((o) =>
      [
        cell(o.orderNumber),
        cell(formatFaDate(o.createdAt)),
        cell(o.customerName),
        cell(o.phone),
        cell(o.province),
        cell(o.city),
        cell(o.total),
        cell(ORDER_STATUS_LABELS[o.status]?.label ?? o.status),
        cell(PAYMENT_STATUS_LABELS[o.paymentStatus]?.label ?? o.paymentStatus),
        cell(o.trackingCode ?? ""),
      ].join(","),
    ),
  ];

  const csv = `\uFEFF${lines.join("\r\n")}`;

  return new NextResponse(csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="orders.csv"',
    },
  });
}
