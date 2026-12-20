"use client";

import { useEffect, useState } from "react";
import { BadgeCheck, Headphones, Truck } from "lucide-react";

const items = [
  { icon: BadgeCheck, text: "پرداخت امن و مطمئن" },
  { icon: Truck, text: "ارسال به سراسر کشور" },
  { icon: Headphones, text: "پشتیبانی ۲۴ ساعته" },
];

export function TopBar() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => setIndex((i) => (i + 1) % items.length), 4200);
    return () => clearInterval(timer);
  }, []);

  const Icon = items[index].icon;

  return (
    <div className="bg-gradient-to-l from-primary to-primary-soft text-white">
      <div className="container-page flex h-9 items-center justify-between text-[11px] sm:text-xs">
        <div className="flex items-center gap-2 overflow-hidden">
          <Icon size={14} className="shrink-0 text-yellow" />
          <span key={index} className="animate-fade-in font-medium">
            {items[index].text}
          </span>
        </div>
        <div className="hidden items-center gap-3 sm:flex">
          {items.map((item, i) => (
            <button
              key={item.text}
              onClick={() => setIndex(i)}
              aria-label={item.text}
              className={`h-1.5 rounded-full transition-all ${
                i === index ? "w-4 bg-yellow" : "w-1.5 bg-white/40 hover:bg-white/70"
              }`}
            />
          ))}
        </div>
        <div className="hidden items-center gap-4 text-white/85 md:flex">
          <span>۰۲۱-۹۱۰۰۱۲۳۴</span>
          <span className="h-3 w-px bg-white/30" />
          <span>ارسال رایگان بالای ۱ میلیون تومان</span>
        </div>
      </div>
    </div>
  );
}
