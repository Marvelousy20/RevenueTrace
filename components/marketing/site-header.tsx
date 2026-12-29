"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { Mark } from "@/components/brand/mark";
import { WaitlistLink } from "@/components/marketing/waitlist-link";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { CloseIcon, MenuIcon } from "@/components/ui/icons";
import { brand, marketingMenuNav, marketingNav } from "@/lib/brand";
import { cn } from "@/lib/cn";
import { container } from "@/lib/layout";

export function SiteHeader() {
  const pathname = usePathname();
  const [openPath, setOpenPath] = useState<string | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const open = openPath === pathname;
  const panelId = useId();
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onScroll() {
      setScrolled(window.scrollY > 8);
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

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
    <header
      className={cn(
        "sticky top-0 z-30 transition-[background-color,border-color,box-shadow] duration-200",
        scrolled || open ? "border-b border-line bg-canvas/95 shadow-[0_8px_24px_rgb(16_27_43_/_0.04)] backdrop-blur-md" : "border-b border-transparent bg-canvas",
      )}
    >
      <div className={`${container} flex h-[4.25rem] items-center gap-4`}>
        <Link href="/" className="flex shrink-0 items-center gap-2.5" aria-label={`${brand.name} home`}>
          <Mark className="h-8 w-8 shrink-0" />
          <span className="font-display text-[16px] font-semibold tracking-[-0.02em]">{brand.name}</span>
        </Link>
        <nav aria-label="Primary" className="hidden min-w-0 flex-1 items-center justify-center gap-1 lg:flex">
          {marketingNav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={pathname === item.href ? "page" : undefined}
              className={cn(
                "whitespace-nowrap rounded-lg px-2.5 py-2 text-[14px] font-medium text-secondary transition-colors duration-200 hover:text-ink",
                pathname === item.href && "text-ink",
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex shrink-0 items-center gap-2">
          <div className="hidden lg:block">
            <ThemeToggle compact />
          </div>
          <Link
            href="/demo"
            className="hidden min-h-11 items-center px-2 text-sm font-semibold text-ink hover:text-primary lg:inline-flex"
          >
            {brand.demoCta}
          </Link>
          <WaitlistLink className="inline-flex min-h-11 items-center rounded-[12px] bg-primary px-4 text-sm font-semibold text-on-primary transition-colors duration-200 hover:bg-primary-hover">
            {brand.primaryCta}
          </WaitlistLink>
          <button
            ref={buttonRef}
            type="button"
            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-[12px] border border-line bg-elevated lg:hidden"
            aria-expanded={open}
            aria-controls={panelId}
            onClick={() => setOpenPath(open ? null : pathname)}
          >
            <span className="sr-only">{open ? "Close menu" : "Open menu"}</span>
            {open ? <CloseIcon /> : <MenuIcon />}
          </button>
        </div>
      </div>
      {open ? (
        <div id={panelId} ref={panelRef} className="border-t border-line bg-elevated lg:hidden">
          <nav aria-label="Mobile" className={`${container} flex flex-col py-3`}>
            {marketingMenuNav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                aria-current={pathname === item.href ? "page" : undefined}
                className="min-h-11 rounded-lg px-1 py-3 text-base font-medium text-ink"
              >
                {item.label}
              </Link>
            ))}
            <Link href="/demo" className="min-h-11 rounded-lg px-1 py-3 text-base font-medium text-ink">
              {brand.demoCta}
            </Link>
            <WaitlistLink className="min-h-11 rounded-lg px-1 py-3 text-base font-medium text-ink">{brand.waitlistCta}</WaitlistLink>
            <div className="px-1 py-3">
              <ThemeToggle />
            </div>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
