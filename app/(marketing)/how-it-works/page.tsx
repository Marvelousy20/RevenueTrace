import type { Metadata } from "next";
import Link from "next/link";
import { GapCalculator } from "@/components/marketing/gap-calculator";
import { WorkflowExplorer } from "@/components/marketing/workflow-explorer";

export const metadata: Metadata = {
  title: "How it works",
  description: "Bring records together, match payments, investigate differences, recover verified balances and monitor the position.",
};

const container = "mx-auto w-full max-w-[1240px] px-5 md:px-8 lg:px-12";

export default function HowItWorksPage() {
  return (
    <>
      <header className="border-b border-line">
        <div className={`${container} py-10 md:py-14`}>
          <p className="text-sm font-semibold text-primary">How it works</p>
          <h1 className="mt-2 max-w-3xl font-display text-4xl font-semibold tracking-[-0.02em] md:text-5xl">
            From scattered records to a verified balance
          </h1>
          <p className="mt-4 max-w-2xl text-lg leading-8 text-secondary">
            Select a stage to see the work. Records come in, matches are tested, differences are named, and only a verified balance moves toward recovery.
          </p>
        </div>
      </header>
      <section className={`${container} py-12 md:py-16`} aria-labelledby="workflow-heading">
        <h2 id="workflow-heading" className="sr-only">
          Reconciliation stages
        </h2>
        <WorkflowExplorer />
      </section>

      <section className="border-t border-line bg-surface py-12 md:py-16" aria-labelledby="movement-heading">
        <div className={container}>
          <div className="mb-6 grid gap-4 lg:grid-cols-2">
            <div>
              <h2 id="movement-heading" className="font-display text-3xl font-semibold tracking-[-0.02em] md:text-4xl">
                Applying old cash is not collecting new cash
              </h2>
              <p className="mt-3 text-base leading-7 text-secondary">
                Recognised collections rise when a receipt is allocated. Verified new recovery rises only when that receipt was entered as money collected after the balance was confirmed.
              </p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-[14px] border border-line bg-canvas p-4">
                <p className="text-sm font-semibold">Prior receipt</p>
                <p className="mt-2 text-sm leading-6 text-secondary">Already received. Allocating it explains cash you hold. It does not create a recovery result.</p>
              </div>
              <div className="rounded-[14px] border border-teal/30 bg-teal-soft p-4">
                <p className="text-sm font-semibold text-teal">New cash</p>
                <p className="mt-2 text-sm leading-6 text-ink">Collected against a confirmed balance. Collections and verified new recovery both increase.</p>
              </div>
            </div>
          </div>
          <GapCalculator />
          <p className="mt-8 max-w-3xl text-sm leading-6 text-secondary">
            Recovery drafts can be edited and copied in the workspace. They are not emailed, and the workspace does not create a payment link.{" "}
            <Link href="/workspace" className="font-semibold text-primary">
              Open the workspace
            </Link>
            .
          </p>
        </div>
      </section>
    </>
  );
}
