import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import { legalConfig } from "@/lib/brand";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: "Terms for using RevenueTrace as a revenue reconciliation and recovery assistance platform.",
};

const contact = legalConfig.contactEmail;

export default function TermsPage() {
  return (
    <article className="mx-auto w-full max-w-[42rem] px-5 py-10 md:px-8 md:py-14">
      <p className="text-sm font-semibold text-primary">Terms</p>
      <h1 className="mt-2 font-display text-4xl font-semibold tracking-[-0.02em]">Terms of Service</h1>
      <p className="mt-4 text-base leading-7 text-secondary">
        18 December 2026. These terms describe use of the RevenueTrace website and workspace. Paid subscriptions are not offered on this website yet.
      </p>
      <p className="mt-3 text-base leading-7 text-secondary">
        {legalConfig.operatorName
          ? `These terms are issued by ${legalConfig.operatorName}.`
          : "The legal operator of RevenueTrace has not been published. A registered company name will be added before paid subscriptions are offered."}
      </p>

      <Section title="Eligibility and authorised business use">
        <p>
          You may use RevenueTrace if you are acting for a business, or are otherwise authorised to handle the records you enter. You must have the right to use those records. You may not use the site for personal consumer banking.
        </p>
      </Section>
      <Section title="Scope of the platform">
        <p>
          RevenueTrace is a revenue reconciliation and recovery assistance platform. It helps a business bring invoices, bank transactions and payment records together, investigate discrepancies and prepare follow-up for a verified balance.
        </p>
        <p>
          RevenueTrace is not a bank, a payment processor, a general accounting system or a debt collection agency. It does not hold customer funds, post a general ledger, or collect a debt on your behalf.
        </p>
      </Section>
      <Section title="User responsibilities">
        <p>
          You are responsible for the records you enter, for who can access the device you use, and for any message you send to a customer. Check every figure against your own books before you rely on it.
        </p>
      </Section>
      <Section title="Financial record accuracy">
        <p>
          Output from the workspace is assistance. It is not a determination that a customer owes a sum. Confirmed outstanding means a person using the workspace classified the remaining balance that way. Unallocated receipts, adjustments, disputes and unresolved differences are not presented as recoverable debt.
        </p>
      </Section>
      <Section title="AI-generated recommendations and human verification">
        <p>
          Where the product suggests that records belong together, the suggestion is a recommendation. Amount, currency and remaining balance still have to be checked, and a person has to approve an allocation, an adjustment or a recovery step. A recommendation does not become a confirmed balance on its own.
        </p>
      </Section>
      <Section title="Acceptable use">
        <p>
          Do not use the workspace to access systems you are not allowed to use, or to prepare a collection message that misstates a balance, a due date or the identity of the payer. Do not submit bank credentials, card numbers or transaction files through the contact form.
        </p>
      </Section>
      <Section title="Subscriptions and billing">
        <p>
          Proposed plan prices are published on the <Link href="/pricing" className="font-semibold text-primary">pricing page</Link>. This website does not take payment, start a subscription or meter usage. A charge will be made only after billing is offered and the paid terms have been agreed.
        </p>
      </Section>
      <Section title="Cancellation and refunds">
        <p>
          Cancellation and refund terms are not published because paid subscriptions are not offered yet. Those terms will be stated before any charge is taken.
        </p>
      </Section>
      <Section title="Intellectual property">
        <p>
          The RevenueTrace name, site design and software belong to the operator of the service, once that operator is named. You keep the rights in the business records you enter. You may export a summary of the current workspace for your own use.
        </p>
      </Section>
      <Section title="Third-party integrations">
        <p>
          This website does not connect to a named bank, accounting platform or payment provider. Any later integration will be connected only with authorisation, and the provider’s own terms will apply to that connection.
        </p>
      </Section>
      <Section title="Confidentiality">
        <p>
          Workspace records stay in the browser you use. Do not enter confidential records on a shared device. Read the <Link href="/privacy" className="font-semibold text-primary">Privacy Policy</Link> for how information is handled.
        </p>
      </Section>
      <Section title="Limitations of liability">
        <p>
          RevenueTrace does not guarantee that a balance will be recovered, that every discrepancy will be explained, or that a suggested match is correct. To the extent the law allows, the operator is not responsible for a collection decision, a customer dispute, or a loss that follows from relying on an unverified balance. A fuller liability clause will be published with the operator’s legal terms before paid use.
        </p>
      </Section>
      <Section title="Account termination">
        <p>
          There are no customer accounts on this website. You can stop using the workspace at any time and clear the records from the browser. If accounts are offered later, access may be suspended where these terms are broken.
        </p>
      </Section>
      <Section title="Governing law">
        <p>
          {legalConfig.governingLaw
            ? `These terms are governed by ${legalConfig.governingLaw}.`
            : "The governing law has not been selected. It will be stated before paid subscriptions are offered."}
        </p>
      </Section>
      <Section title="Changes to these terms">
        <p>
          These terms may change as the service develops. The date at the top of the page shows when they last changed. If you do not agree, do not enter records into the workspace.
        </p>
      </Section>
      <Section title="Contact">
        <p>
          Questions about these terms can be sent from the <Link href="/contact?topic=general" className="font-semibold text-primary">contact page</Link>.
          {contact ? (
            <>
              {" "}
              You can also write to{" "}
              <a className="font-semibold text-primary" href={`mailto:${contact}`}>
                {contact}
              </a>
              .
            </>
          ) : (
            " A public contact address has not been published yet."
          )}
        </p>
      </Section>
    </article>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-8">
      <h2 className="font-display text-2xl font-semibold">{title}</h2>
      <div className="mt-3 space-y-3 text-base leading-7 text-secondary">{children}</div>
    </section>
  );
}
