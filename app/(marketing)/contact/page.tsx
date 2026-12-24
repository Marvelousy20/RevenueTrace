import type { Metadata } from "next";
import { Suspense } from "react";
import { ContactForm, ContactFormFromSearch } from "@/components/marketing/contact-form";

export const metadata: Metadata = {
  title: "Contact",
  description: "Send a general, sales, enterprise, support or privacy enquiry to Reconvvia.",
};

export default function ContactPage() {
  return (
    <Suspense fallback={<ContactForm initialTopic="" />}>
      <ContactFormFromSearch />
    </Suspense>
  );
}
