import type { ReactNode } from "react";
import { container, pageTitle } from "@/lib/layout";

export function PageHero({
  eyebrow,
  title,
  lede,
  actions,
}: {
  eyebrow: string;
  title: string;
  lede: string;
  actions?: ReactNode;
}) {
  return (
    <header className="hero-wash border-b border-line">
      <div className={`${container} py-16 md:py-24`}>
        <p className="text-sm font-semibold text-primary">{eyebrow}</p>
        <h1 className={`mt-3 max-w-3xl ${pageTitle}`}>{title}</h1>
        <p className="mt-5 max-w-2xl text-lg leading-8 text-secondary">{lede}</p>
        {actions ? <div className="mt-8 flex flex-wrap gap-3">{actions}</div> : null}
      </div>
    </header>
  );
}
