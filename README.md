# RevenueTrace

Frontend for a payment reconciliation and revenue recovery workspace. Finance teams bring invoices, sales records and payments together, match them manually, classify what a gap means, and draft recovery only for balances a person has confirmed.

RevenueTrace is a provisional product name. This repository does not establish a legal entity, a trademark, or a public contact channel.

This build is the website and the local workspace. It does not connect to banks, payment gateways, accounting systems, email, or a reconciliation model.

## What is implemented

- Marketing pages: home, platform, how it works, industries, pricing, about, contact, privacy, terms, and a not-found page.
- A local workspace: overview, records, matching, exceptions, recovery, reports, and settings.
- Session storage under `revenuetrace.workspace.v1`. Closing the tab or resetting in Settings clears it. The app does not use `localStorage`, IndexedDB, or its own cookies for records.
- Manual records for invoices, sales, bank transactions, gateway settlements, receipts, and delivery evidence. File selection keeps name, size, type, and last modified time. File contents are not read.
- Manual allocations in integer minor units: one-to-one, one-to-many, and many-to-one. Over-allocation, duplicate pairs, cross-currency pairs, and a many-to-many split in one step are rejected. Undo restores both remainders.
- Exception classification that keeps confirmed outstanding, unallocated cash, approved adjustments, unresolved differences, disputes, and review separate.
- Recovery drafts only for confirmed outstanding balances with a remaining amount. Copy stays on the device.
- A CSV export of the current session. Cells are quoted, and spreadsheet formula prefixes are escaped.
- A blank calculator on the homepage. Blank means unknown. Amounts stay in one selected currency.

## What this build does not do

- No accounts, authentication, or server-side persistence.
- No bank, gateway, or accounting connection, and no payment collection.
- No email delivery. Contact and recovery copy text locally and say so when the clipboard is blocked.
- No AI matching. The suggestion contract in `lib/contracts/reconciliation-api.ts` returns nothing and is not called from the interface.
- No published prices, performance fees, or checkout.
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

## Checks

Run on 17 December 2026 after the workspace, calculator, contact, and allocation flows were exercised in the browser:

- `npm run typecheck` passed.
- `npm run lint` passed with zero warnings.
- `npm test` passed: 9 tests in `tests/money.test.ts` and `tests/reconciliation.test.ts`, covering money parsing, the reconciliation identity, allocation rejection, undo, and CSV escaping.
- `npm run build` passed and prerendered the marketing pages, the workspace routes, and the icon.

Browser checks covered the homepage workflow and calculator, contact validation (including a blocked card number), workspace onboarding, records, matching with an over-allocation rejection and undo, exception classification, a recovery draft that is not sent, and CSV export. Page width was checked at 360, 768, and 1440 pixels without horizontal page overflow. Workspace tables scroll inside their own region.

## Before a public release

These are not done in this repository:

- A verified operator and legal entity.
- A contact address that can actually receive the enquiry. The form copies text and does not send it.
- A privacy notice reviewed against the deployed host, logs, and any future processors.
- Governing law, paid terms, and any performance-fee agreement, settled before anyone is charged.
- Backend, authentication, authorised integrations, and a reconciliation model. Connecting those requires a new privacy notice and explicit authorisation. The product must not request bank credentials in the enquiry form.
