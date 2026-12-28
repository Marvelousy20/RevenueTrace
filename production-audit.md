# Reconvvia production audit

Date: 28 December 2026  
Canonical site: `https://www.reconvvia.com`  
Local verification target: `http://localhost:3000` after `npm run build` and `npm start`

This audit records the customer journey, guided demo, guest workspace and theme work. It also records what still depends on a production deploy and external configuration.

## Summary of implemented improvements

- Get started and Join the waitlist calls to action go to `/#waitlist`. On the homepage they scroll smoothly and focus the first form field.
- Try live demo stays on `/demo`. Commercial plan and onboarding actions stay on the contact form.
- `/demo` is a seven-step walkthrough of Northline Trading. Visitors can skip it and open the guest workspace.
- `/workspace` opens a populated guest workspace. No account, login or business setup form is required.
- The demo and guest workspace share the sample ledger, reconciliation engine, dashboard views and analysis route.
- Light, dark and system themes use semantic colour tokens, persist on the device, and apply before hydration.
- `/demo` and `/workspace` are public and included in the sitemap. `robots.txt` disallows only `/api/`. API responses remain `noindex`.

## Product experience

The public path is:

1. Discover Reconvvia on the marketing site.
2. Learn the product through the guided demo.
3. Explore the same product independently in the guest workspace.
4. Join the waitlist to request full product access.

The sample business is Northline Trading. Every guest surface labels the records as sample data, not customer financial data.

Guest navigation:

- Overview
- Invoices
- Payments and transactions
- Reconciliation
- Discrepancies
- AI insights
- Reports
- Settings

Recovery remains available at `/workspace/recovery` for confirmed outstanding balances. Nothing is sent from the guest workspace.

Restricted guest actions open an early-access dialog and link to `/#waitlist`:

- Importing real financial files
- Adding a customer record
- Removing the sample ledger
- Editing a permanent business profile
- Connecting banks, gateways or accounting systems
- Managing a team

Guest sessions are stored in `sessionStorage` under `reconvvia.guest.v1`. Reset restores the original sample ledger. There is no fake login or signup.

## Calculated results verified

Before any allocation, the sample dashboard is:

- Total invoiced revenue: USD 14,500.00
- Total payments received: USD 19,850.00
- Outstanding revenue: USD 14,500.00
- Unallocated payments: USD 19,850.00
- Reconciliation rate: 0%

After approving the exact INV-2401 match:

- Outstanding revenue: USD 9,700.00
- Unallocated payments: USD 15,050.00
- Reconciliation rate: 33.1%
- Prior-receipt allocations: USD 4,800.00

Reset returned outstanding revenue to USD 14,500.00 and unallocated payments to USD 19,850.00.

The reconciliation engine also surfaced partial, combined, amount and duplicate suggestions. A discrepancy classification was saved in the guest session, and the sample CSV export reported a download.

## Theme

- Preference values: light, dark and system.
- Storage key: `reconvvia.theme`.
- First visit follows the system preference.
- A blocking script sets `data-theme` before paint. The document uses `suppressHydrationWarning`.
- Theme controls are in the marketing header, the mobile menu and the guest workspace.

## AI integration status

Local `/api/ai/status` reported:

- `available: true`
- `mode: live-ai`
- `provider: vercel-ai-gateway`
- `model: openai/gpt-4o-mini`

A public guest analysis request did not return a valid structured live-model response. The interface showed the labelled rule-based fallback and stated that no live model was called. Calculated sample figures in that fallback were outstanding USD 14,500.00 and unallocated USD 19,850.00 before allocation.

Public analysis accepts only demo or guest scopes. A workspace-shaped payload returned HTTP 400. Public requests are limited to 20 per IP address in 10 minutes. The server rebuilds the sample ledger before calling a model, so a visitor cannot submit arbitrary customer records through the public route.

Live AI is therefore configured locally, but it is not verified as a successful model response.

## Required environment variables

Set these in the Vercel project. Do not prefix the AI or Resend keys with `NEXT_PUBLIC_`.

Contact delivery:

- `RESEND_API_KEY`
- `CONTACT_FROM_EMAIL`
- `CONTACT_TO_EMAIL` (defaults to `sayhello@reconvvia.com`)
- `NEXT_PUBLIC_CONTACT_EMAIL`
- `NEXT_PUBLIC_PRIVACY_EMAIL`

Live AI, choose one credential path:

1. OpenAI or another OpenAI-compatible provider
   - `AI_API_KEY` or `OPENAI_API_KEY`
   - optional `AI_API_URL` if the endpoint is not `https://api.openai.com/v1/chat/completions`
   - optional `AI_MODEL`, default `gpt-4o-mini`
2. Vercel AI Gateway
   - `AI_GATEWAY_API_KEY`
   - or the Vercel deployment OIDC token when AI Gateway and OIDC are enabled
   - optional `AI_MODEL`, default `openai/gpt-4o-mini`

Optional AI limits:

- `AI_TIMEOUT_MS` default `12000`
- `AI_MAX_TOKENS` default `700`

Legal copy, still unset unless the operator supplies them:

- `NEXT_PUBLIC_LEGAL_OPERATOR`
- `NEXT_PUBLIC_GOVERNING_LAW`

## Local checks

Executed successfully on 28 December 2026:

- `npm test` — 23 tests passed
- `npm run typecheck`
- `npm run lint`
- `npm run build`

Local production HTTP checks, unauthenticated:

| Route | Status | Notes |
| --- | --- | --- |
| `/` | 200 | Waitlist section present |
| `/demo` | 200 | Guided Northline Trading walkthrough |
| `/workspace` | 200 | Crawlable; no `X-Robots-Tag: noindex` |
| `/workspace/invoices` | 200 | |
| `/workspace/payments` | 200 | |
| `/workspace/reconciliation` | 200 | |
| `/workspace/discrepancies` | 200 | |
| `/workspace/insights` | 200 | |
| `/workspace/reports` | 200 | |
| `/workspace/settings` | 200 | |
| `/workspace/recovery` | 200 | |
| Marketing pages | 200 | Platform, how it works, industries, pricing, about, contact, privacy, terms |
| `/robots.txt` | 200 | Allows `/`; disallows only `/api/` |
| `/sitemap.xml` | 200 | Includes `/demo` and guest workspace routes; excludes `/api/` |
| `/api/ai/status` | 200 | `noindex`; local mode `live-ai` |
| `POST /api/ai/assist` guest | 200 | Labelled rule-based fallback |
| `POST /api/ai/assist` workspace-shaped | 400 | Public sample-only restriction |
| `POST /api/contact` empty | 400 | Validation rejection |

Browser checks on the local production server:

- Homepage Get started moved to `/#waitlist` and focused the name field.
- Mobile navigation includes the waitlist, demo, workspace and theme control.
- Desktop navigation shows the theme control.
- Guided demo steps explain the business, records, reconciliation, match types, approval, before-and-after figures and AI insights.
- Approving INV-2401 updated the calculated position. Reset restored the sample starting position.
- Import, team management and integrations opened the early-access dialog.
- Light and dark themes rendered the guest workspace.
- Pricing plan buttons remain commercial contact links. Get started remains the waitlist.

## Robots and sitemap

Local `/robots.txt`:

```
User-Agent: *
Allow: /
Disallow: /api/

Host: https://www.reconvvia.com
Sitemap: https://www.reconvvia.com/sitemap.xml
```

The sitemap includes the homepage, `/demo`, the guest workspace routes, marketing pages, privacy and terms. It does not include API routes. Old workspace paths redirect to the new names:

- `/workspace/records` to `/workspace/invoices`
- `/workspace/matching` to `/workspace/reconciliation`
- `/workspace/exceptions` to `/workspace/discrepancies`

## Remaining limitations

- Live AI is not verified. The local gateway credential is present, but the model did not return a valid structured response, so the labelled fallback was used.
- This change set is local. The current production deployment does not yet include the guided demo, guest workspace or theme work.
- Guest data stays in the browser session. There is no account, authentication or database.
- Real imports, integrations, permanent ledgers and team management are intentionally unavailable.
- Legal operator name and governing law remain unset.
- Vercel AI Gateway still needs a project that can complete billed or credited model calls.

## External configuration requiring manual action

- Deploy this codebase to the existing Vercel project.
- Confirm the contact variables are present.
- Confirm one live AI credential path, then run one analysis and check that the result is labelled “Live AI result”.
- Keep `www.reconvvia.com` as the canonical host.
- Confirm Namecheap DNS continues to point the domain at Vercel.
- Confirm Resend domain verification and the mailbox for `sayhello@reconvvia.com`.
- Review Vercel firewall, bot protection and deployment protection in the Vercel dashboard.
- Supply a verified legal operator and governing law if those should appear on the terms page.

## Deployment checks

After deploy, verify:

- `https://www.reconvvia.com/demo` returns 200
- `https://www.reconvvia.com/workspace` returns 200 and is not `noindex`
- `https://www.reconvvia.com/robots.txt` allows `/` and disallows only `/api/`
- `https://www.reconvvia.com/sitemap.xml` includes `/demo` and `/workspace`
- Public marketing pages still return 200 without authentication
- `https://www.reconvvia.com/api/ai/status` reports `live-ai` only when a credential is configured
- One real analysis is labelled as a live AI result before live AI is treated as working

Local production preview:

```bash
npm run build
npm start
```
