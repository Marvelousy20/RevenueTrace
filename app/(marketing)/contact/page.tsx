import type { Metadata } from "next";
import { Suspense } from "react";
import { ContactForm } from "@/components/marketing/contact-form";

export const metadata: Metadata = {
  title: "Contact",
  description: "Prepare an enquiry about reconciliation workflow, volumes, historical records or integrations. The form copies text and does not send it.",
};

export default function ContactPage() {
  return (
    <Suspense fallback={<p className="px-5 py-10 text-sm text-secondary">Loading the enquiry form.</p>}>
      <ContactForm />
    </Suspense>
  );
}
