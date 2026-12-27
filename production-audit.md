# Reconvvia production audit

Date: 27 December 2026  
Canonical site: `https://www.reconvvia.com`  
Local verification target: `http://localhost:3000` after `npm run build` and `npm start`

This audit records what was implemented in the repository, what was executed, and what still depends on hosting, DNS, email, or a production deploy.

## Summary of implemented improvements

- Public interactive demo at `/demo`, isolated from the private workspace, using labelled sample records for Northline Trading.
- Deterministic reconciliation engine with exact, amount, partial, combined, and name suggestions, duplicate detection, explanations, and human approval.
- Dashboard metrics calculated from the underlying records.
- Server-side AI assist route with schema validation, timeout, rate limiting, and a labelled rule-based fallback when credentials are absent.
- Workspace persistence in `localStorage`, CSV import that reads file contents, suggested matching, and CSV export.
- Homepage preview and sample results drawn from the same sample ledger and engine.
- Try live demo CTAs in desktop navigation, mobile navigation, homepage hero, product sections, and the final homepage CTA.
- robots.txt, sitemap, canonical metadata, JSON-LD, security headers, and apex-to-www redirects in the Next.js config.
- Contact validation hardened so incomplete payloads return HTTP 400.

## Files created

- `app/(marketing)/demo/page.tsx`
- `app/api/ai/assist/route.ts`
- `app/api/ai/status/route.ts`
- `app/error.tsx`
- `components/demo/demo-app.tsx`
- `components/marketing/demo-preview.tsx`
- `components/marketing/sample-results.tsx`
- `lib/ai/fallback.ts`
- `lib/ai/rate-limit.ts`
- `lib/ai/schema.ts`
- `lib/demo/browser-store.ts`
- `lib/demo/sample.ts`
- `lib/demo/store.ts`
- `lib/domain/csv-import.ts`
- `lib/domain/matching.ts`
- `lib/domain/metrics.ts`
- `lib/seo-jsonld.ts`
- `tests/matching.test.ts`
- `production-audit.md`

## Files modified

- `.env.example`
- `README.md`
- `app/(marketing)/about/page.tsx`
- `app/(marketing)/how-it-works/page.tsx`
- `app/(marketing)/industries/page.tsx`
- `app/(marketing)/page.tsx`
- `app/(marketing)/platform/page.tsx`
- `app/(marketing)/privacy/page.tsx`
- `app/api/contact/route.ts`
- `app/layout.tsx`
- `app/not-found.tsx`
- `app/robots.ts`
- `app/sitemap.ts`
- `app/workspace/page.tsx`
- `components/marketing/faq-list.tsx`
- `components/marketing/site-header.tsx`
- `components/workspace/matching-view.tsx`
- `components/workspace/overview-view.tsx`
- `components/workspace/records-view.tsx`
- `components/workspace/reports-view.tsx`
- `components/workspace/settings-view.tsx`
- `components/workspace/workspace-app.tsx`
- `lib/brand.ts`
- `lib/contact.ts`
- `lib/content/site.ts`
- `lib/domain/allocation.ts`
- `lib/workspace/browser-store.ts`
- `lib/workspace/reducer.ts`
- `lib/workspace/storage.ts`
- `next.config.ts`

## Product functionality implemented

Public demo:

- Loads without registration.
- Shows labelled sample invoices, bank transactions, gateway settlements, fully paid, partial, unmatched, duplicate, outstanding, and review cases.
- Dashboard figures are calculated from those records: invoiced USD 14,500.00, received USD 19,850.00, outstanding USD 14,500.00, unallocated USD 19,850.00, reconciliation rate 0% before allocations.
- Visitors can run the engine, read match explanations, approve or reject suggestions, allocate partial payments, classify remainders, record a documented sample adjustment, export CSV, request analysis, and reset the demo.
- Approving the exact INV-2401 match updated outstanding revenue to USD 9,700.00, unallocated payments to USD 15,050.00, and the reconciliation rate to 33.1%.

Workspace:

- Create records manually.
- Import CSV rows with `record_type,reference,party,date,currency,amount`.
- Run suggested matching, allocate, classify exceptions, manage confirmed outstanding balances, and export reports.
- Records persist in this browser through `localStorage`. There is still no account system or database.

The public demo uses `sessionStorage` key `reconvvia.demo.v1`. The workspace uses `localStorage` key `reconvvia.workspace.v1`. Demo routes do not read workspace records.

## AI integration status

- Live credentials were not present in the local environment: `AI_API_KEY` and `OPENAI_API_KEY` were unset.
- `/api/ai/status` returned `rule-based`.
- `/api/ai/assist` returned a labelled rule-based result stating that no live AI model was called.
- The demo UI displayed: “Rule-based fallback is active because no AI credentials are configured.”
- Monetary values remain calculated from the supplied records. The fallback does not invent balances or payments.
- If live credentials are added later, the server calls the configured model, validates the structured response, and falls back with an explicit limitation if the live call fails.

## Required environment variables

Contact delivery:

- `RESEND_API_KEY`
- `CONTACT_FROM_EMAIL`
- `CONTACT_TO_EMAIL` (defaults to `sayhello@reconvvia.com`)
- `NEXT_PUBLIC_CONTACT_EMAIL`
- `NEXT_PUBLIC_PRIVACY_EMAIL`

Optional live AI:

- `AI_API_KEY` or `OPENAI_API_KEY`
- `AI_API_URL`
- `AI_MODEL`

Legal copy, still unset unless the operator supplies them:

- `NEXT_PUBLIC_LEGAL_OPERATOR`
- `NEXT_PUBLIC_GOVERNING_LAW`

## Local build and automated checks

Executed successfully:

- `npm test` — 18 tests passed
- `npm run typecheck`
- `npm run lint`
- `npm run build`

## Public route accessibility test results

Local production server, unauthenticated, no cookies:

| Route | Status | Notes |
| --- | --- | --- |
| `/` | 200 | Homepage HTML includes headline, Try live demo, sample results |
| `/demo` | 200 | Sample totals and Northline Trading present |
| `/platform` | 200 | |
| `/how-it-works` | 200 | |
| `/industries` | 200 | |
| `/pricing` | 200 | |
| `/about` | 200 | |
| `/contact` | 200 | |
| `/privacy` | 200 | |
| `/terms` | 200 | |
| `/robots.txt` | 200 | `text/plain` |
| `/sitemap.xml` | 200 | XML |
| `/workspace` | 200 | `X-Robots-Tag: noindex, nofollow` |
| `/icon.svg` | 200 | |
| `/api/ai/status` | 200 | `X-Robots-Tag: noindex, nofollow` |
| `/api/contact` invalid body | 400 | Field errors returned |
| `/api/ai/assist` | 200 | Rule-based fallback |

User agents checked against local `/demo`: desktop browser, mobile Safari, Googlebot, curl. All returned 200 with sample content and no `noindex`.

JavaScript-disabled check: local homepage HTML contained the headline, Try live demo, sample reconciliation results, Northline, and Essentials pricing without executing client scripts.

Browser checks on local `/demo`:

- Desktop: run reconciliation, inspect explanations, approve exact match, confirm metric updates, hold a remainder for review, open records, run labelled fallback analysis, reset.
- Mobile viewport 390×844: homepage, mobile menu with Try live demo, contact, pricing.

No local 401, 403, 429, or 500 responses were observed on public marketing routes after the contact validation fix. Invalid contact previously returned 500 and now returns 400.

## Production HTTP status codes

Executed against `https://www.reconvvia.com` on 27 December 2026:

| Route | Status | Notes |
| --- | --- | --- |
| `/` | 200 | Current production build, without the new demo CTA |
| `/demo` | 404 | New route is not deployed yet |
| `/platform` | 200 | |
| `/how-it-works` | 200 | |
| `/industries` | 200 | |
| `/pricing` | 200 | |
| `/about` | 200 | |
| `/contact` | 200 | |
| `/privacy` | 200 | |
| `/terms` | 200 | |
| `/workspace` | 200 | Page HTML contains `noindex` |
| `/robots.txt` | 200 | Production file does not yet allow `/demo` |
| `/sitemap.xml` | 200 | Production sitemap does not yet include `/demo` |
| `/icon.svg` | 200 | |
| `POST /api/contact` | 200 | Enquiry accepted by the live endpoint during this audit |

No production 401, 403, 429, or 500 responses were observed on the public routes that currently exist. `/demo` returned 404 because this work has not been deployed.

## Robots.txt verification

Local `/robots.txt` returned:

```
User-Agent: *
Allow: /
Allow: /demo
Allow: /platform
Allow: /how-it-works
Allow: /industries
Allow: /pricing
Allow: /about
Allow: /contact
Allow: /privacy
Allow: /terms
Disallow: /workspace
Disallow: /workspace/
Disallow: /api/

Host: https://www.reconvvia.com
Sitemap: https://www.reconvvia.com/sitemap.xml
```

Production `/robots.txt` still allows `/`, disallows `/workspace` and `/api/`, and points to `https://www.reconvvia.com/sitemap.xml`. It does not yet mention `/demo`. robots.txt is not used as authentication.

## Sitemap verification

Local `/sitemap.xml` includes:

- `https://www.reconvvia.com`
- `https://www.reconvvia.com/demo`
- `/platform`, `/how-it-works`, `/industries`, `/pricing`, `/about`, `/contact`, `/privacy`, `/terms`

Workspace and API routes are excluded. Every local sitemap URL resolved with HTTP 200.

Production sitemap currently lists the existing public pages and omits `/demo`. That will change only after deploy.

## Canonical domain verification

Executed:

- DNS: `www.reconvvia.com` and `reconvvia.com` both resolved to `216.198.79.1`
- `https://www.reconvvia.com/` returned 200 with a valid certificate
- `https://reconvvia.com/` returned 308 to `https://www.reconvvia.com/`
- `http://www.reconvvia.com/` returned 308 to `https://www.reconvvia.com/`
- `http://reconvvia.com/` returned 308 to `https://reconvvia.com/`

Local metadata uses `https://www.reconvvia.com` as `metadataBase`. Canonical tags, Open Graph URLs, robots host, and sitemap URLs use that domain.

## Remaining issues

- The live site has not been redeployed with this work. Production `/demo` is 404, and production robots/sitemap do not yet include the demo.
- No user accounts, authentication, or database-backed persistence exist. Workspace records stay in the visitor’s browser.
- Live AI is inactive until server-side credentials are configured on the host.
- PDF and XLSX uploads still keep metadata only. CSV contents are imported.
- Legal operator name and governing law remain unset until the operator supplies them.
- An automated production contact POST during this audit returned 200. That message should be treated as an audit ping if it arrived in `sayhello@reconvvia.com`.

## External configuration requiring manual action

These cannot be completed from the repository alone:

- Deploy the current codebase to Vercel so `/demo`, robots, sitemap, headers, and homepage changes go live.
- Confirm Vercel environment variables for Resend and, if desired, AI credentials.
- Confirm Vercel domain settings keep `www.reconvvia.com` as the canonical host.
- Confirm Namecheap DNS continues to point the domain at Vercel.
- Confirm Resend domain verification and the Zoho mailbox for `sayhello@reconvvia.com`.
- Review Vercel firewall, bot protection, and deployment protection in the Vercel dashboard. Those settings are not fully represented in this repository.
- Supply a verified legal operator and governing law if those should appear on the terms page.

## Deployment instructions

1. Set the environment variables listed above in the Vercel project.
2. Deploy the current repository to the existing Vercel project.
3. After deploy, verify:
   - `https://www.reconvvia.com/demo` returns 200
   - `https://www.reconvvia.com/robots.txt` allows `/demo`
   - `https://www.reconvvia.com/sitemap.xml` includes `/demo`
   - public marketing pages still return 200 without authentication
   - `/workspace` remains `noindex`
4. If live AI is required, add `AI_API_KEY` or `OPENAI_API_KEY` and confirm `/api/ai/status` reports `live-ai`.
5. Send a real contact enquiry and confirm delivery to `sayhello@reconvvia.com`.

Local production preview:

```bash
npm run build
npm start
```
