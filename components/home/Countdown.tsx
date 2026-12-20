"use client";

import { useEffect, useState } from "react";
import { Timer } from "lucide-react";
import { toFaDigits } from "@/lib/format";

function diff(target: number) {
  const ms = Math.max(0, target - Date.now());
  return {
    total: ms,
    days: Math.floor(ms / 86400000),
    hours: Math.floor((ms % 86400000) / 3600000),
    minutes: Math.floor((ms % 3600000) / 60000),
    seconds: Math.floor((ms % 60000) / 1000),
  };
}

export function Countdown({ endsAt }: { endsAt: string }) {
  const target = new Date(endsAt).getTime();
  const [left, setLeft] = useState<ReturnType<typeof diff> | null>(null);

  useEffect(() => {
    setLeft(diff(target));
    const timer = setInterval(() => setLeft(diff(target)), 1000);
    return () => clearInterval(timer);
  }, [target]);

  if (!left) {
    return <div className="h-[42px] w-[186px] animate-pulse rounded-xl bg-white/60" aria-hidden="true" />;
  }

  if (left.total <= 0) {
    return (
      <span className="chip bg-white/70 text-muted">
        <Timer size={13} /> کمپین به پایان رسید
      </span>
    );
  }

  const cells = [
    { value: left.seconds, label: "ثانیه" },
    { value: left.minutes, label: "دقیقه" },
    { value: left.hours, label: "ساعت" },
    { value: left.days, label: "روز" },
  ];

  return (
    <div className="flex items-center gap-1.5" aria-label="زمان باقی‌مانده تا پایان کمپین">
      {cells.map((c) => (
        <div
          key={c.label}
          className="flex min-w-[42px] flex-col items-center rounded-xl bg-white px-1.5 py-1 text-center shadow-sm"
        >
          <span className="text-sm font-extrabold text-primary">{toFaDigits(String(c.value).padStart(2, "0"))}</span>
          <span className="text-[9px] text-muted">{c.label}</span>
        </div>
      ))}
    </div>
  );
}
