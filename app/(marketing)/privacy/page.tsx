import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import { legalConfig } from "@/lib/brand";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "Learn how RevenueTrace collects, uses and protects your information.",
};

const privacyContact = legalConfig.privacyEmail || legalConfig.contactEmail;

export default function PrivacyPage() {
  return (
    <article className="mx-auto w-full max-w-[48rem] px-5 py-10 md:px-8 md:py-14">
      <h1 className="font-display text-4xl font-semibold tracking-[-0.02em]">
        Privacy Policy
      </h1>

      <p className="mt-4 text-base leading-7 text-secondary">
        RevenueTrace respects your privacy and is committed to responsible
        handling of your personal and business information. This Privacy Policy
        explains how we collect, use and handle information when you interact
        with our website and platform.
      </p>

      <Section title="1. Information We Collect">
        <p>
          We may collect information you provide when using RevenueTrace,
          including your name, email address, company details, business records,
          invoice information, payment references and other information relevant
          to your use of the platform.
        </p>
        <p>
          You are responsible for ensuring that you have the necessary
          authorisation to provide business and financial information.
        </p>
      </Section>

      <Section title="2. How We Use Your Information">
        <p>We use information for purposes including:</p>

        <ul className="list-disc space-y-2 pl-5">
          <li>Providing and improving the platform experience.</li>
          <li>Supporting payment reconciliation and financial analysis.</li>
          <li>Responding to enquiries and providing customer support.</li>
          <li>Maintaining the integrity of the platform.</li>
          <li>Meeting applicable legal obligations.</li>
        </ul>

        <p>We do not sell your personal or business information.</p>
      </Section>

      <Section title="3. Data Storage and Retention">
        <p>
          Workspace information entered on the website is stored temporarily
          within your browser session. You can remove this information by
          resetting your workspace or clearing your browser data.
        </p>
        <p>
          Information shared through contact enquiries may be retained as
          reasonably necessary to respond to your request and meet applicable
          legal obligations.
        </p>
      </Section>

      <Section title="4. Data Sharing and Third-Party Services">
        <p>
          Information may be processed by service providers that support website
          hosting, communications and related operations. Information may also
          be disclosed where required by applicable law.
        </p>
        <p>
          RevenueTrace does not share your workspace financial records with
          advertising networks.
        </p>
      </Section>

      <Section title="5. Data Security">
        <p>
          We recognise the sensitive nature of business and financial
          information. We encourage users to protect their devices, restrict
          unauthorised access and exercise appropriate care when handling
          confidential records.
        </p>
        <p>
          No method of electronic storage or transmission is completely secure.
        </p>
      </Section>

      <Section title="6. Your Privacy Rights">
        <p>
          Depending on your jurisdiction, you may have the right to access,
          correct or request deletion of your personal information, restrict
          certain processing activities or exercise other rights available under
          applicable privacy laws.
        </p>
        <p>
          We may update this Privacy Policy to reflect changes in our practices,
          services or legal obligations.
        </p>
      </Section>

      <Section title="7. Contact Us">
        <p>
          If you have questions about this Privacy Policy or wish to exercise
          your privacy rights, please contact us through our{" "}
          <Link
            href="/contact?topic=privacy"
            className="font-semibold text-primary"
          >
            Contact Us
          </Link>{" "}
          page.
        </p>

        {privacyContact && (
          <p>
            Email:{" "}
            <a
              href={`mailto:${privacyContact}`}
              className="font-semibold text-primary"
            >
              {privacyContact}
            </a>
          </p>
        )}
      </Section>
    </article>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-8">
      <h2 className="font-display text-xl font-semibold">{title}</h2>

      <div className="mt-3 space-y-3 text-base leading-7 text-secondary">
        {children}
      </div>
    </section>
  );
}
