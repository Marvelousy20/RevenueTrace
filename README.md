# Reconvvia

Reconvvia is an AI-powered revenue reconciliation and recovery platform. Finance teams bring invoices, bank transactions and payment records together, investigate discrepancies, and prepare recovery only for balances a person has confirmed.

This repository is the website, the guided demo and the public guest workspace. The public site is hosted at `https://www.reconvvia.com`.

## What is implemented

- Public pages: home, platform, how it works, industries, pricing, about, contact, privacy, terms, a guided `/demo`, a guest `/workspace`, and a not-found page.
- Plans in `lib/content/pricing.ts`: Essentials at USD 49 per month, Growth at USD 149 per month, Enterprise on request, and a 20% annual discount. Get started and waitlist calls to action open `/#waitlist`. Commercial onboarding stays on the contact form.
- A guided demo of Northline Trading, a fictional business with labelled sample invoices, bank transactions and settlements.
- A public guest workspace with overview, invoices, payments and transactions, reconciliation, discrepancies, AI insights, reports and settings. No account is required.
- Guest and demo activity stays in this browser session in `sessionStorage`. Reset restores the labelled sample ledger. Real file import, integrations, permanent storage and team management need a full account.
- A reconciliation engine suggests exact, amount, partial, combined and name matches, detects duplicate receipts, and explains each suggestion. Allocations still require human approval.
- Manual allocations in integer minor units: one-to-one, one-to-many, and many-to-one. Over-allocation, duplicate pairs, cross-currency pairs, and a many-to-many split in one step are rejected. Undo restores both remainders.
- Exception classification that keeps confirmed outstanding, unallocated cash, approved adjustments, unresolved differences, disputes, and review separate.
- Recovery drafts only for confirmed outstanding balances with a remaining amount. Copy stays on the device.
- A CSV export of the current guest session. Cells are quoted, and spreadsheet formula prefixes are escaped.
- Light, dark and system theme support. The preference is stored on this device.
- Contact and waitlist enquiries post to `/api/contact` and are marked sent only after the delivery service accepts the message.

## Contact and legal configuration

The published contact address is `sayhello@reconvvia.com`.

- `NEXT_PUBLIC_CONTACT_EMAIL` — mailbox shown on the site. Defaults to `sayhello@reconvvia.com`.
- `RESEND_API_KEY` — server-side key for enquiry delivery.
- `CONTACT_FROM_EMAIL` — verified sender used by the delivery service.
- `CONTACT_TO_EMAIL` — destination mailbox. Defaults to `sayhello@reconvvia.com`.
- `NEXT_PUBLIC_LEGAL_OPERATOR` — legal name of the operating organisation.
- `NEXT_PUBLIC_GOVERNING_LAW` — governing law, once chosen.
- `NEXT_PUBLIC_PRIVACY_EMAIL` — privacy contact. Defaults to `sayhello@reconvvia.com`.
- `AI_API_KEY` or `OPENAI_API_KEY` — optional server-side key for live analysis.
- `AI_GATEWAY_API_KEY` — optional Vercel AI Gateway key. On Vercel, the deployment OIDC token can also authenticate the gateway.
- `AI_API_URL` — optional model endpoint. Defaults to the OpenAI chat completions URL, or the Vercel AI Gateway URL when a gateway credential is used.
- `AI_MODEL` — optional model name. Defaults to `gpt-4o-mini`, or `openai/gpt-4o-mini` on the gateway.
- `AI_TIMEOUT_MS` — optional live-model timeout. Defaults to 12000.
- `AI_MAX_TOKENS` — optional live-model output limit. Defaults to 700.

## What this website does not do

- No accounts, authentication, or server-side persistence of workspace records.
- No bank, gateway, or accounting connection, and no payment collection.
- No subscription checkout on the website.
- Guest allocations are confirmed by the person using the sample workspace. Live AI analysis runs only when server-side AI credentials are configured; otherwise a labelled rule-based fallback is used. Public analysis is restricted to the labelled sample records.
- No claim that recovery is guaranteed, or that every gap is money still owed.

## How the figures work

Amounts are integer minor units. Recognised collections count allocations only, so a receipt is not added again when it is matched. Unallocated cash is money already received and is not added on top of unpaid invoices. Confirmed outstanding is only what a person classifies. Adjustments reduce the invoice remainder and net sales. Verified new recovery counts allocations of payments marked as new cash. Allocating a prior receipt increases collections and does not create a recovery result.

Unknown, none recorded, and a calculated amount are different. A bridge of zero means the invoice side balances. It does not mean every receipt has been collected.

## Scripts

```bash
npm run dev
npm run lint
npm run typecheck
npm test
npm run build
```

## Before paid or hosted use

These still need a decision from the operator:

- A verified legal operator.
- A privacy notice reviewed against the deployed host, logs, and processors.
- Governing law, cancellation, refunds, and paid terms, settled before anyone is charged.
- Enquiry delivery credentials for the production host.
- Backend, authentication, authorised integrations, and a reconciliation model. Connecting those requires an updated privacy notice and explicit authorisation. The product must not request bank credentials in the enquiry form.
