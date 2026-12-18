# Cursor design master prompt — Modern financial operations interface

Act as a principal product designer and frontend engineer. Read the companion product prompt first; it defines behavior and scope. Design a distinctive international fintech website and workspace for AI revenue reconciliation and recovery. Do not reuse the construction editorial layout, creative studio aesthetic or documentary production interface. Build a visual language around connected records, financial evidence and resolution.

## Art direction: precision in motion

Use a contemporary financial infrastructure aesthetic: clean off-white canvas, deep ink typography, electric indigo actions and restrained mint/teal for confirmed money movements. Use a single cohesive default theme; no theme toggle needed for this initial build (a design recommendation, not a business requirement). Avoid generic purple AI gradients, giant rounded cards, glassmorphism, stock finance imagery, floating coins, robots and excessive decorative whitespace.

Tokens: canvas #F7F8FC, surface #FFFFFF, ink #142039, secondary #536078, border #DDE3ED, primary #4338CA, primary hover #3730A3, teal #087F70, warning #946200, danger #B42318. Use pale tinted backgrounds for statuses, not saturated full panels. Verify contrast rather than assuming token combinations pass. Reserve gradients for one restrained indigo-to-blue hero visual or CTA accent; optional fine noise at 2–3% opacity on decorative areas only. No texture behind financial tables.

Typography: use Plus Jakarta Sans for marketing headings and Inter for body/UI; use IBM Plex Mono or tabular numerals for amounts and references. Load optimized font subsets with local/system fallbacks. Headings 48–64px desktop hero, 34–42px mobile, section headings 30–40px, body 16–18px, workspace 14–15px. Avoid excessively tight tracking, tiny labels or uppercase paragraphs. Use 8px spacing rhythm, 12–16px card radii, 1px borders, minimal shadows. Content max 1240px, desktop gutters 32–48px, mobile 20px. Sections typically 56–80px apart desktop and 36–48px mobile; never force full viewport height.

## Marketing layout — an evidence-led narrative

Header: compact wordmark with a geometric mark formed from two aligned ledger lines and a linking stroke. Product, How it works, Industries, Pricing, About; primary workspace CTA. Mobile menu with keyboard support. Create matching SVG favicon and remove default framework assets. Brand is configurable; RevenueTrace is provisional.

Hero: use a wide, asymmetric 12-column composition, headline and copy on five columns, a custom reconciliation flow on seven. Build the flow with real HTML/SVG: three source nodes (Invoices, Bank transactions, Gateway settlements) converge into a matching layer and split into Matched, Needs review and Outstanding. Show source/reference lines and a restrained animated connection, not fake transaction amounts. On mobile place copy and CTA first, then a compact vertical flow. Make the meaning legible even with motion disabled.

Immediately below, use a full-width horizontal evidence strip explaining four distinct categories: confirmed outstanding, received but unallocated, documented adjustments, unresolved. Each has its own icon and text label; avoid implying every discrepancy is lost money. No fake customer logos or metrics bar.

Workflow section: use a numbered horizontal process rail on desktop, vertical sequence on mobile. Five stages from the product spec. Pair the active stage with a purposeful diagram or UI fragment, not an empty dashboard. If interactive, keyboard-accessible tabs must actually update the content.

Feature section: alternate a wide reconciliation matrix with an evidence drawer illustration and a recovery approval sequence. Use compact annotated diagrams with real conceptual labels, not fabricated customer records. Make AI vs validation vs human approval visually distinct. A separate section explains the difference between reconciling prior receipts and collecting new money. Use an optional interactive calculator with user-entered amounts, blank initial inputs and transparent formulas; no seeded values.

Industries: editorial rows with custom line icons and one concrete operational problem per sector; avoid repetitive grids of six identical cards. Pricing: clean comparison of subscription model, historical review and enterprise options, no invented amounts. FAQ: accessible accordion, answer partial payments, existing accounting tools, unallocated money, authorization, currencies and data handling truthfully. Final CTA: compact dark-ink section with one clear action, not a huge empty banner.

About and legal: use a restrained reading layout with readable 65–75 character lines, meaningful headings and navigation anchors for long policies. Contact: two-column explanatory copy and form on desktop, stacked on mobile. Use real field labels, inline errors, and a copy-only action if delivery is not configured. Never disguise copy as send.

## Workspace design

Desktop shell: 232px sidebar, compact top bar with workspace name and actual local session status, flexible content area. Mobile: drawer navigation, no squeezed desktop sidebar. Use page title, short contextual explanation, primary action and relevant filters. Financial tables are the main visual element, not decorative KPI cards. Use sticky headers where useful, right-align amounts, align decimals, display currency code and use meaningful accessible sorting. Mobile tables may scroll horizontally within their own container or switch to labeled rows; no page overflow.

Overview: compact metric strip with explicit unknown states, reconciliation bridge only when data exists, exception summary and next action. Never render a fabricated line chart or misleading zero values. Charts must have labels, units, accessible text equivalents and actual source data. Use patterns or text alongside color.

Matching: split view for invoice and payment records, center or bottom allocation panel, persistent balance summary. Show selected record evidence, remaining amount, validation errors and undo. On mobile use sequential selection and sticky action footer. Exceptions: filterable table and evidence drawer with source references and review decision. Recovery: list of eligible confirmed balances, editable reminder draft, clear review boundary. Reports: clean printable summary and real CSV action. Records: compact upload area with file names, sizes, remove controls and local-only explanation.

Empty states are designed, not placeholders: use a small relevant icon, precise explanation and next action. Example: “No invoices added. Add an invoice to start matching payments.” Avoid large blank chart frames and repeated empty panels. Never show fabricated AI confidence scores, processing percentages or successful connection badges. Status labels must represent actual state.

## Interaction, accessibility and performance

Use 150–220ms transitions for hover, tabs and drawers; animate flow lines only when useful. Respect prefers-reduced-motion. Ensure visible focus, keyboard operation, semantic landmarks, dialog focus management, labels, error announcements, 44px touch targets where practical and WCAG AA contrast. Never rely on color alone. Use responsive SVG and optimized assets; avoid unnecessary image libraries and heavy animation bundles. Keep client components limited to interactive areas. Use skeletons only during real loading.

## Implementation and visual QA

Build reusable Button, Field, Select, StatusLabel, CurrencyAmount, DataTable, EmptyState, EvidenceDrawer, AllocationPanel, ProcessFlow, PageHeader and marketing section primitives. Keep tokens centralized; no arbitrary per-page styling. Test at 360, 390, 768, 1024 and 1440px widths. Verify long company names, large currency amounts, multiple currencies, empty data, keyboard navigation, error states, legal pages and all CTAs. Inspect screenshots or rendered pages, fix overflow and visual imbalance, run production build. No lorem ipsum, fake customers, placeholder contact details, fabricated financial results or unsupported operational claims. A finished frontend is one that communicates the product clearly and behaves honestly within its scope.
