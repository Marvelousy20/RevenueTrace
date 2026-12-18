"use client";

import { useMemo, useState, type FormEvent } from "react";
import { useSearchParams } from "next/navigation";
import { Field, TextArea } from "@/components/ui/field";
import { Select } from "@/components/ui/select";
import { enquiryTopics, type EnquiryTopicId } from "@/lib/content/site";
import { sensitiveEnquiryText } from "@/lib/domain/validation";

const topicIds = new Set<string>(enquiryTopics.map((topic) => topic.id));

export function ContactForm() {
  const params = useSearchParams();
  const initialTopic = params.get("topic");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [topic, setTopic] = useState<string>(initialTopic && topicIds.has(initialTopic) ? initialTopic : "");
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState("");

  const preview = useMemo(() => compose(name, email, company, topic, message), [company, email, message, name, topic]);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors = validate(name, email, company, topic, message);
    setErrors(nextErrors);
    setStatus("");
    if (Object.keys(nextErrors).length > 0) return;
    try {
      await navigator.clipboard.writeText(preview);
      setStatus("Copied to the clipboard. Nothing was sent.");
    } catch {
      setStatus("Clipboard access was blocked. Select the enquiry below and copy it manually. Nothing was sent.");
    }
  }

  return (
    <div className="mx-auto grid w-full max-w-[1240px] gap-10 px-5 py-10 md:px-8 md:py-14 lg:grid-cols-12 lg:px-12">
      <div className="lg:col-span-5">
        <p className="text-sm font-semibold text-primary">Contact</p>
        <h1 className="mt-2 font-display text-4xl font-semibold tracking-[-0.02em] md:text-5xl">Prepare an enquiry</h1>
        <p className="mt-4 text-lg leading-8 text-secondary">
          Talk to us about your reconciliation workflow, transaction volumes, historical records or integration requirements.
        </p>
        <div className="mt-6 space-y-3 text-sm leading-6 text-secondary">
          <p>Copy enquiry places the text on your clipboard. It does not send email, open a ticket, or store the message.</p>
          <p>No delivery address is published because a verified contact channel is not configured. Delivery is a release requirement.</p>
          <p>Do not include bank credentials, card numbers, account numbers or transaction files.</p>
        </div>
      </div>
      <form onSubmit={onSubmit} noValidate className="rounded-[14px] border border-line bg-surface p-5 lg:col-span-7">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Name" name="name" required autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} error={errors.name} />
          <Field label="Business email" name="email" type="email" required autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} error={errors.email} />
          <Field label="Company" name="company" required autoComplete="organization" value={company} onChange={(event) => setCompany(event.target.value)} error={errors.company} className="sm:col-span-2" />
          <Select label="Subject" required value={topic} onChange={(event) => setTopic(event.target.value)} error={errors.topic} className="sm:col-span-2">
            <option value="">Select a subject</option>
            {enquiryTopics.map((item) => (
              <option key={item.id} value={item.id}>
                {item.label}
              </option>
            ))}
          </Select>
          <TextArea label="Message" name="message" required value={message} onChange={(event) => setMessage(event.target.value)} error={errors.message} className="sm:col-span-2" hint="Describe the workflow, volumes or records you want to discuss." />
        </div>
        {Object.keys(errors).length > 0 ? (
          <p role="alert" className="mt-4 text-sm text-danger">
            Correct the highlighted fields before copying.
          </p>
        ) : null}
        <button type="submit" className="mt-5 inline-flex min-h-11 items-center rounded-xl bg-primary px-4 text-sm font-semibold text-white hover:bg-primary-hover">
          Copy enquiry
        </button>
        <p role="status" className="mt-3 text-sm text-ink" aria-live="polite">
          {status}
        </p>
        <label className="mt-4 block text-sm font-medium" htmlFor="enquiry-preview">
          Enquiry text
          <textarea id="enquiry-preview" readOnly value={preview} rows={8} className="mt-1.5 w-full rounded-xl border border-line bg-canvas px-3 py-2 font-mono text-xs leading-5 text-ink" />
        </label>
      </form>
    </div>
  );
}

function validate(name: string, email: string, company: string, topic: string, message: string) {
  const errors: Record<string, string> = {};
  if (name.trim().length < 2 || name.trim().length > 120) errors.name = "Enter a name between 2 and 120 characters.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) || email.trim().length > 200) errors.email = "Enter a valid business email address.";
  if (company.trim().length < 2 || company.trim().length > 160) errors.company = "Enter a company name between 2 and 160 characters.";
  if (!topicIds.has(topic)) errors.topic = "Select a subject.";
  if (message.trim().length < 20 || message.trim().length > 4000) errors.message = "Enter a message between 20 and 4000 characters.";
  const sensitive = sensitiveEnquiryText(`${name}\n${email}\n${company}\n${message}`);
  if (sensitive) errors.message = sensitive;
  return errors;
}

function compose(name: string, email: string, company: string, topic: string, message: string) {
  const subject = enquiryTopics.find((item) => item.id === (topic as EnquiryTopicId))?.label ?? "";
  return [
    "RevenueTrace enquiry",
    "Copied locally. This message has not been delivered.",
    "",
    `Name: ${name.trim()}`,
    `Business email: ${email.trim()}`,
    `Company: ${company.trim()}`,
    `Subject: ${subject}`,
    "",
    "Message:",
    message.trim(),
  ].join("\n");
}
