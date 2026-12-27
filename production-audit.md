# Reconvvia production audit

Date: 27 December 2026  
Canonical site: `https://www.reconvvia.com`  
Local verification target: `http://localhost:3000` after `npm run build` and `npm start`

This audit records the live AI and public-accessibility work, what was executed, and what still depends on Vercel environment configuration or a production deploy.

## Summary of implemented improvements

- Reused the existing server-side OpenAI-compatible analysis route and added Vercel AI Gateway as a second credential path.
- Public demo analysis now sends only demo actions. The server rebuilds the request from the labelled Northline Trading sample records and recalculates remaining balances and dashboard metrics.
- Live AI responses remain labelled `live-ai`. Fallback responses remain labelled `rule-based` and state that no live model was called.
- Analysis findings, match explanations and homepage sample results now show readable currency amounts such as `USD 4,800.00`.
- Rate limiting, input validation, request-size limits, token limits, timeouts and structured-response validation are in place.
- `robots.ts` allows `/` and disallows only `/workspace` and `/api/`. `/demo` and marketing pages stay crawlable.
- Sitemap, canonical URLs and production host redirects continue to use `https://www.reconvvia.com`.
- `/api/ai/status` is request-time rendered so credential changes are not frozen into a static response.

## Files created

- `lib/ai/config.ts`
- `lib/ai/demo.ts`
- `lib/ai/prompt.ts`

## Files modified

- `.env.example`
- `README.md`
- `app/api/ai/assist/route.ts`
- `app/api/ai/status/route.ts`
- `app/robots.ts`
- `components/demo/demo-app.tsx`
- `lib/ai/fallback.ts`
- `lib/ai/schema.ts`
- `lib/domain/matching.ts`
- `tests/matching.test.ts`
- `production-audit.md`

## Product functionality implemented

Public demo:

- Sample records remain labelled and isolated from the workspace.
- Visitors can still run reconciliation, approve or reject matches, allocate partial payments, export CSV and reset the demo.
- Approving the exact INV-2401 match updated outstanding revenue from USD 14,500.00 to USD 9,700.00, unallocated payments from USD 19,850.00 to USD 15,050.00, and the reconciliation rate from 0% to 33.1%.
- A later report summary used those same calculated figures: outstanding USD 9,700.00 and unallocated USD 15,050.00.
- Demo analysis rejected an allocation that referenced a record outside the sample ledger.

AI:

- `/api/ai/assist` accepts a demo payload of allocations, adjustments and decisions, then rebuilds invoices, payments and metrics from the sample workspace.
- Workspace-shaped requests remain schema-validated, with a maximum of 200 invoices and 200 payments.
- If a live credential is present, the server calls the configured chat-completions endpoint with a 12 second timeout and a 700 token output limit by default.
- If the live call fails or returns invalid JSON, the route returns the labelled rule-based fallback.

## AI integration status

Supported providers:

- OpenAI chat completions, default model `gpt-4o-mini`
- Any OpenAI-compatible endpoint set through `AI_API_URL`
- Vercel AI Gateway, default model `openai/gpt-4o-mini`

Live credentials were not present locally or on the current production deployment:

- Local `.env.local` has no `AI_API_KEY`, `OPENAI_API_KEY` or `AI_GATEWAY_API_KEY`
- Production `GET https://www.reconvvia.com/api/ai/status` returned `available: false` and `mode: rule-based`
- Local `GET /api/ai/status` returned the same fallback status
- The demo UI displayed: “Rule-based fallback is active because no AI credentials are configured.”

No live model request was executed. Live AI integration is therefore not claimed as working.

The fallback remains available and is labelled as rule-based. Monetary values stay calculated from the supplied records.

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
   - or rely on the Vercel deployment OIDC token if AI Gateway and OIDC are enabled on the project
   - optional `AI_MODEL`, default `openai/gpt-4o-mini`

Optional AI limits:

- `AI_TIMEOUT_MS` default `12000`
- `AI_MAX_TOKENS` default `700`

Legal copy, still unset unless the operator supplies them:

- `NEXT_PUBLIC_LEGAL_OPERATOR`
- `NEXT_PUBLIC_GOVERNING_LAW`

Vercel configuration steps:

1. Open the Reconvvia project in Vercel.
2. Go to Settings → Environment Variables.
3. Add the contact variables if they are not already present.
4. Add one live AI credential path from the list above.
5. Redeploy the project so the new variables and this codebase are both live.
6. Confirm `https://www.reconvvia.com/api/ai/status` reports `mode: "live-ai"`.
7. Run a demo analysis and confirm the result is labelled “Live AI result”. Until that request succeeds, live AI is not verified.

## Local build and automated checks

Executed successfully:

- `npm test` — 22 tests passed
- `npm run typecheck`
- `npm run lint`
- `npm run build`

## Public route accessibility test results

Local production server, unauthenticated, no cookies:

| Route | Status | Notes |
| --- | --- | --- |
| `/` | 200 | Canonical `https://www.reconvvia.com`; sample results use currency amounts |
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
| `/api/ai/status` | 200 | `X-Robots-Tag: noindex, nofollow`; rule-based |
| `POST /api/ai/assist` demo payload | 200 | Rule-based fallback; currency amounts |
| `POST /api/ai/assist` foreign demo allocation | 400 | Sample-record restriction |

Browser checks on local `/demo`:

- Run reconciliation, inspect formatted match explanations, approve the exact INV-2401 match, confirm dashboard metrics, run labelled fallback analysis.

No middleware or proxy file is present. Public marketing pages and `/demo` do not require authentication, cookies or CAPTCHA.

## Production HTTP status codes

Executed against `https://www.reconvvia.com` on 27 December 2026:

| Route | Status | Notes |
| --- | --- | --- |
| `/` | 200 | Canonical and Open Graph URL use `https://www.reconvvia.com` |
| `/demo` | 200 | No `noindex`; sample content present |
| `/platform` | 200 | |
| `/how-it-works` | 200 | |
| `/industries` | 200 | |
| `/pricing` | 200 | |
| `/about` | 200 | |
| `/contact` | 200 | |
| `/privacy` | 200 | |
| `/terms` | 200 | |
| `/workspace` | 200 | `X-Robots-Tag: noindex, nofollow` |
| `/robots.txt` | 200 | Allows `/` and `/demo`; sitemap uses the canonical host |
| `/sitemap.xml` | 200 | Includes `/demo` |
| `/api/ai/status` | 200 | Rule-based; no live credentials configured |
| `https://reconvvia.com/demo` | 308 | Redirects to `https://www.reconvvia.com/demo` |

Googlebot received HTTP 200 for `/demo`. No production 401, 403, 429 or 500 responses were observed on the public routes checked.

The current production deployment does not yet include the AI request-rebuild, currency-formatting or robots simplification from this change set.

## Robots.txt verification

Local `/robots.txt` returned:

```
User-Agent: *
Allow: /
Disallow: /workspace
Disallow: /workspace/
Disallow: /api/

Host: https://www.reconvvia.com
Sitemap: https://www.reconvvia.com/sitemap.xml
```

Production `/robots.txt` currently returns the earlier allow-list, which still permits `/` and `/demo` and disallows `/workspace` and `/api/`. JavaScript, CSS and `/_next/` assets are not blocked. robots.txt is not used as authentication.

## Sitemap verification

Local and production `/sitemap.xml` include:

- `https://www.reconvvia.com`
- `https://www.reconvvia.com/demo`
- `/platform`, `/how-it-works`, `/industries`, `/pricing`, `/about`, `/contact`, `/privacy`, `/terms`

Workspace and API routes are excluded. Every listed public URL resolved with HTTP 200.

## Canonical domain verification

Executed:

- `https://www.reconvvia.com/` returned 200
- Homepage canonical: `https://www.reconvvia.com`
- Demo canonical: `https://www.reconvvia.com/demo`
- `https://reconvvia.com/demo` returned 308 to `https://www.reconvvia.com/demo`

## Remaining issues

- Live AI is not verified. No real model request has succeeded because no AI credential is configured locally or on the current Vercel deployment.
- This change set still needs a production deploy.
- Vercel AI Gateway will work only if the project has gateway access, billing or credits, and either `AI_GATEWAY_API_KEY` or a usable deployment OIDC token.
- No user accounts, authentication, or database-backed persistence exist. Workspace records stay in the visitor’s browser.
- Legal operator name and governing law remain unset until the operator supplies them.

## External configuration requiring manual action

These cannot be completed from the repository alone:

- Add the AI credential in the Vercel project and redeploy.
- If using Vercel AI Gateway, enable the gateway and confirm the project can make billed model calls.
- Confirm Vercel domain settings keep `www.reconvvia.com` as the canonical host.
- Confirm Namecheap DNS continues to point the domain at Vercel.
- Confirm Resend domain verification and the Zoho mailbox for `sayhello@reconvvia.com`.
- Review Vercel firewall, bot protection and deployment protection in the Vercel dashboard. Those settings are not fully represented in this repository.
- Supply a verified legal operator and governing law if those should appear on the terms page.

## Deployment instructions

1. Set the environment variables listed above in the Vercel project.
2. Deploy the current repository to the existing Vercel project.
3. After deploy, verify:
   - `https://www.reconvvia.com/demo` returns 200
   - `https://www.reconvvia.com/robots.txt` allows `/` and `/demo`
   - `https://www.reconvvia.com/sitemap.xml` includes `/demo`
   - public marketing pages still return 200 without authentication
   - `/workspace` remains `noindex`
   - `https://www.reconvvia.com/api/ai/status` reports `live-ai` only after a credential is configured
4. Execute one real demo analysis and confirm the result is labelled as a live AI result. Do not treat live AI as working before that request succeeds.
5. If no credential is configured, confirm the demo continues to show the labelled rule-based fallback.

Local production preview:

```bash
npm run build
npm start
```
