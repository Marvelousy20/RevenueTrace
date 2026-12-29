import type { ReactNode } from "react";
import Link from "next/link";
import { legalConfig } from "@/lib/brand";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(
  "Terms of Service",
  "Terms for using the Reconvvia AI-powered revenue reconciliation and recovery platform.",
  "/terms",
);

const contact = legalConfig.contactEmail;

export default function TermsPage() {
  return (
    <article className="mx-auto w-full max-w-[42rem] px-5 py-14 md:px-8 md:py-20">
      <p className="text-sm font-semibold text-primary">Terms</p>
      <h1 className="mt-3 font-display text-[clamp(2.25rem,4vw,3.5rem)] font-medium tracking-[-0.04em]">Terms of Service</h1>
      <p className="mt-4 text-base leading-7 text-secondary">
        These terms describe use of the Reconvvia website, guided demo and guest workspace.
        {legalConfig.operatorName ? ` They are issued by ${legalConfig.operatorName}.` : ""}
      </p>

      <Section title="Authorised platform usage">
        <p>
          You may use Reconvvia if you are acting for a business, or are otherwise authorised to handle the records you enter. You must have the right to use those records. Reconvvia is an AI-powered revenue reconciliation and recovery platform. It is not a bank, a payment processor, a general accounting system or a debt collection agency.
        </p>
      </Section>
      <Section title="User responsibilities">
        <p>
          You are responsible for the records you enter, for who can access the device you use, and for any message you send to a customer. Check every figure against your own books before you rely on it.
        </p>
      </Section>
      <Section title="Financial record accuracy">
        <p>
          Output from the platform is assistance. It is not a determination that a customer owes a sum. Confirmed outstanding means a person classified the remaining balance that way. Unallocated receipts, documented adjustments, disputed amounts and unresolved discrepancies are not recoverable debt.
        </p>
      </Section>
      <Section title="AI-generated recommendations and human verification">
        <p>
          Where Reconvvia recommends that records belong together, or suggests a recovery priority, the recommendation must be checked. Amount, currency and remaining balance still have to be verified, and a person has to approve an allocation, an adjustment or a recovery step.
        </p>
      </Section>
      <Section title="Acceptable use">
        <p>
          Do not use the workspace to access systems you are not allowed to use, or to prepare a collection message that misstates a balance, a due date or the identity of the payer. Do not submit bank credentials, card numbers or transaction files through the contact form.
        </p>
      </Section>
      <Section title="Intellectual property">
        <p>
          The Reconvvia name, site design and software belong to the operator of the service. You keep the rights in the business records you enter. You may export a summary of the current workspace for your own use.
        </p>
      </Section>
      <Section title="Applicable commercial terms">
        <p>
          Plan prices are published on the{" "}
          <Link href="/pricing" className="font-semibold text-primary">
            pricing page
          </Link>
          . Essentials is $49 per month, Growth is $149 per month, and Enterprise is custom priced. Annual billing saves 20%. A subscription starts after an onboarding enquiry and agreement of the commercial terms. This website does not take card payments.
        </p>
      </Section>
      <Section title="Limitations of liability">
        <p>
          Reconvvia does not guarantee that a balance will be recovered, that every discrepancy will be explained, or that a recommendation is correct. To the extent the law allows, the operator is not responsible for a collection decision, a customer dispute, or a loss that follows from relying on an unverified balance.
        </p>
      </Section>
      {legalConfig.governingLaw ? (
        <Section title="Governing law">
          <p>These terms are governed by {legalConfig.governingLaw}.</p>
        </Section>
      ) : null}
      <Section title="Contact information">
        <p>
          Questions about these terms can be sent from the{" "}
          <Link href="/contact?topic=general" className="font-semibold text-primary">
            contact page
          </Link>{" "}
          or by email to{" "}
          <a className="font-semibold text-primary" href={`mailto:${contact}`}>
            {contact}
          </a>
          .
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
