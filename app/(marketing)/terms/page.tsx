import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Terms of service",
  description: "Terms for using the RevenueTrace frontend as an informational reconciliation workspace.",
};

export default function TermsPage() {
  return (
    <article className="mx-auto w-full max-w-[42rem] px-5 py-10 md:px-8 md:py-14">
      <p className="text-sm font-semibold text-primary">Terms</p>
      <h1 className="mt-2 font-display text-4xl font-semibold tracking-[-0.02em]">Terms of use</h1>
      <p className="mt-4 text-base leading-7 text-secondary">
        17 December 2026. These terms describe this frontend. They have not been reviewed by counsel. They do not name a legal entity, a governing law, or a refund policy. Those decisions are required before a paid or public release.
      </p>

      <Section title="Purpose">
        <p>
          RevenueTrace provides information and a local workspace that help a business reconcile payments and prepare recovery of a verified balance. It is not a general ledger, a bank, a payment processor, a law firm or a debt collector. Output from the workspace is assistance. It is not a determination that a customer owes a sum.
        </p>
      </Section>
      <Section title="Your authority">
        <p>
          You may enter only records you are authorised to access. You are responsible for the accuracy of what you type and for checking every balance against your own books before you rely on it or contact a customer.
        </p>
      </Section>
      <Section title="No guaranteed recovery">
        <p>
          Nothing on this site promises that a balance will be collected. Confirmed outstanding means a person using the workspace classified it that way. Unallocated receipts, adjustments, disputes and unresolved differences are not presented as recoverable debt.
        </p>
      </Section>
      <Section title="Acceptable use">
        <p>
          Do not use the workspace to access systems you are not allowed to use, or to prepare a collection message that misstates a balance, a due date or the identity of the payer. Do not upload or paste bank credentials. The contact form is not a channel for transaction files.
        </p>
      </Section>
      <Section title="Payments and third parties">
        <p>
          This frontend does not take payment, generate a payment link, or move funds. If you later collect through a bank or a payment provider, that collection is between you, your customer and that provider.
        </p>
      </Section>
      <Section title="Current scope">
        <p>
          Matching, classification, drafts and CSV export run in the browser. There is no account, no connected bank, and no model call. Session data can be removed with Reset workspace data. Read the <Link href="/privacy" className="font-semibold text-primary">privacy notice</Link> for what is stored.
        </p>
      </Section>
      <Section title="Future paid use">
        <p>
          Subscription, historical review, integrations and any performance fee will be set out in a separate agreement before purchase. These page terms do not create a paid contract. A performance fee, if one is later agreed, is limited to verified new cash and does not apply to the allocation of receipts already received.
        </p>
      </Section>
      <Section title="Changes">
        <p>
          The pages can change as the product is completed. Continued use of a later version is use of the terms published with that version. If you do not agree with these terms, do not enter records into the workspace.
        </p>
      </Section>
    </article>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-8">
      <h2 className="font-display text-2xl font-semibold">{title}</h2>
      <div className="mt-3 text-base leading-7 text-secondary">{children}</div>
    </section>
  );
}
