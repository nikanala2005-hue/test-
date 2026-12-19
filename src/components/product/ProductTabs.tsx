'use client';

import { useState } from 'react';
import { ChevronDown } from 'lucide-react';

type Section = { title: string; content: React.ReactNode };

export function ProductTabs({ sections }: { sections: Section[] }) {
  const [open, setOpen] = useState(0);

  return (
    <div className="border-t border-line">
      {sections.map((section, i) => {
        const active = open === i;
        return (
          <div key={section.title} className="border-b border-line">
            <button
              type="button"
              onClick={() => setOpen(active ? -1 : i)}
              aria-expanded={active}
              className="flex w-full items-center justify-between py-4 text-[13px] font-medium text-ink"
            >
              {section.title}
              <ChevronDown size={15} className={`text-muted transition-transform ${active ? 'rotate-180' : ''}`} />
            </button>
            {active ? (
              <div className="animate-fade-in pb-6 text-[12.5px] leading-8 text-muted">{section.content}</div>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}
