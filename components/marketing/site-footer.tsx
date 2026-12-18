import Link from "next/link";
import { Mark } from "@/components/brand/mark";
import { brand, legalNav, marketingNav } from "@/lib/brand";

export function SiteFooter() {
  return (
    <footer className="border-t border-line bg-surface">
      <div className="mx-auto grid w-full max-w-[1240px] gap-8 px-5 py-10 md:px-8 lg:grid-cols-[1.4fr_1fr_1fr] lg:px-12">
        <div>
          <div className="flex items-center gap-2.5">
            <Mark className="h-7 w-7" />
            <p className="font-display text-[15px] font-semibold">{brand.name}</p>
          </div>
          <p className="mt-3 max-w-sm text-sm leading-6 text-secondary">{brand.nameStatus}</p>
        </div>
        <nav aria-label="Product">
          <p className="text-sm font-semibold text-ink">Product</p>
          <ul className="mt-3 space-y-2">
            {marketingNav.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="text-sm text-secondary hover:text-ink">
                  {item.label}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/workspace" className="text-sm text-secondary hover:text-ink">
                Workspace
              </Link>
            </li>
          </ul>
        </nav>
        <nav aria-label="Company">
          <p className="text-sm font-semibold text-ink">Company</p>
          <ul className="mt-3 space-y-2">
            {legalNav.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="text-sm text-secondary hover:text-ink">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </footer>
  );
}
