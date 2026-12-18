"use client";

import { useState, type FormEvent } from "react";
import { useSearchParams } from "next/navigation";
import { Field, TextArea } from "@/components/ui/field";
import { Select } from "@/components/ui/select";
import { legalConfig } from "@/lib/brand";
import { enquiryTopics, type EnquiryTopicId } from "@/lib/content/site";
import { sensitiveEnquiryText } from "@/lib/domain/validation";

const topicIds = new Set<string>(enquiryTopics.map((topic) => topic.id));

export function ContactFormFromSearch() {
  const params = useSearchParams();
  const topic = params.get("topic") ?? "";
  return <ContactForm initialTopic={topicIds.has(topic) ? topic : ""} />;
}

export function ContactForm({ initialTopic }: { initialTopic: string }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [topic, setTopic] = useState(topicIds.has(initialTopic) ? initialTopic : "");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState("");
  const [sending, setSending] = useState(false);

  const deliveryReady = Boolean(legalConfig.contactEndpoint || legalConfig.contactEmail);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors = validate(name, email, company, topic, subject, message);
    setErrors(nextErrors);
    setStatus("");
    if (Object.keys(nextErrors).length > 0) return;

    const payload = compose(name, email, company, topic, subject, message);

    if (legalConfig.contactEndpoint) {
      setSending(true);
      try {
        const response = await fetch(legalConfig.contactEndpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify(payload),
        });
        if (!response.ok) {
          setStatus("The enquiry was not sent. Please try again, or use another contact path if one is published.");
          return;
        }
        setStatus("Your enquiry was sent.");
        setName("");
        setEmail("");
        setCompany("");
        setSubject("");
        setMessage("");
      } catch {
        setStatus("The enquiry was not sent. Check your connection and try again.");
      } finally {
        setSending(false);
      }
      return;
    }

    if (legalConfig.contactEmail) {
      const mail = new URL(`mailto:${legalConfig.contactEmail}`);
      mail.searchParams.set("subject", payload.subject);
      mail.searchParams.set("body", payload.body);
      window.location.href = mail.toString();
      setStatus("Your email app should open with this enquiry. The message is sent only if you send it from that app.");
      return;
    }

    setStatus("Your enquiry was not sent. A contact address has not been published yet. The details you entered remain on this page.");
  }

  return (
    <div className="mx-auto grid w-full max-w-[1240px] gap-10 px-5 py-10 md:px-8 md:py-14 lg:grid-cols-12 lg:px-12">
      <div className="lg:col-span-5">
        <p className="text-sm font-semibold text-primary">Contact</p>
        <h1 className="mt-2 font-display text-4xl font-semibold tracking-[-0.02em] md:text-5xl">Talk with RevenueTrace</h1>
        <p className="mt-4 text-lg leading-8 text-secondary">
          Ask about the product, a plan, an enterprise integration, technical support or privacy. We use the details only to respond to the enquiry.
        </p>
        <ul className="mt-6 space-y-3 text-sm leading-6 text-secondary">
          {enquiryTopics.map((item) => (
            <li key={item.id}>
              <span className="font-semibold text-ink">{item.label}.</span> {topicHint(item.id)}
            </li>
          ))}
        </ul>
        {legalConfig.contactEmail ? (
          <p className="mt-6 text-sm leading-6 text-secondary">
            You can also write to{" "}
            <a className="font-semibold text-primary" href={`mailto:${legalConfig.contactEmail}`}>
              {legalConfig.contactEmail}
            </a>
            .
          </p>
        ) : (
          <p className="mt-6 text-sm leading-6 text-secondary">
            A public contact address will appear here once it is published. Until then, the form will tell you if a message cannot be delivered.
          </p>
        )}
        <p className="mt-4 text-sm leading-6 text-secondary">Do not include bank credentials, card numbers, account numbers or transaction files.</p>
      </div>
      <form onSubmit={onSubmit} noValidate className="rounded-[14px] border border-line bg-surface p-5 lg:col-span-7">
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
        </div>
        {Object.keys(errors).length > 0 ? (
          <p role="alert" className="mt-4 text-sm text-danger">
            Correct the highlighted fields before submitting.
          </p>
        ) : null}
        <button
          type="submit"
          disabled={sending}
          className="mt-5 inline-flex min-h-11 items-center rounded-xl bg-primary px-4 text-sm font-semibold text-white hover:bg-primary-hover disabled:opacity-60"
        >
          {sending ? "Sending…" : "Submit enquiry"}
        </button>
        <p role="status" className="mt-3 text-sm text-ink" aria-live="polite">
          {status}
        </p>
        {!deliveryReady ? (
          <p className="mt-2 text-xs leading-5 text-secondary">Submitting checks the form. It does not report a successful send unless a delivery service is configured.</p>
        ) : null}
      </form>
    </div>
  );
}

function topicHint(id: EnquiryTopicId) {
  if (id === "sales") return "Plans, early access and historical reconciliation.";
  if (id === "enterprise") return "Several entities, custom allowances and agreed integrations.";
  if (id === "support") return "Help using the workspace or a page on this site.";
  if (id === "privacy") return "Questions about how information is handled.";
  return "Anything else about RevenueTrace.";
}

function validate(name: string, email: string, company: string, topic: string, subject: string, message: string) {
  const errors: Record<string, string> = {};
  if (name.trim().length < 2 || name.trim().length > 120) errors.name = "Enter a full name between 2 and 120 characters.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) || email.trim().length > 200) errors.email = "Enter a valid business email address.";
  if (company.trim().length < 2 || company.trim().length > 160) errors.company = "Enter a company name between 2 and 160 characters.";
  if (!topicIds.has(topic)) errors.topic = "Select an enquiry category.";
  if (subject.trim().length < 3 || subject.trim().length > 160) errors.subject = "Enter a subject between 3 and 160 characters.";
  if (message.trim().length < 20 || message.trim().length > 4000) errors.message = "Enter a message between 20 and 4000 characters.";
  const sensitive = sensitiveEnquiryText(`${name}\n${email}\n${company}\n${subject}\n${message}`);
  if (sensitive) errors.message = sensitive;
  return errors;
}

function compose(name: string, email: string, company: string, topic: string, subject: string, message: string) {
  const category = enquiryTopics.find((item) => item.id === (topic as EnquiryTopicId))?.label ?? "";
  return {
    name: name.trim(),
    email: email.trim(),
    company: company.trim(),
    category,
    subject: subject.trim(),
    message: message.trim(),
    body: [
      `Name: ${name.trim()}`,
      `Business email: ${email.trim()}`,
      `Company: ${company.trim()}`,
      `Category: ${category}`,
      `Subject: ${subject.trim()}`,
      "",
      message.trim(),
    ].join("\n"),
  };
}
