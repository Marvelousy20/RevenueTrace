"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

export function WaitlistLink({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  const pathname = usePathname();

  return (
    <Link
      href="/#waitlist"
      className={className}
      onClick={(event) => {
        if (pathname !== "/") return;
        const target = document.getElementById("waitlist");
        if (!target) return;
        event.preventDefault();
        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        target.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
        history.replaceState(null, "", "/#waitlist");
        target.querySelector<HTMLElement>("input, textarea, select")?.focus();
      }}
    >
      {children}
    </Link>
  );
}
