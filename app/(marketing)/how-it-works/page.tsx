import type { Metadata } from "next";
import Link from "next/link";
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
            Select a stage. The panel describes the work and the boundary of this frontend. Connected refresh, extraction and sending are described as the product design, not as services running here.
          </p>
        </div>
      </header>
      <section className={`${container} py-12 md:py-16`} aria-labelledby="workflow-heading">
        <h2 id="workflow-heading" className="sr-only">
          Reconciliation stages
        </h2>
        <WorkflowExplorer />
        <p className="mt-8 max-w-3xl text-sm leading-6 text-secondary">
          Recovery drafts can be edited and copied in the workspace. They are not emailed, and the workspace does not create a payment link.{" "}
          <Link href="/workspace" className="font-semibold text-primary">
            Open the workspace
          </Link>
          .
        </p>
      </section>
    </>
  );
}
