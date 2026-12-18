"use client";

import { useState } from "react";
import { faqs } from "@/lib/content/site";

export function FaqList() {
  const [open, setOpen] = useState<string | null>(faqs[0]?.id ?? null);
  return (
    <div className="divide-y divide-line border-y border-line">
      {faqs.map((item) => {
        const expanded = open === item.id;
        return (
          <div key={item.id}>
            <h3>
              <button
                type="button"
                className="flex min-h-14 w-full items-center justify-between gap-4 py-3 text-left text-base font-semibold text-ink"
                aria-expanded={expanded}
                aria-controls={`faq-${item.id}`}
                onClick={() => setOpen(expanded ? null : item.id)}
              >
                {item.question}
                <span className="font-mono text-sm text-secondary" aria-hidden="true">
                  {expanded ? "–" : "+"}
                </span>
              </button>
            </h3>
            {expanded ? (
              <div id={`faq-${item.id}`} className="pb-4 pr-8 text-[15px] leading-7 text-secondary">
                {item.answer}
              </div>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}
