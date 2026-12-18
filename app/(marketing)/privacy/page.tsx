import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import { legalConfig } from "@/lib/brand";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How RevenueTrace handles contact enquiries, workspace records, browser storage and privacy requests.",
};

const privacyContact = legalConfig.privacyEmail || legalConfig.contactEmail;

export default function PrivacyPage() {
  return (
    <article className="mx-auto w-full max-w-[42rem] px-5 py-10 md:px-8 md:py-14">
      <p className="text-sm font-semibold text-primary">Privacy</p>
      <h1 className="mt-2 font-display text-4xl font-semibold tracking-[-0.02em]">Privacy Policy</h1>
      <p className="mt-4 text-base leading-7 text-secondary">
        18 December 2026. This policy describes how RevenueTrace handles information on this website. It applies wherever you use the site. It is not limited to one country.
      </p>
      <p className="mt-3 text-base leading-7 text-secondary">
        {legalConfig.operatorName
          ? `The website is operated by ${legalConfig.operatorName}.`
          : "The legal operator of this website has not been published on this page. That name will be added before a hosted service stores records on our behalf."}
      </p>
      <nav aria-label="On this page" className="mt-6 flex flex-wrap gap-x-4 gap-y-1 text-sm leading-7">
        <a className="text-primary" href="#collected">Information collected</a>
        <a className="text-primary" href="#records">Business records</a>
        <a className="text-primary" href="#use">How information is used</a>
        <a className="text-primary" href="#storage">Browser storage</a>
        <a className="text-primary" href="#cookies">Cookies</a>
        <a className="text-primary" href="#providers">Hosting and providers</a>
        <a className="text-primary" href="#sharing">Sharing</a>
        <a className="text-primary" href="#international">International processing</a>
        <a className="text-primary" href="#retention">Retention and deletion</a>
        <a className="text-primary" href="#rights">Your rights</a>
        <a className="text-primary" href="#security">Security</a>
        <a className="text-primary" href="#enquiries">Privacy enquiries</a>
        <a className="text-primary" href="#changes">Changes</a>
      </nav>

      <Section id="collected" title="Information collected">
        <p>
          The contact form asks for your full name, business email, company name, enquiry category, subject and message. Those details stay in the page while you complete the form.
        </p>
        <p>
          The workspace asks for a business name, country or territory, reporting currency, optional branch names, and the invoice, payment, adjustment and evidence rows you choose to add. You may also select statement files. The site keeps the file name, size, type and last-modified time. It does not read the contents of those files.
        </p>
        <p>We do not ask you to create an account, and we do not ask for bank passwords or card numbers.</p>
      </Section>

      <Section id="records" title="Business and financial records">
        <p>
          Workspace records can include customer or payer names, invoice and payment references, amounts, currencies, dates, branches, classifications, notes and recovery drafts. Enter only records you are authorised to use. Do not enter records you consider confidential on a shared computer.
        </p>
      </Section>

      <Section id="use" title="How information is used">
        <p>
          Contact details are used to respond to the enquiry you send. Workspace records are used to calculate the reconciliation position, allocations, exceptions and drafts you request in that browser.
        </p>
        <p>
          We do not use this website to sell personal information, and we do not send workspace records to an advertising network or a reconciliation model.
        </p>
      </Section>

      <Section id="storage" title="Browser-based data storage">
        <p>
          Records you add in the workspace are kept in this browser for the current tab, so a refresh does not clear work in progress. They are not uploaded to a RevenueTrace server from this website. Closing the tab, or choosing Reset workspace data in Settings, removes them.
        </p>
        <p>
          The contact form does not keep a copy of your enquiry in that browser store. If a delivery address or form service is configured, the enquiry is sent to that channel when you submit it. If no channel is configured, the form tells you the enquiry was not sent.
        </p>
      </Section>

      <Section id="cookies" title="Cookies and similar technologies">
        <p>
          This website does not set its own cookies, and it does not use local storage or a browser database for workspace records. A hosting provider may use technical cookies or logs to deliver the site. Those practices depend on the host and are not described here because a production host has not been confirmed for this notice.
        </p>
      </Section>

      <Section id="providers" title="Hosting and third-party service providers">
        <p>
          Pages are served by the website application. Typefaces are included with the site, so viewing a page does not request those fonts from a separate font service. No analytics script, advertising tag or payment script is included.
        </p>
        <p>
          If a form service is later configured to receive enquiries, that provider processes the contact details you submit. Workspace records are not sent to a bank, payment gateway, accounting platform or email service from this website.
        </p>
      </Section>

      <Section id="sharing" title="Data sharing">
        <p>
          We do not sell workspace records. Contact details are shared only with the channel used to receive the enquiry, and only when that channel is configured and you submit the form. We may disclose information if the law requires it, once an operator is named and that obligation applies.
        </p>
      </Section>

      <Section id="international" title="International data processing">
        <p>
          RevenueTrace is intended for businesses in more than one country. While records stay in your browser, they remain on the device you are using. If a future service processes enquiries or records in another country, this policy will be updated before that processing begins.
        </p>
      </Section>

      <Section id="retention" title="Data retention and deletion">
        <p>
          Workspace records last until you close the tab, reset the workspace, or clear site data in the browser. There is no server copy of those records from this website, so there is no separate retention period for them.
        </p>
        <p>
          How long a delivered enquiry is kept depends on the contact channel, once that channel is published. You can ask for a delivered enquiry to be deleted using the privacy path below.
        </p>
      </Section>

      <Section id="rights" title="Your privacy rights">
        <p>
          Depending on where you live, you may have rights to access, correct, delete or restrict personal information, or to object to certain uses. Because workspace records stay in your browser, you can remove them yourself with the reset control or by closing the tab.
        </p>
        <p>
          For a contact enquiry that has been delivered, send a request through the privacy path below. We will respond using the contact details you provide, once a verified privacy contact is in place.
        </p>
      </Section>

      <Section id="security" title="Data security">
        <p>
          Workspace records are available to anyone who can use the same browser profile on that device. This notice does not claim a security certification, an encryption standard, or a compliance attestation. Those claims will be made only if they are verified.
        </p>
      </Section>

      <Section id="enquiries" title="Privacy enquiries">
        <p>
          Use the <Link href="/contact?topic=privacy" className="font-semibold text-primary">contact page</Link> and choose Privacy.
          {privacyContact ? (
            <>
              {" "}
              You can also write to{" "}
              <a className="font-semibold text-primary" href={`mailto:${privacyContact}`}>
                {privacyContact}
              </a>
              .
            </>
          ) : (
            " A verified privacy email has not been published yet. The contact form will say so if a message cannot be delivered."
          )}
        </p>
      </Section>

      <Section id="changes" title="Changes to this policy">
        <p>
          This policy will be updated if the website starts storing records on a server, connecting an account, or using a new provider. The date at the top of the page shows when it last changed.
        </p>
      </Section>
    </article>
  );
}

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={id} className="mt-8 scroll-mt-20">
      <h2 className="font-display text-2xl font-semibold">{title}</h2>
      <div className="mt-3 space-y-3 text-base leading-7 text-secondary">{children}</div>
    </section>
  );
}
