"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useId, useState, useSyncExternalStore, type ReactNode } from "react";
import { Mark } from "@/components/brand/mark";
import { GuestAccessProvider } from "@/components/guest/guest-access";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { PageHeadingContext } from "@/components/ui/page-header";
import {
  CloseIcon,
  DiscrepancyIcon,
  InsightsIcon,
  InvoiceIcon,
  MenuIcon,
  OverviewIcon,
  PaymentsIcon,
  ReconcileIcon,
  ReportsIcon,
  SettingsIcon,
} from "@/components/ui/icons";
import { workspaceNav } from "@/lib/brand";
import { cn } from "@/lib/cn";
import { GUEST_LABEL } from "@/lib/guest/session";
import type { BusinessProfile, WorkspaceState } from "@/lib/domain/types";
import { formatTimestamp } from "@/lib/format";
import {
  dispatchWorkspace,
  getServerWorkspaceState,
  getWorkspaceState,
  subscribeWorkspace,
} from "@/lib/workspace/browser-store";
import type { WorkspaceAction } from "@/lib/workspace/reducer";

const navIcons = {
  overview: OverviewIcon,
  invoices: InvoiceIcon,
  payments: PaymentsIcon,
  reconciliation: ReconcileIcon,
  discrepancies: DiscrepancyIcon,
  insights: InsightsIcon,
  reports: ReportsIcon,
  settings: SettingsIcon,
} as const;

export function useWorkspace(): {
  state: WorkspaceState;
  dispatch: (action: WorkspaceAction) => void;
} {
  const state = useSyncExternalStore(subscribeWorkspace, getWorkspaceState, getServerWorkspaceState);
  return { state, dispatch: dispatchWorkspace };
}

export function WorkspaceApp({
  children,
  embedded = false,
}: {
  children: ReactNode;
  embedded?: boolean;
}) {
  const { state } = useWorkspace();
  const profile = state.profile;

  if (!profile) return null;

  return (
    <GuestAccessProvider>
      <PageHeadingContext.Provider value={embedded ? "h2" : "h1"}>
        <Shell profile={profile} updatedAt={state.updatedAt} embedded={embedded}>
          {children}
        </Shell>
      </PageHeadingContext.Provider>
    </GuestAccessProvider>
  );
}

function Shell({
  profile,
  updatedAt,
  children,
  embedded,
}: {
  profile: BusinessProfile;
  updatedAt: string | null;
  children: ReactNode;
  embedded: boolean;
}) {
  const pathname = usePathname();
  const [openPath, setOpenPath] = useState<string | null>(null);
  const open = openPath === pathname;
  const panelId = useId();
  const status = updatedAt
    ? `Updated ${formatTimestamp(updatedAt, profile.locale, profile.timeZone)}`
    : "Guest session on this device";

  return (
    <div className={embedded ? "bg-elevated" : "min-h-screen bg-canvas md:grid md:grid-cols-[260px_minmax(0,1fr)]"}>
      {embedded ? null : (
        <aside className="no-print hidden border-r border-line bg-surface md:flex md:min-h-screen md:flex-col">
          <Sidebar status={status} />
        </aside>
      )}
      <div className="min-w-0">
        <header className="no-print sticky top-0 z-20 flex h-14 items-center justify-between gap-3 border-b border-line bg-canvas/95 px-4 backdrop-blur-md md:px-6">
          <div className="flex min-w-0 items-center gap-2">
            {embedded ? null : (
              <button
                type="button"
                className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-line bg-surface md:hidden"
                aria-expanded={open}
                aria-controls={panelId}
                onClick={() => setOpenPath(open ? null : pathname)}
              >
                <span className="sr-only">{open ? "Close workspace menu" : "Open workspace menu"}</span>
                {open ? <CloseIcon /> : <MenuIcon />}
              </button>
            )}
            <p className="truncate text-sm font-semibold" title={profile.businessName}>
              {profile.businessName}
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <p className="hidden rounded-lg bg-warning-soft px-2 py-1 text-xs font-semibold text-warning sm:block">Guest</p>
            {embedded ? null : <ThemeToggle compact />}
          </div>
        </header>
        <p className="border-b border-line bg-warning-soft px-4 py-1.5 text-xs font-medium text-warning md:px-6">{GUEST_LABEL}</p>
        {open && !embedded ? (
          <div className="fixed inset-0 z-40 md:hidden">
            <button type="button" className="absolute inset-0 bg-overlay" aria-label="Close workspace menu" onClick={() => setOpenPath(null)} />
            <div id={panelId} className="relative h-full w-[min(100%,280px)] overflow-y-auto bg-surface">
              <Sidebar status={status} onNavigate={() => setOpenPath(null)} />
            </div>
          </div>
        ) : null}
        <main id={embedded ? undefined : "main"} className="min-w-0 px-4 py-5 md:px-6 md:py-6">
          {children}
        </main>
      </div>
    </div>
  );
}

function Sidebar({ status, onNavigate }: { status: string; onNavigate?: () => void }) {
  const pathname = usePathname();
  return (
    <div className="flex h-full flex-col">
      <Link href="/" className="flex items-center gap-2 px-4 py-4" onClick={onNavigate}>
        <Mark className="h-7 w-7" />
        <span className="font-display text-sm font-semibold">Reconvvia</span>
      </Link>
      <p className="px-4 pb-2 text-xs font-semibold text-warning">Guest environment</p>
      <nav aria-label="Workspace" className="flex flex-1 flex-col gap-0.5 px-2">
        {workspaceNav.map((item) => {
          const active = item.href === "/workspace" ? pathname === "/workspace" : pathname.startsWith(item.href);
          const Icon = navIcons[item.icon];
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              onClick={onNavigate}
              className={cn(
                "flex min-h-11 items-center gap-3 rounded-xl px-3 py-2 text-sm",
                active ? "bg-indigo-soft font-semibold text-ink" : "text-secondary hover:bg-muted hover:text-ink",
              )}
            >
              <Icon className="shrink-0" />
              <span className="min-w-0">
                <span className="block truncate">{item.label}</span>
                <span className="block truncate text-xs font-normal text-secondary">{item.description}</span>
              </span>
            </Link>
          );
        })}
      </nav>
      <p className="px-4 py-4 text-xs text-secondary">{status}</p>
    </div>
  );
}
