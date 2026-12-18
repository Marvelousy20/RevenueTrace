import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Privacy",
  description: "How this RevenueTrace frontend handles form text, workspace records and file metadata.",
};

export default function PrivacyPage() {
  return (
    <article className="mx-auto w-full max-w-[42rem] px-5 py-10 md:px-8 md:py-14">
      <p className="text-sm font-semibold text-primary">Privacy</p>
      <h1 className="mt-2 font-display text-4xl font-semibold tracking-[-0.02em]">Privacy notice</h1>
      <p className="mt-4 text-base leading-7 text-secondary">
        17 December 2026. This notice describes the website as it is built. It has not been certified, and it does not name a legal operator because that operator is not yet established. A production release needs a reviewed notice and a verified contact channel.
      </p>
      <nav aria-label="On this page" className="mt-6 text-sm leading-7">
        <a className="mr-4 text-primary" href="#scope">Scope</a>
        <a className="mr-4 text-primary" href="#forms">Forms</a>
        <a className="mr-4 text-primary" href="#workspace">Workspace</a>
        <a className="mr-4 text-primary" href="#files">Files</a>
        <a className="mr-4 text-primary" href="#storage">Storage</a>
        <a className="mr-4 text-primary" href="#services">Services</a>
        <a className="text-primary" href="#enquiries">Enquiries</a>
      </nav>

      <Section id="scope" title="Scope">
        <p>
          This is a frontend for payment reconciliation and revenue recovery. Pages are rendered by the application. There is no account, no sign-in, and no transmission of workspace records to a reconciliation service.
        </p>
      </Section>
      <Section id="forms" title="Data entered into forms">
        <p>
          The contact form asks for name, business email, company, subject and message. Those values stay in the page until you leave it. Choosing Copy enquiry writes the composed text to the clipboard on your device. The form does not send the message and does not store it in session storage.
        </p>
        <p>
          The workspace asks for a business name, country or territory, reporting currency, optional branch names, and the invoice, payment, adjustment and evidence rows you choose to add. Those workspace values are described below.
        </p>
      </Section>
      <Section id="workspace" title="Workspace records">
        <p>
          Records you add are kept for the current browser session so a refresh does not clear an in-progress reconciliation. The stored item is named <span className="font-mono text-[13px]">revenuetrace.workspace.v1</span> in session storage. It can include the profile, invoices, payments, allocations, adjustments, classifications, delivery notes, recovery drafts, missing-settlement notes and file metadata.
        </p>
        <p>
          The workspace is not authenticated. Anyone with access to the browser profile can open the session storage for this site. Do not use a shared computer for records you consider confidential.
        </p>
      </Section>
      <Section id="files" title="Local file selection">
        <p>
          The records page accepts CSV, PDF and XLSX files so you can list what you intend to reconcile. The browser exposes the file name, size, type and last-modified time. This build does not read the file contents, does not parse them, and does not upload them. Closing the tab drops the session, including that metadata.
        </p>
      </Section>
      <Section id="storage" title="What is stored, and how to clear it">
        <p>
          This application writes workspace data to session storage only. It does not use local storage, IndexedDB, or an application cookie for those records. Reset workspace data, in Settings, removes the session item. You can also close the tab or clear site data in the browser.
        </p>
        <p>
          No retention period is stated because the application does not keep a server copy. No deletion workflow beyond the reset control and your browser controls is provided.
        </p>
      </Section>
      <Section id="services" title="Hosting, fonts and other services">
        <p>
          No analytics script, advertising tag or payment script is included. The contact form and the workspace do not call an application server, a model, a bank or a payment provider.
        </p>
        <p>
          Plus Jakarta Sans, Inter and IBM Plex Mono are self-hosted with the site by the Next.js font loader. Viewing a page does not request those fonts from a third-party font site.
        </p>
        <p>
          Hosting logs, if a host is later used, are not described here because no host and no log practice have been verified. Encryption, data residency and compliance certifications are not claimed.
        </p>
        <p>
          If a later release processes records on a server, connects an account, or calls a model, this notice has to be replaced first and the business has to authorise that processing.
        </p>
      </Section>
      <Section id="enquiries" title="Privacy enquiries">
        <p>
          A verified privacy contact is not configured. You can prepare a message on the <Link href="/contact?topic=privacy" className="font-semibold text-primary">contact page</Link> with the subject Privacy. Copy enquiry does not deliver it. Until a channel is published, that is the only privacy path this site provides.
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
