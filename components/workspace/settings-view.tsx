"use client";

import { useState, type FormEvent } from "react";
import { useWorkspace } from "@/components/workspace/workspace-app";
import { Dialog } from "@/components/ui/dialog";
import { Field } from "@/components/ui/field";
import { PageHeader } from "@/components/ui/page-header";
import { Select } from "@/components/ui/select";
import { countries } from "@/lib/countries";
import { currencies } from "@/lib/currencies";
import { localeChoices } from "@/lib/format";

export function SettingsView() {
  const { state, dispatch } = useWorkspace();
  const profile = state.profile;
  const [businessName, setBusinessName] = useState(profile?.businessName ?? "");
  const [country, setCountry] = useState(profile?.country ?? "");
  const [reportingCurrency, setReportingCurrency] = useState(profile?.reportingCurrency ?? "");
  const [locale, setLocale] = useState(profile?.locale ?? "en");
  const [timeZone, setTimeZone] = useState(profile?.timeZone ?? "UTC");
  const [branches, setBranches] = useState<string[]>(profile?.branches ?? []);
  const [branchDraft, setBranchDraft] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState("");
  const [confirming, setConfirming] = useState(false);
  const zones = typeof Intl !== "undefined" && "supportedValuesOf" in Intl ? Intl.supportedValuesOf("timeZone") : ["UTC"];
  const localeOptions = localeChoices.some((item) => item[0] === locale) ? localeChoices : ([[locale, locale], ...localeChoices] as const);

  if (!profile) return null;

  function save(event: FormEvent) {
    event.preventDefault();
    const nextErrors: Record<string, string> = {};
    if (businessName.trim().length < 2) nextErrors.businessName = "Enter the business name.";
    if (!country) nextErrors.country = "Select a country or territory.";
    if (!reportingCurrency) nextErrors.reportingCurrency = "Select a reporting currency.";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;
    dispatch({
      type: "set-profile",
      profile: {
        businessName: businessName.trim(),
        country,
        reportingCurrency,
        branches,
        locale,
        timeZone,
      },
    });
    setStatus("Profile saved in this session.");
  }

  return (
    <div>
      <PageHeader title="Settings" lede="These choices affect how this browser session labels and formats records. They do not create an account or a connection." />
      <form onSubmit={save} className="grid max-w-3xl gap-4 rounded-[14px] border border-line bg-surface p-4 md:grid-cols-2">
        <Field label="Business name" required value={businessName} onChange={(event) => setBusinessName(event.target.value)} error={errors.businessName} className="md:col-span-2" />
        <Select label="Country or territory" required value={country} onChange={(event) => setCountry(event.target.value)} error={errors.country}>
          {countries.map((item) => (
            <option key={item} value={item}>{item}</option>
          ))}
        </Select>
        <Select label="Reporting currency" required value={reportingCurrency} onChange={(event) => setReportingCurrency(event.target.value)} error={errors.reportingCurrency} hint="Does not convert records already entered.">
          {currencies.map((item) => (
            <option key={item.code} value={item.code}>{item.code} — {item.name}</option>
          ))}
        </Select>
        <Select label="Locale" value={locale} onChange={(event) => setLocale(event.target.value)} hint="Controls dates and number grouping.">
          {localeOptions.map((item) => (
            <option key={item[0]} value={item[0]}>{item[1]}</option>
          ))}
        </Select>
        <Select label="Time zone" value={timeZone} onChange={(event) => setTimeZone(event.target.value)} hint="Used for the session timestamp.">
          {zones.map((zone) => (
            <option key={zone} value={zone}>{zone}</option>
          ))}
        </Select>
        <div className="md:col-span-2">
          <label htmlFor="settings-branch" className="mb-1.5 block text-sm font-medium">Branches</label>
          <div className="flex gap-2">
            <input id="settings-branch" value={branchDraft} onChange={(event) => setBranchDraft(event.target.value)} className="h-11 min-w-0 flex-1 rounded-xl border border-line px-3 text-sm" />
            <button
              type="button"
              className="min-h-11 rounded-xl border border-line px-3 text-sm font-semibold"
              onClick={() => {
                const next = branchDraft.trim();
                if (!next || branches.some((branch) => branch.toLowerCase() === next.toLowerCase())) return;
                setBranches((current) => [...current, next]);
                setBranchDraft("");
              }}
            >
              Add branch
            </button>
          </div>
          <ul className="mt-2 flex flex-wrap gap-2">
            {branches.map((branch) => (
              <li key={branch} className="inline-flex items-center gap-2 rounded-lg border border-line px-2 text-sm">
                {branch}
                <button type="button" className="min-h-11 font-semibold text-secondary" onClick={() => setBranches((current) => current.filter((item) => item !== branch))}>
                  Remove
                </button>
              </li>
            ))}
          </ul>
        </div>
        <div className="md:col-span-2">
          <button type="submit" className="min-h-11 rounded-xl bg-primary px-4 text-sm font-semibold text-white">Save profile</button>
          <p role="status" className="mt-2 text-sm" aria-live="polite">{status}</p>
        </div>
      </form>
      <section className="mt-6 max-w-3xl rounded-[14px] border border-line p-4">
        <h2 className="text-base font-semibold">Reset session data</h2>
        <p className="mt-2 text-sm leading-6 text-secondary">
          This removes the profile, records, allocations, classifications, drafts and file list from session storage on this device.
        </p>
        <button type="button" className="mt-3 min-h-11 rounded-xl border border-[#E7B8B4] bg-danger-soft px-4 text-sm font-semibold text-danger" onClick={() => setConfirming(true)}>
          Reset workspace data
        </button>
      </section>
      <Dialog open={confirming} title="Reset workspace data" onClose={() => setConfirming(false)}>
        <p className="text-sm leading-6 text-secondary">The current session will be cleared. This cannot be undone from the site.</p>
        <div className="mt-4 flex gap-2">
          <button type="button" className="min-h-11 rounded-xl bg-danger px-4 text-sm font-semibold text-white" onClick={() => dispatch({ type: "reset" })}>
            Reset session
          </button>
          <button type="button" className="min-h-11 rounded-xl border border-line px-4 text-sm font-semibold" onClick={() => setConfirming(false)}>
            Cancel
          </button>
        </div>
      </Dialog>
    </div>
  );
}
