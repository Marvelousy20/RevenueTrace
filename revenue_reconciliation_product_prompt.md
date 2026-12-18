# Cursor master prompt — AI revenue reconciliation and recovery | Frontend

Act as a senior fintech product architect, UX writer and frontend engineer. Build a complete, polished frontend for the business described below. Read the companion design prompt before implementation. Inspect the repository first; retain useful infrastructure. The product is not yet named: use a central brand configuration and the provisional name RevenueTrace (not a verified domain or trademark). Do not invent a legal entity, address or contact email.

## Product mandate

Help businesses account for earned revenue, reconcile payments against invoices, investigate exceptions and recover genuinely outstanding balances. This is a dedicated AI-powered reconciliation and collections operations layer that complements accounting systems, not a replacement general ledger, bank, payment processor, debt purchaser or financial chatbot. The platform does not need to hold customer funds.

A distributor may receive instalments, combined payments, transfers from different account names and collections through multiple branches and gateways. Finance teams need to know what was paid, what remains due and what cannot yet be explained. AI will interpret inconsistent references and suggest relationships; deterministic validation and authorized human decisions will protect financial integrity.

Target international wholesale distributors, retailers, e-commerce companies, logistics firms, private schools, property managers and other high-volume or multi-location businesses. Start with invoice and statement uploads; expand to authorized read-only integrations later. Do not imply any bank, geography or provider is already supported. Use ISO currency codes, locale-aware dates and numbers, configurable timezone and currency filters. Never aggregate different currencies without a defined conversion basis.

## Scope boundary

Build frontend only: no database, server endpoints, AI calls, bank connections, authentication service, email sending, payment processing or real collections automation. Use typed service contracts and replaceable adapters for later integration. Build real local interactions where possible, not fake processing animations, fabricated results or simulated success. Do not collect sensitive financial files on a public marketing page. In the workspace, allow local file selection, removal and metadata inspection; do not transmit or persist financial contents. A local manual matching tool may use explicitly entered records in memory. Clear them on reset; explain session-only handling at the point of entry. Never claim a local workspace is securely authenticated.

Make the marketing experience complete and confident while describing planned automated capabilities as product design, not verified operational services. Use concise contextual notices only where an action is unavailable; avoid global prototype banners, coming-soon cards and dead buttons. A CTA must navigate to an actual page or perform a supported action. Do not accept payment or solicit real sensitive records before the backend is ready.

## Public website and final copy

Routes: /, /platform, /how-it-works, /industries, /pricing, /about, /contact, /privacy, /terms, /workspace. Use consistent header, footer, mobile navigation and meaningful metadata. No fabricated testimonials, logos, statistics, customers, awards, certifications, reviews or placeholder copy. Do not use the PDF's hypothetical naira figures as real product results. Prefer a user-driven reconciliation calculator with blank inputs over a seeded demo.

Homepage headline: **Account for every payment. Recover what you're owed.**

Supporting copy: Bring invoices, sales records and payment data together. Identify what has been paid, what remains outstanding and what needs investigation with AI-powered revenue reconciliation.

Primary CTA: Explore the workspace. Secondary CTA: See how it works.

Hero visual: a meaningful flow from invoices, bank records and settlements into matched payments, outstanding balances and exceptions. Use semantic HTML/SVG, no invented amounts or customer identities. Follow with a compact distinction between money owed and money already received; a five-stage workflow; reconciliation and recovery features; industry-specific use cases; business model; FAQ; final CTA.

Platform page: explain matching partial payments, one transfer covering several invoices, name/reference variations, duplicate prevention, missing settlements, approved discounts, evidence review and authorized collections. Explain AI proposes; validation and approval determine what can be acted upon.

How it works page:
1. Bring records together: business profile, authorized accounts/channels, invoice and statement uploads; future extraction into standardized records.
2. Match transactions: compare amounts, dates, references, names and historical patterns; validate allocations and surface low-confidence cases.
3. Investigate discrepancies: distinguish confirmed outstanding, unallocated receipts, documented adjustments and unresolved differences.
4. Recover revenue: approved statements, reminders, provider payment links, remittance requests and commitments; disputes go to review.
5. Monitor continuously: future refresh as supported data arrives, reconciliation history, alerts and performance across branches and channels.

Industries page: concrete workflows for wholesale (combined payments and instalments), retail (branch deposits and settlements), e-commerce (gateway payouts and refunds), logistics (invoice and delivery references), education (fee instalments), property management (tenant payments). Do not claim existing integrations or sector clients.

Pricing page: communicate transaction-volume subscription model, historical reconciliation as a separately scoped service, premium multi-branch monitoring and enterprise integrations. Verified-new-cash performance fees are optional future commercial terms, never charge on allocation of old receipts. Suggested plan labels Essentials, Growth and Enterprise are configurable; no invented rates, allowances or discounts. Use a coherent pricing enquiry path only if real contact delivery is configured; otherwise present the pricing model without fake checkout or request buttons. Do not label cards 'price not set'.

## About, contact and legal content

About page use substantive copy: “RevenueTrace is designed to help finance teams understand the difference between recorded sales and actual collections. We believe that every payment should be traceable, every discrepancy should have an explanation, and recovery should begin with a verified balance. Our approach brings reconciliation and collections into one workflow while allowing businesses to retain their existing accounting systems.” Expand with mission, who it serves, how AI and validation work together, and principles of authorization and evidence. No invented founding story or team.

Contact page: “Talk to us about your reconciliation workflow, transaction volumes, historical records or integration requirements.” Include subject categories Product enquiries, Historical reconciliation, Enterprise integrations, Privacy and support. Name, business email, company, subject and message; accessible validation. Use a verified configured email/form endpoint only. If none is supplied, provide a polished local enquiry composer with Copy enquiry and clearly state that it copies rather than sends; no fake success or invented address. Real delivery is a release prerequisite, not a frontend achievement. Never ask for bank credentials or transaction documents in contact messages.

Privacy page must be readable and specific to actual frontend behavior: scope; data entered into forms; local file selection and manual records; browser memory/storage actually used; hosting logs and third-party services only if verified; no AI transmission or financial integrations in this build; how to clear local data; future connected processing requires updated notice and authorization; privacy enquiries via verified contact channel once configured. Do not claim encryption, retention periods, compliance certifications, data residency, cookie practices or deletion workflows that have not been verified. Inspect dependencies and storage before finalizing. No bracketed placeholders. Production privacy review and verified operator/contact details are release gates.

Terms page: explain informational and reconciliation-assistance purpose, user authority to access records, responsibility to verify balances, no guaranteed recovery, prohibition on unauthorized access or misleading collection communications, third-party payment handling, current local-only scope, and future paid terms to be agreed before purchase. No invented governing law, refund terms or legal entity. Do not represent as legally reviewed. Keep outstanding legal decisions in internal README, not dummy public text.

## Workspace information architecture

Build a coherent application shell with Overview, Records, Matching, Exceptions, Recovery, Reports, Settings. Onboarding asks business name, country, reporting currency and optional branch names; session-only and no fake account creation. Provide contextual empty states with a useful next step, not zero-filled dashboards that imply real reconciliation has occurred.

Overview: period and branch filters; gross recorded sales, recognized collections, unallocated receipts, confirmed outstanding, documented adjustments, unresolved differences and verified new recovery. Distinguish unknown from zero. Use an accessible reconciliation bridge only when user data exists. No invented trend lines. Show last actual local update rather than fake live timestamps.

Records: tabs for invoices, sales, bank transactions, gateway settlements, receipts and delivery evidence. File picker with accepted CSV/PDF/XLSX types, file metadata, remove and reset; no claim of extraction. Manual invoice/payment entry with amount, currency, reference, date, customer and source label. Validate positive amounts, required fields and duplicate identifiers. Do not silently parse arbitrary documents. Provide search, filters, sorting and pagination for actual entered rows.

Matching: two-pane invoice/payment selection with allocation amount and remaining balances; support one-to-many and many-to-one manual allocations. Use integer minor units or decimal-safe arithmetic, never floating point for monetary validation. Reject over-allocation, duplicate allocation and cross-currency allocation. Track source IDs, manual decision and local timestamp. Undo restores balances. AI suggestions and confidence fields belong in typed contracts but must not be populated by invented scores.

Exceptions: categories unpaid invoice, unallocated payment, duplicate record, missing settlement, approved adjustment, unresolved discrepancy and disputed balance. Show source evidence, reason, amount, status and next action. User may manually classify or mark for review; do not label uncertain amounts confirmed debt. Provide details drawer and filter controls.

Recovery: show only manually confirmed outstanding balances as eligible for a local follow-up draft. Draft statements/reminders using actual entered information, neutral language and explicit review. Allow editing and copying; never send, generate fake payment links or claim collection. Disputes and unverified balances remain excluded. Track new cash separately from allocations of earlier receipts. No automatic legal escalation.

Reports: local reconciliation summary and CSV export of actual entered records, allocations and decisions. Escape spreadsheet formula prefixes in text fields. Include currency, period and source references. No fake export progress. Settings: local profile, currency/locale, reset data; future permissions and integrations documented in internal contracts, not fake connected controls.

## Financial invariants and acceptance tests

The blueprint's page 3 example is an internal test fixture only: gross 85M, recorded collections 78M, gap 7M = 3.2M outstanding + 2.1M unallocated + 1M discounts + 0.7M unresolved. Allocating 2.1M prior receipts increases recognized collections to 80.1M but new recovery remains zero. A later 1.5M actual payment increases collections to 81.6M, leaving 1.7M confirmed outstanding and 0.7M unresolved; net sales 84M. Use integer values and verify these relationships in tests; do not seed them in public UI. Avoid double counting receipts already included in recognized collections. Do not assume all gaps are recoverable.

## Engineering and delivery

Prefer existing stack; if greenfield use Next.js App Router, TypeScript strict, Tailwind and accessible component primitives. Separate domain types, pure calculations, UI, local state and future API adapters. Use reusable components and centralized brand, locale and pricing configuration. No secrets, external calls or sensitive persistence. Test keyboard navigation, mobile tables, empty/error states, allocation arithmetic, exports, route links and reset. Run lint, typecheck and production build; inspect actual rendered pages at mobile and desktop widths. Deliver a concise README listing implemented features, future integrations, real contact/legal prerequisites and test results. Do not claim deployment or backend completion.
