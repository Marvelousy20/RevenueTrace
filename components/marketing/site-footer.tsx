import Link from "next/link";
import { Mark } from "@/components/brand/mark";
import { WaitlistLink } from "@/components/marketing/waitlist-link";
import { brand, footerNav, legalConfig } from "@/lib/brand";
import { container } from "@/lib/layout";

const groups = [
  ["Product", footerNav.product],
  ["Solutions", footerNav.solutions],
  ["Company", footerNav.company],
  ["Legal", footerNav.legal],
] as const;

export function SiteFooter() {
  return (
    <footer className="border-t border-line bg-surface">
      <div className={`${container} grid gap-10 py-14 md:py-16 lg:grid-cols-[1.5fr_repeat(4,1fr)]`}>
        <div>
          <div className="flex items-center gap-2.5">
            <Mark className="h-8 w-8" />
            <p className="font-display text-[16px] font-semibold tracking-[-0.02em]">{brand.name}</p>
          </div>
          <p className="mt-4 max-w-sm text-sm leading-6 text-secondary">{brand.footer}</p>
          <p className="mt-4 text-sm">
            <a className="font-semibold text-primary hover:text-primary-hover" href={`mailto:${legalConfig.contactEmail}`}>
              {legalConfig.contactEmail}
            </a>
          </p>
        </div>
        {groups.map(([label, items]) => (
          <nav key={label} aria-label={label}>
            <p className="text-sm font-semibold text-ink">{label}</p>
            <ul className="mt-4 space-y-2.5">
              {items.map((item) => (
                <li key={item.href}>
                  {item.href === "/#waitlist" ? (
                    <WaitlistLink className="text-sm text-secondary hover:text-ink">{item.label}</WaitlistLink>
                  ) : (
                    <Link href={item.href} className="text-sm text-secondary hover:text-ink">
                      {item.label}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
    </footer>
  );
}
