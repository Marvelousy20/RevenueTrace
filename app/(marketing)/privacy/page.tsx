import type { ReactNode } from "react";
import Link from "next/link";
import { legalConfig } from "@/lib/brand";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(
  "Privacy Policy",
  "How Reconvvia collects, uses, stores and protects personal, business and financial information.",
  "/privacy",
);

const privacyContact = legalConfig.privacyEmail || legalConfig.contactEmail;

export default function PrivacyPage() {
  return (
    <article className="mx-auto w-full max-w-[48rem] px-5 py-14 md:px-8 md:py-20">
      <h1 className="font-display text-[clamp(2.25rem,4vw,3.5rem)] font-medium tracking-[-0.04em]">Privacy Policy</h1>
      <p className="mt-4 text-base leading-7 text-secondary">
        This Privacy Policy explains how Reconvvia, an AI-powered revenue reconciliation and recovery platform, handles information when you use the website, join the waitlist, contact us, try the guided demo or explore the guest workspace.
      </p>

      <Section title="Information collection">
        <p>
          We collect information you choose to provide, including your name, business email, company details and the content of a waitlist request or enquiry. The guest workspace and guided demo load labelled sample records for a fictional business. They do not ask you to create an account or enter a live customer ledger.
        </p>
      </Section>

      <Section title="Financial and business records">
        <p>
          The guest workspace and guided demo use labelled sample invoices, bank transactions and payment settlements. Importing real financial files, connecting external systems and storing a permanent customer ledger need a full account. Those actions are not available in the public guest environment.
        </p>
      </Section>

      <Section title="Data usage and AI processing">
        <p>
          We use information to provide the website and workspace, respond to enquiries, support reconciliation and recovery workflows, maintain the integrity of the service and meet applicable legal obligations. When AI credentials are configured, analysis requests send the records and calculated metrics needed for that request to the configured model provider. If those credentials are not configured, the site uses a labelled rule-based fallback. Monetary values stay calculated from the records. Recommendations are subject to financial verification and human approval. We do not sell personal or business information.
        </p>
      </Section>

      <Section title="Data storage and retention">
        <p>
          Guest workspace and demo activity is stored in this browser session. You can restore the sample records by resetting the guest session or clearing the browser data. Waitlist requests and contact enquiries are retained as reasonably necessary to respond to the request and meet applicable legal obligations. Theme preference is stored on this device.
        </p>
      </Section>

      <Section title="Third-party services">
        <p>
          Information may be processed by service providers that support website hosting, email delivery and related operations. Contact enquiries are sent to the published Reconvvia mailbox. Workspace financial records are not shared with advertising networks. Information may also be disclosed where required by applicable law.
        </p>
      </Section>

      <Section title="Data security">
        <p>
          Business and financial information is sensitive. Protect the device you use, restrict unauthorised access and take care when handling confidential records. No method of electronic storage or transmission is completely secure.
        </p>
      </Section>

      <Section title="Privacy rights">
        <p>
          Depending on your jurisdiction, you may have the right to access, correct or request deletion of your personal information, restrict certain processing, or exercise other rights available under applicable privacy laws. We may update this Privacy Policy to reflect changes in our practices, services or legal obligations.
        </p>
      </Section>

      <Section title="Contact information">
        <p>
          Questions about this Privacy Policy or a privacy request can be sent through the{" "}
          <Link href="/contact?topic=privacy" className="font-semibold text-primary">
            contact page
          </Link>{" "}
          or by email to{" "}
          <a href={`mailto:${privacyContact}`} className="font-semibold text-primary">
            {privacyContact}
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
      <h2 className="font-display text-xl font-semibold">{title}</h2>
      <div className="mt-3 space-y-3 text-base leading-7 text-secondary">{children}</div>
    </section>
  );
}
