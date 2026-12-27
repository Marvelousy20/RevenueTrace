"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { Mark } from "@/components/brand/mark";
import { brand, marketingNav } from "@/lib/brand";
import { cn } from "@/lib/cn";

export function SiteHeader() {
  const pathname = usePathname();
  const [openPath, setOpenPath] = useState<string | null>(null);
  const open = openPath === pathname;
  const panelId = useId();
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const panel = panelRef.current;
    panel?.querySelector<HTMLElement>("a")?.focus();
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpenPath(null);
        buttonRef.current?.focus();
      }
      if (event.key === "Tab" && panel) {
        const items = [...panel.querySelectorAll<HTMLElement>("a, button")];
        const first = items[0];
        const last = items[items.length - 1];
        if (!first || !last) return;
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-canvas">
      <div className="mx-auto flex h-16 w-full max-w-[1240px] items-center justify-between gap-4 px-5 md:px-8 lg:px-12">
        <Link href="/" className="flex min-w-0 items-center gap-2.5" aria-label={`${brand.name} home`}>
          <Mark className="h-7 w-7 shrink-0" />
          <span className="font-display truncate text-[15px] font-semibold tracking-[-0.01em]">{brand.name}</span>
        </Link>
        <nav aria-label="Primary" className="hidden items-center gap-1 lg:flex">
          {marketingNav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={pathname === item.href ? "page" : undefined}
              className={cn(
                "rounded-lg px-3 py-2 text-sm font-medium text-secondary transition-colors duration-200 hover:bg-muted hover:text-ink",
                pathname === item.href && "bg-muted text-ink",
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <Link href="/demo" className="hidden min-h-11 items-center rounded-xl border border-line bg-surface px-4 text-sm font-semibold text-ink hover:bg-muted sm:inline-flex">
            {brand.demoCta}
          </Link>
          <Link href="/workspace" className="inline-flex min-h-11 items-center rounded-xl bg-primary px-4 text-sm font-semibold text-white transition-colors duration-200 hover:bg-primary-hover">
            {brand.primaryCta}
          </Link>
          <button
            ref={buttonRef}
            type="button"
            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-line bg-surface lg:hidden"
            aria-expanded={open}
            aria-controls={panelId}
            onClick={() => setOpenPath(open ? null : pathname)}
          >
            <span className="sr-only">{open ? "Close menu" : "Open menu"}</span>
            <MenuIcon open={open} />
          </button>
        </div>
      </div>
      {open ? (
        <div id={panelId} ref={panelRef} className="border-t border-line bg-surface lg:hidden">
          <nav aria-label="Mobile" className="mx-auto flex max-w-[1240px] flex-col px-5 py-3 md:px-8">
            {marketingNav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                aria-current={pathname === item.href ? "page" : undefined}
                className="min-h-11 rounded-lg px-2 py-3 text-base font-medium text-ink"
              >
                {item.label}
              </Link>
            ))}
            <Link href="/demo" className="min-h-11 rounded-lg px-2 py-3 text-base font-medium text-ink">
              {brand.demoCta}
            </Link>
            <Link href="/contact" className="min-h-11 rounded-lg px-2 py-3 text-base font-medium text-ink">
              Contact
            </Link>
          </nav>
        </div>
      ) : null}
    </header>
  );
}

function MenuIcon({ open }: { open: boolean }) {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
      {open ? (
        <path d="M4 4l10 10M14 4L4 14" stroke="#142039" strokeWidth="1.8" strokeLinecap="round" />
      ) : (
        <path d="M3 5h12M3 9h12M3 13h12" stroke="#142039" strokeWidth="1.8" strokeLinecap="round" />
      )}
    </svg>
  );
}
