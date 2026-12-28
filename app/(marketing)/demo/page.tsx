import { GuidedDemo } from "@/components/demo/guided-demo";
import { WorkspaceApp } from "@/components/workspace/workspace-app";
import { SAMPLE_LABEL } from "@/lib/demo/sample";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(
  "Guided demo",
  "Walk through Reconvvia with Northline Trading, a fictional business with labelled sample invoices, bank transactions and payment settlements.",
  "/demo",
);

export default function DemoPage() {
  return (
    <div className="mx-auto w-full max-w-[1240px] px-5 py-10 md:px-8 md:py-14 lg:px-12">
      <p className="text-sm font-semibold text-primary">Guided demo</p>
      <h1 className="mt-2 max-w-3xl font-display text-4xl font-semibold tracking-[-0.02em] md:text-5xl">
        See how a finance team accounts for every payment
      </h1>
      <p className="mt-4 max-w-3xl text-lg leading-8 text-secondary">
        Northline Trading sells to several customers and collects through bank transfers and card settlements. Some invoices are unpaid, some payments cover only part of a balance, and one receipt looks like a duplicate. This walkthrough uses the same guest workspace, reconciliation engine and analysis route as the product.
      </p>
      <p className="mt-3 text-sm font-semibold text-ink">{SAMPLE_LABEL}</p>
      <div className="mt-8 overflow-hidden rounded-[16px] border border-line">
        <WorkspaceApp embedded>
          <GuidedDemo />
        </WorkspaceApp>
      </div>
      <noscript>
        <p className="mt-6 text-sm leading-6 text-secondary">
          The interactive walkthrough needs JavaScript. You can still open the guest workspace after enabling it, or join the waitlist from the homepage.
        </p>
      </noscript>
    </div>
  );
}
