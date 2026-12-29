"use client";

import { useState, type FormEvent } from "react";
import { useSearchParams } from "next/navigation";
import { Field, TextArea } from "@/components/ui/field";
import { Select } from "@/components/ui/select";
import { legalConfig } from "@/lib/brand";
import { composeContact, enquiryTopicIds, validateContact } from "@/lib/contact";
import { enquiryTopics, type EnquiryTopicId } from "@/lib/content/site";

export function ContactFormFromSearch() {
  const params = useSearchParams();
  const topic = params.get("topic") ?? "";
  return <ContactForm initialTopic={enquiryTopicIds.has(topic) ? topic : ""} />;
}

export function ContactForm({ initialTopic }: { initialTopic: string }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [topic, setTopic] = useState(enquiryTopicIds.has(initialTopic) ? initialTopic : "");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState("");
  const [sending, setSending] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors = validateContact({ name, email, company, topic, subject, message });
    setErrors(nextErrors);
    setStatus("");
    if (Object.keys(nextErrors).length > 0) return;

    const payload = composeContact({ name, email, company, topic, subject, message });
    setSending(true);
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ ...payload, topic, website }),
      });
      const result = (await response.json().catch(() => null)) as { ok?: boolean; error?: string; errors?: Record<string, string> } | null;
      if (!response.ok || !result?.ok) {
        if (result?.errors) setErrors(result.errors);
        setStatus(result?.error || `The enquiry was not sent. Write to ${legalConfig.contactEmail} or try again.`);
        return;
      }
      setStatus("Your enquiry was sent.");
      setName("");
      setEmail("");
      setCompany("");
      setSubject("");
      setMessage("");
    } catch {
      setStatus(`The enquiry was not sent. Check your connection, or write to ${legalConfig.contactEmail}.`);
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="mx-auto grid w-full max-w-[1240px] gap-10 px-5 py-14 md:px-8 md:py-20 lg:grid-cols-12 lg:px-10">
      <div className="lg:col-span-5">
        <p className="text-sm font-semibold text-primary">Contact</p>
        <h1 className="mt-3 font-display text-[clamp(2.25rem,4vw,3.75rem)] font-medium leading-[1.08] tracking-[-0.04em]">Talk with Reconvvia</h1>
        <p className="mt-4 text-lg leading-8 text-secondary">
          Ask about the AI-powered platform, a plan, an enterprise integration, technical support or privacy. We use the details only to respond to the enquiry.
        </p>
        <ul className="mt-6 space-y-3 text-sm leading-6 text-secondary">
          {enquiryTopics.map((item) => (
            <li key={item.id}>
              <span className="font-semibold text-ink">{item.label}.</span> {topicHint(item.id)}
            </li>
          ))}
        </ul>
        <p className="mt-6 text-sm leading-6 text-secondary">
          You can also write to{" "}
          <a className="font-semibold text-primary" href={`mailto:${legalConfig.contactEmail}`}>
            {legalConfig.contactEmail}
          </a>
          .
        </p>
        <p className="mt-4 text-sm leading-6 text-secondary">Do not include bank credentials, card numbers, account numbers or transaction files.</p>
      </div>
      <form onSubmit={onSubmit} noValidate className="rounded-[18px] border border-line bg-elevated p-5 md:p-6 lg:col-span-7">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Full name" name="name" required autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} error={errors.name} />
          <Field label="Business email" name="email" type="email" required autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} error={errors.email} />
          <Field label="Company name" name="company" required autoComplete="organization" value={company} onChange={(event) => setCompany(event.target.value)} error={errors.company} className="sm:col-span-2" />
          <Select label="Enquiry category" required value={topic} onChange={(event) => setTopic(event.target.value)} error={errors.topic}>
            <option value="">Select a category</option>
            {enquiryTopics.map((item) => (
              <option key={item.id} value={item.id}>
                {item.label}
              </option>
            ))}
          </Select>
          <Field label="Subject" name="subject" required value={subject} onChange={(event) => setSubject(event.target.value)} error={errors.subject} />
          <TextArea label="Message" name="message" required value={message} onChange={(event) => setMessage(event.target.value)} error={errors.message} className="sm:col-span-2" hint="Describe the workflow, volumes or question you want to discuss." />
          <div className="hidden" aria-hidden="true">
            <label htmlFor="company_website_hp">Company website</label>
            <input id="company_website_hp" name="company_website_hp" tabIndex={-1} autoComplete="off" value={website} onChange={(event) => setWebsite(event.target.value)} />
          </div>
        </div>
        {Object.keys(errors).length > 0 ? (
          <p role="alert" className="mt-4 text-sm text-danger">
            Correct the highlighted fields before submitting.
          </p>
        ) : null}
        <button
          type="submit"
          disabled={sending}
          className="mt-5 inline-flex min-h-12 items-center rounded-[12px] bg-primary px-5 text-sm font-semibold text-on-primary hover:bg-primary-hover disabled:opacity-60"
        >
          {sending ? "Sending…" : "Submit enquiry"}
        </button>
        <p role="status" className="mt-3 text-sm text-ink" aria-live="polite">
          {status}
        </p>
      </form>
    </div>
  );
}

function topicHint(id: EnquiryTopicId) {
  if (id === "sales") return "Plans, onboarding and historical reconciliation.";
  if (id === "enterprise") return "Several entities, custom allowances and agreed integrations.";
  if (id === "support") return "Help using the workspace or a page on this site.";
  if (id === "privacy") return "Questions about how information is handled.";
  if (id === "waitlist") return "Request full product access for your own records.";
  return "Anything else about Reconvvia.";
}
