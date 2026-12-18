# RevenueTrace

RevenueTrace is an AI-powered revenue reconciliation and recovery platform. Finance teams bring invoices, bank transactions and payment records together, investigate discrepancies, and prepare recovery only for balances a person has confirmed.

This repository is the website and the browser workspace. It does not connect to banks, payment gateways, accounting systems, or a live reconciliation model. Paid checkout is not offered.

## What is implemented

- Public pages: home, platform, how it works, industries, pricing, about, contact, privacy, terms, and a not-found page.
- Proposed plans in `lib/content/pricing.ts`: Essentials at USD 49 per month, Growth at USD 149 per month, Enterprise on request, and a 20% annual discount. Calls to action open an enquiry. They do not start a subscription.
- A browser workspace: overview, records, matching, exceptions, recovery, reports, and settings.
- Workspace records stay in the current browser tab. Closing the tab or resetting in Settings clears them. The app does not use `localStorage`, IndexedDB, or its own cookies for those records.
- Manual records for invoices, sales, bank transactions, gateway settlements, receipts, and delivery evidence. File selection keeps name, size, type, and last modified time. File contents are not read.
- Manual allocations in integer minor units: one-to-one, one-to-many, and many-to-one. Over-allocation, duplicate pairs, cross-currency pairs, and a many-to-many split in one step are rejected. Undo restores both remainders.
- Exception classification that keeps confirmed outstanding, unallocated cash, approved adjustments, unresolved differences, disputes, and review separate.
- Recovery drafts only for confirmed outstanding balances with a remaining amount. Copy stays on the device.
- A CSV export of the current session. Cells are quoted, and spreadsheet formula prefixes are escaped.
- A blank calculator on How it works. Blank means unknown. Amounts stay in one selected currency.

## Contact and legal configuration

Copy `.env.example` and supply the operator’s real details. Do not invent an address.

- `NEXT_PUBLIC_CONTACT_EMAIL` — mailbox that should receive enquiries. If this is set and no form endpoint is set, submit opens the visitor’s email app. The site does not claim the message was sent.
- `NEXT_PUBLIC_CONTACT_ENDPOINT` — optional HTTPS form endpoint. A message is marked sent only after a successful response.
- `NEXT_PUBLIC_LEGAL_OPERATOR` — legal name of the operating organisation.
- `NEXT_PUBLIC_GOVERNING_LAW` — governing law, once chosen.
- `NEXT_PUBLIC_PRIVACY_EMAIL` — privacy contact, if different from the main mailbox.

If neither a contact email nor an endpoint is set, the contact form still validates and then states that the enquiry was not sent.

## What this website does not do

- No accounts, authentication, or server-side persistence.
- No bank, gateway, or accounting connection, and no payment collection.
- No subscription checkout, usage metering, or refund workflow.
- No live AI matching. Allocations in the workspace are confirmed by the person using it.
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

- A verified legal operator and a published contact channel.
- A privacy notice reviewed against the deployed host, logs, and any future processors.
- Governing law, cancellation, refunds, and paid terms, settled before anyone is charged.
- Backend, authentication, authorised integrations, and a reconciliation model. Connecting those requires an updated privacy notice and explicit authorisation. The product must not request bank credentials in the enquiry form.
