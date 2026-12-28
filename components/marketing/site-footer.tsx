import Link from "next/link";
import { Mark } from "@/components/brand/mark";
import { WaitlistLink } from "@/components/marketing/waitlist-link";
import { brand, footerNav, legalConfig } from "@/lib/brand";

const groups = [
  ["Product", footerNav.product],
  ["Solutions", footerNav.solutions],
  ["Company", footerNav.company],
  ["Legal", footerNav.legal],
] as const;

export function SiteFooter() {
  return (
    <footer className="border-t border-line bg-surface">
      <div className="mx-auto grid w-full max-w-[1240px] gap-8 px-5 py-10 md:px-8 lg:grid-cols-[1.4fr_repeat(4,1fr)] lg:px-12">
        <div>
          <div className="flex items-center gap-2.5">
            <Mark className="h-7 w-7" />
            <p className="font-display text-[15px] font-semibold">{brand.name}</p>
          </div>
          <p className="mt-3 max-w-sm text-sm leading-6 text-secondary">{brand.footer}</p>
          <p className="mt-3 text-sm">
            <a className="font-semibold text-primary" href={`mailto:${legalConfig.contactEmail}`}>
              {legalConfig.contactEmail}
            </a>
          </p>
        </div>
        {groups.map(([label, items]) => (
          <nav key={label} aria-label={label}>
            <p className="text-sm font-semibold text-ink">{label}</p>
            <ul className="mt-3 space-y-2">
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
