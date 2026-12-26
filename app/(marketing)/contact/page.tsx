import { Suspense } from "react";
import { ContactForm, ContactFormFromSearch } from "@/components/marketing/contact-form";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(
  "Contact",
  "Send a general, sales, enterprise, support or privacy enquiry to Reconvvia at sayhello@reconvvia.com.",
  "/contact",
);

export default function ContactPage() {
  return (
    <Suspense fallback={<ContactForm initialTopic="" />}>
      <ContactFormFromSearch />
    </Suspense>
  );
}
