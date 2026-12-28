"use client";

import Link from "next/link";
import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import { Dialog } from "@/components/ui/dialog";

type GuestAccessValue = {
  restrict: (reason: string) => void;
};

const GuestAccessContext = createContext<GuestAccessValue>({
  restrict() {},
});

export function GuestAccessProvider({ children }: { children: ReactNode }) {
  const [reason, setReason] = useState<string | null>(null);
  const value = useMemo(() => ({ restrict: setReason }), []);

  return (
    <GuestAccessContext.Provider value={value}>
      {children}
      <Dialog open={Boolean(reason)} title="Early access required" onClose={() => setReason(null)}>
        <p className="text-sm leading-6 text-secondary">
          {reason ?? "This action needs a full Reconvvia account."} The guest workspace uses labelled sample records so you can explore reconciliation without creating an account.
        </p>
        <p className="mt-3 text-sm leading-6 text-secondary">
          Join the waitlist to request access for your own invoices, payments and team.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Link
            href="/#waitlist"
            className="inline-flex min-h-11 items-center rounded-xl bg-primary px-4 text-sm font-semibold text-on-primary hover:bg-primary-hover"
            onClick={() => setReason(null)}
          >
            Join the waitlist
          </Link>
          <button type="button" className="min-h-11 rounded-xl border border-line px-4 text-sm font-semibold" onClick={() => setReason(null)}>
            Continue exploring
          </button>
        </div>
      </Dialog>
    </GuestAccessContext.Provider>
  );
}

export function useGuestAccess(): GuestAccessValue {
  return useContext(GuestAccessContext);
}
