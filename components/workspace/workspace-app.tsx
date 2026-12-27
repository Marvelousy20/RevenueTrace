"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useId, useState, useSyncExternalStore, type FormEvent, type ReactNode } from "react";
import { Mark } from "@/components/brand/mark";
import { Field } from "@/components/ui/field";
import { Select } from "@/components/ui/select";
import { countries } from "@/lib/countries";
import { currencies } from "@/lib/currencies";
import { workspaceNav } from "@/lib/brand";
import { cn } from "@/lib/cn";
import type { BusinessProfile, WorkspaceState } from "@/lib/domain/types";
import { formatTimestamp } from "@/lib/format";
import { browserLocale, browserTimeZone, createProfile } from "@/lib/workspace/state";
import { dispatchWorkspace, getServerWorkspaceState, getWorkspaceState, subscribeWorkspace } from "@/lib/workspace/browser-store";
import type { WorkspaceAction } from "@/lib/workspace/reducer";

export function useWorkspace(): { state: WorkspaceState; dispatch: (action: WorkspaceAction) => void } {
  const state = useSyncExternalStore(subscribeWorkspace, getWorkspaceState, getServerWorkspaceState);
  return { state, dispatch: dispatchWorkspace };
}

export function WorkspaceApp({ children }: { children: ReactNode }) {
  const { state, dispatch } = useWorkspace();

  if (!state.profile) {
    return (
      <>
        <main id="main">
          <Onboarding onContinue={(profile) => dispatch({ type: "set-profile", profile })} />
        </main>
        <div hidden>{children}</div>
      </>
    );
  }

  return (
    <Shell profile={state.profile} updatedAt={state.updatedAt}>
      {children}
    </Shell>
  );
}

function Shell({
  profile,
  updatedAt,
  children,
}: {
  profile: BusinessProfile;
  updatedAt: string | null;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const [openPath, setOpenPath] = useState<string | null>(null);
  const open = openPath === pathname;
  const panelId = useId();
  const status = updatedAt
    ? `Session on this device · Updated ${formatTimestamp(updatedAt, profile.locale, profile.timeZone)}`
    : "Session on this device";

  return (
    <div className="min-h-screen bg-canvas md:grid md:grid-cols-[232px_minmax(0,1fr)]">
      <aside className="no-print hidden border-r border-line bg-surface md:flex md:min-h-screen md:flex-col">
        <Sidebar />
      </aside>
      <div className="min-w-0">
        <header className="no-print sticky top-0 z-20 flex h-14 items-center justify-between gap-3 border-b border-line bg-canvas px-4 md:px-6">
          <div className="flex min-w-0 items-center gap-2">
            <button
              type="button"
              className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-line bg-surface md:hidden"
              aria-expanded={open}
              aria-controls={panelId}
              onClick={() => setOpenPath(open ? null : pathname)}
            >
              <span className="sr-only">{open ? "Close workspace menu" : "Open workspace menu"}</span>
              <span aria-hidden="true" className="text-lg leading-none">
                ≡
              </span>
            </button>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold" title={profile.businessName}>
                {profile.businessName}
              </p>
              <p className="truncate text-xs text-secondary">{status}</p>
            </div>
          </div>
          <p className="hidden text-xs text-secondary sm:block">{profile.reportingCurrency}</p>
        </header>
        {open ? (
          <div className="fixed inset-0 z-40 md:hidden">
            <button type="button" className="absolute inset-0 bg-[#142039]/40" aria-label="Close workspace menu" onClick={() => setOpenPath(null)} />
            <div id={panelId} className="relative h-full w-[min(100%,280px)] overflow-y-auto bg-surface">
              <Sidebar onNavigate={() => setOpenPath(null)} />
            </div>
          </div>
        ) : null}
        <main id="main" className="min-w-0 px-4 py-5 md:px-6 md:py-6">
          {children}
        </main>
      </div>
    </div>
  );
}

function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  return (
    <div className="flex h-full flex-col">
      <Link href="/" className="flex items-center gap-2 px-4 py-4" onClick={onNavigate}>
        <Mark className="h-7 w-7" />
        <span className="font-display text-sm font-semibold">Reconvvia</span>
      </Link>
      <nav aria-label="Workspace" className="flex flex-col px-2">
        {workspaceNav.map((item) => {
          const active = item.href === "/workspace" ? pathname === "/workspace" : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              onClick={onNavigate}
              className={cn("min-h-11 rounded-xl px-3 py-2 text-sm", active ? "bg-indigo-soft font-semibold text-ink" : "text-secondary hover:bg-muted hover:text-ink")}
            >
              <span className="block">{item.label}</span>
              <span className="block text-xs font-normal text-secondary">{item.description}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}

function Onboarding({ onContinue }: { onContinue: (profile: BusinessProfile) => void }) {
  const [businessName, setBusinessName] = useState("");
  const [country, setCountry] = useState("");
  const [reportingCurrency, setReportingCurrency] = useState("");
  const [branchDraft, setBranchDraft] = useState("");
  const [branches, setBranches] = useState<string[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});

  function addBranch() {
    const next = branchDraft.trim();
    if (!next) return;
    if (branches.some((branch) => branch.toLowerCase() === next.toLowerCase())) {
      setErrors((current) => ({ ...current, branch: "That branch is already listed." }));
      return;
    }
    if (next.length > 80) {
      setErrors((current) => ({ ...current, branch: "Use 80 characters or fewer." }));
      return;
    }
    setBranches((current) => [...current, next]);
    setBranchDraft("");
    setErrors((current) => ({ ...current, branch: "" }));
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors: Record<string, string> = {};
    if (businessName.trim().length < 2 || businessName.trim().length > 160) nextErrors.businessName = "Enter the business name, between 2 and 160 characters.";
    if (!country) nextErrors.country = "Select a country or territory.";
    if (!reportingCurrency) nextErrors.reportingCurrency = "Select the reporting currency.";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;
    onContinue(
      createProfile({
        businessName,
        country,
        reportingCurrency,
        branches,
        locale: browserLocale(),
        timeZone: browserTimeZone(),
      }),
    );
  }

  return (
    <div className="mx-auto grid w-full max-w-[1240px] gap-8 px-5 py-10 md:px-8 lg:grid-cols-12 lg:px-12">
      <div className="lg:col-span-5">
        <Mark className="h-8 w-8" />
        <h1 className="mt-4 font-display text-4xl font-semibold tracking-[-0.02em]">Open a local workspace</h1>
        <p className="mt-4 text-base leading-7 text-secondary">
          Name the business, where it operates, and the currency you want new rows to use. Branches are optional. This opens a workspace in this browser. It does not create an account.
        </p>
        <p className="mt-3 text-sm leading-6 text-secondary">
          Records stay in this browser until you reset them or clear the browser data. They are not uploaded to a customer database.
        </p>
      </div>
      <form onSubmit={submit} noValidate className="rounded-[14px] border border-line bg-surface p-5 lg:col-span-7">
        <div className="grid gap-4">
          <Field label="Business name" required value={businessName} onChange={(event) => setBusinessName(event.target.value)} error={errors.businessName} autoComplete="organization" />
          <Select label="Country or territory" required value={country} onChange={(event) => setCountry(event.target.value)} error={errors.country}>
            <option value="">Select a country or territory</option>
            {countries.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </Select>
          <Select label="Reporting currency" required value={reportingCurrency} onChange={(event) => setReportingCurrency(event.target.value)} error={errors.reportingCurrency} hint="Used as the default for new rows. Other currencies can still be entered and are never combined.">
            <option value="">Select a currency</option>
            {currencies.map((item) => (
              <option key={item.code} value={item.code}>
                {item.code} — {item.name}
              </option>
            ))}
          </Select>
          <div>
            <label htmlFor="branch-draft" className="mb-1.5 block text-sm font-medium">
              Branches <span className="font-normal text-secondary">(optional)</span>
            </label>
            <div className="flex gap-2">
              <input id="branch-draft" value={branchDraft} onChange={(event) => setBranchDraft(event.target.value)} className="h-11 min-w-0 flex-1 rounded-xl border border-line px-3 text-sm" />
              <button type="button" onClick={addBranch} className="min-h-11 rounded-xl border border-line px-3 text-sm font-semibold">
                Add branch
              </button>
            </div>
            {errors.branch ? (
              <p role="alert" className="mt-1.5 text-sm text-danger">
                {errors.branch}
              </p>
            ) : null}
            {branches.length > 0 ? (
              <ul className="mt-3 flex flex-wrap gap-2">
                {branches.map((branch) => (
                  <li key={branch} className="inline-flex items-center gap-2 rounded-lg border border-line px-2 py-1 text-sm">
                    {branch}
                    <button type="button" className="min-h-11 font-semibold text-secondary" onClick={() => setBranches((current) => current.filter((item) => item !== branch))}>
                      Remove
                    </button>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        </div>
        <button type="submit" className="mt-5 inline-flex min-h-11 items-center rounded-xl bg-primary px-4 text-sm font-semibold text-white hover:bg-primary-hover">
          Continue to workspace
        </button>
      </form>
    </div>
  );
}
