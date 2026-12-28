"use client";

import { useState } from "react";
import { useGuestAccess } from "@/components/guest/guest-access";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { useWorkspace } from "@/components/workspace/workspace-app";
import { Dialog } from "@/components/ui/dialog";
import { PageHeader } from "@/components/ui/page-header";

export function SettingsView() {
  const { state, dispatch } = useWorkspace();
  const { restrict } = useGuestAccess();
  const profile = state.profile;
  const [confirming, setConfirming] = useState(false);

  if (!profile) return null;

  return (
    <div>
      <PageHeader
        title="Settings"
        lede="This guest session uses Northline Trading sample records. Profile, team and integration settings need a full account."
      />
      <section className="max-w-3xl rounded-[14px] border border-line bg-surface p-4">
        <h2 className="text-base font-semibold">Appearance</h2>
        <p className="mt-2 text-sm leading-6 text-secondary">Choose light, dark or system theme. The preference is stored on this device.</p>
        <div className="mt-3">
          <ThemeToggle />
        </div>
      </section>
      <section className="mt-4 max-w-3xl rounded-[14px] border border-line bg-surface p-4">
        <h2 className="text-base font-semibold">Guest business profile</h2>
        <dl className="mt-3 grid gap-3 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-secondary">Business</dt>
            <dd className="font-semibold">{profile.businessName}</dd>
          </div>
          <div>
            <dt className="text-secondary">Reporting currency</dt>
            <dd className="font-semibold">{profile.reportingCurrency}</dd>
          </div>
          <div>
            <dt className="text-secondary">Country</dt>
            <dd className="font-semibold">{profile.country}</dd>
          </div>
          <div>
            <dt className="text-secondary">Branch</dt>
            <dd className="font-semibold">{profile.branches.join(", ") || "Unassigned"}</dd>
          </div>
        </dl>
        <button
          type="button"
          className="mt-4 min-h-11 rounded-xl border border-line px-4 text-sm font-semibold"
          onClick={() => restrict("Editing a permanent business profile needs a full account.")}
        >
          Edit business profile
        </button>
      </section>
      <section className="mt-4 max-w-3xl rounded-[14px] border border-line bg-surface p-4">
        <h2 className="text-base font-semibold">Restricted in the guest workspace</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-6 text-secondary">
          <li>Importing real financial files</li>
          <li>Connecting banks, gateways or accounting systems</li>
          <li>Saving a permanent customer ledger</li>
          <li>Inviting team members</li>
        </ul>
        <div className="mt-4 flex flex-wrap gap-2">
          <button type="button" className="min-h-11 rounded-xl border border-line px-4 text-sm font-semibold" onClick={() => restrict("External integrations need a full account.")}>
            Connect an integration
          </button>
          <button type="button" className="min-h-11 rounded-xl border border-line px-4 text-sm font-semibold" onClick={() => restrict("Team management needs a full account.")}>
            Manage team
          </button>
        </div>
      </section>
      <section className="mt-4 max-w-3xl rounded-[14px] border border-line p-4">
        <h2 className="text-base font-semibold">Reset guest session</h2>
        <p className="mt-2 text-sm leading-6 text-secondary">
          This restores the original Northline Trading sample records, allocations and decisions for this browser session.
        </p>
        <button type="button" className="mt-3 min-h-11 rounded-xl border border-danger-border bg-danger-soft px-4 text-sm font-semibold text-danger" onClick={() => setConfirming(true)}>
          Reset guest session
        </button>
      </section>
      <Dialog open={confirming} title="Reset guest session" onClose={() => setConfirming(false)}>
        <p className="text-sm leading-6 text-secondary">The sample workspace will return to its starting position. This cannot restore later guest actions.</p>
        <div className="mt-4 flex gap-2">
          <button
            type="button"
            className="min-h-11 rounded-xl bg-danger px-4 text-sm font-semibold text-on-primary"
            onClick={() => {
              dispatch({ type: "reset" });
              setConfirming(false);
            }}
          >
            Reset session
          </button>
          <button type="button" className="min-h-11 rounded-xl border border-line px-4 text-sm font-semibold" onClick={() => setConfirming(false)}>
            Cancel
          </button>
        </div>
      </Dialog>
    </div>
  );
}
