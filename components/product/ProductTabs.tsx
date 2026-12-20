"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

export function ProductTabs({
  tabs,
}: {
  tabs: { id: string; label: string; content: React.ReactNode }[];
}) {
  const [active, setActive] = useState(tabs[0]?.id);

  return (
    <div className="mt-10 rounded-2xl border border-line">
      <div className="no-scrollbar flex gap-1 overflow-x-auto border-b border-line p-2" role="tablist">
        {tabs.map((t) => (
          <button
            key={t.id}
            role="tab"
            aria-selected={active === t.id}
            onClick={() => setActive(t.id)}
            className={cn(
              "shrink-0 rounded-xl px-4 py-2 text-[13px] font-semibold transition",
              active === t.id ? "bg-primary text-white" : "text-muted hover:bg-cream hover:text-primary",
            )}
          >
            {t.label}
          </button>
        ))}
      </div>
      <div className="p-4 md:p-6" role="tabpanel">
        {tabs.find((t) => t.id === active)?.content}
      </div>
    </div>
  );
}
