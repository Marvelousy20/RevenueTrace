"use client";

import { useState, type FormEvent } from "react";
import { Field, TextArea } from "@/components/ui/field";
import { legalConfig } from "@/lib/brand";
import { composeContact, validateContact } from "@/lib/contact";

export function WaitlistForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [note, setNote] = useState("");
  const [website, setWebsite] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState("");
  const [sending, setSending] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const message =
      note.trim().length >= 20
        ? note.trim()
        : `Waitlist request from ${company.trim() || "a business"}. Please contact me about full Reconvvia access.`;
    const payload = {
      name,
      email,
      company,
      topic: "waitlist",
      subject: "Waitlist request",
      message,
    };
    const nextErrors = validateContact(payload);
    setErrors(nextErrors);
    setStatus("");
    if (Object.keys(nextErrors).length > 0) return;

    setSending(true);
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ ...composeContact(payload), topic: "waitlist", website }),
      });
      const result = (await response.json().catch(() => null)) as { ok?: boolean; error?: string; errors?: Record<string, string> } | null;
      if (!response.ok || !result?.ok) {
        if (result?.errors) setErrors(result.errors);
        setStatus(result?.error || `The waitlist request was not sent. Write to ${legalConfig.contactEmail} or try again.`);
        return;
      }
      setStatus("Your waitlist request was sent.");
      setName("");
      setEmail("");
      setCompany("");
      setNote("");
    } catch {
      setStatus(`The waitlist request was not sent. Write to ${legalConfig.contactEmail} or try again.`);
    } finally {
      setSending(false);
    }
  }

  return (
    <form onSubmit={onSubmit} noValidate className="rounded-[18px] border border-line bg-elevated p-5 md:p-6">
      <div className="grid gap-4">
        <Field label="Full name" required value={name} onChange={(event) => setName(event.target.value)} error={errors.name} autoComplete="name" />
        <Field label="Business email" required type="email" value={email} onChange={(event) => setEmail(event.target.value)} error={errors.email} autoComplete="email" />
        <Field label="Company" required value={company} onChange={(event) => setCompany(event.target.value)} error={errors.company} autoComplete="organization" />
        <TextArea
          label="What would you like to reconcile?"
          value={note}
          onChange={(event) => setNote(event.target.value)}
          error={errors.message}
          hint="Optional. Do not include bank credentials or full account numbers."
          rows={4}
        />
        <div className="hidden" aria-hidden="true">
          <label htmlFor="waitlist-website">Company website</label>
          <input id="waitlist-website" tabIndex={-1} autoComplete="off" value={website} onChange={(event) => setWebsite(event.target.value)} />
        </div>
      </div>
      <button
        type="submit"
        disabled={sending}
        className="mt-5 inline-flex min-h-12 items-center rounded-[12px] bg-primary px-5 text-sm font-semibold text-on-primary hover:bg-primary-hover disabled:opacity-60"
      >
        {sending ? "Sending…" : "Join the waitlist"}
      </button>
      <p role="status" className="mt-3 text-sm" aria-live="polite">
        {status}
      </p>
    </form>
  );
}
