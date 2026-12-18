export const enquiryTopics = [
  { id: "product", label: "Product enquiries" },
  { id: "historical", label: "Historical reconciliation" },
  { id: "enterprise", label: "Enterprise integrations" },
  { id: "privacy", label: "Privacy" },
  { id: "support", label: "Support" },
] as const;

export type EnquiryTopicId = (typeof enquiryTopics)[number]["id"];

export const workflowStages = [
  {
    id: "records",
    index: "01",
    title: "Bring records together",
    summary: "Business profile, channels, invoices and statements enter one working set.",
    body: "Start with the business profile, the accounts and channels you are authorised to review, and the invoice and statement files you choose locally. A later release can extract those files into standardised records. This build keeps the file metadata and the rows you enter yourself.",
    points: ["Business, country and reporting currency", "Invoice, sales and payment rows", "Statement files inspected locally, not uploaded"],
  },
  {
    id: "match",
    index: "02",
    title: "Match transactions",
    summary: "Amounts, dates, references, names and prior patterns are compared.",
    body: "Matching compares an amount, a date, a reference, a name and the history of how that customer usually pays. Partial payments, one transfer covering several invoices, and several instalments against one invoice are explicit allocations. Low-confidence cases stay visible instead of being forced into a match.",
    points: ["One-to-one, one-to-many and many-to-one", "Same-currency validation", "Duplicates and over-allocation rejected"],
  },
  {
    id: "investigate",
    index: "03",
    title: "Investigate discrepancies",
    summary: "Open items are separated into four different financial meanings.",
    body: "A gap between recorded sales and recognised collections is not automatically money still owed. The review separates confirmed outstanding balances, receipts that arrived but are not yet allocated, documented adjustments, and differences that still have no explanation.",
    points: ["Confirmed outstanding", "Received but unallocated", "Approved adjustments", "Unresolved differences"],
  },
  {
    id: "recover",
    index: "04",
    title: "Recover revenue",
    summary: "Only a verified balance can move into a follow-up draft.",
    body: "Recovery starts from a balance a person has confirmed. The draft can become a statement, a reminder, a request for a remittance advice, or a note of a payment commitment. Disputes and unclassified amounts stay out of that queue. Payment links and sending sit with the business and its payment provider, outside this frontend.",
    points: ["Confirmed balances only", "Editable statement draft", "Disputes held for review"],
  },
  {
    id: "monitor",
    index: "05",
    title: "Monitor continuously",
    summary: "History, alerts and branch performance follow once data can refresh.",
    body: "A connected release can refresh the position as authorised data arrives, keep the reconciliation history, and compare branches and channels. This workspace records the decisions made in the current browser session and the time of the latest local change.",
    points: ["Reconciliation history", "Branch and channel view", "No live feed in this build"],
  },
] as const;

export const industries = [
  {
    id: "wholesale",
    title: "Wholesale distribution",
    problem: "Customers settle several invoices in one transfer, or spread one invoice across instalments, often from an account name that does not match the customer record.",
    steps: [
      "Enter each open invoice and each incoming transfer as its own record, with its currency and reference.",
      "Allocate one transfer across the invoices it covers, or apply successive instalments to a single invoice.",
      "Leave a payer-name mismatch in review until someone confirms the relationship. Do not treat the unmatched cash as a new debt.",
    ],
  },
  {
    id: "retail",
    title: "Retail and multi-branch trade",
    problem: "Branch deposits, card settlements and till records arrive on different days and rarely share one reference.",
    steps: [
      "Tag each deposit or settlement with its branch and channel.",
      "Match the settlement total to the sales it is meant to clear, including partial deposits.",
      "Record a missing settlement as an unresolved cash item, not as confirmed outstanding sales.",
    ],
  },
  {
    id: "ecommerce",
    title: "E-commerce",
    problem: "Gateway payouts batch many orders, then refunds and fees change the amount that reaches the bank.",
    steps: [
      "Keep the order or invoice, the gateway settlement and the bank receipt as separate records.",
      "Allocate the payout across the orders it contains and record approved fees as adjustments.",
      "Hold refunds that do not yet tie to an order as unresolved until the evidence is complete.",
    ],
  },
  {
    id: "logistics",
    title: "Logistics",
    problem: "A customer pays against a load, a delivery note or a house reference that is not the invoice number.",
    steps: [
      "Store the delivery reference beside the invoice it supports.",
      "Match the payment using the delivery reference as evidence, then allocate only the validated amount.",
      "If the proof of delivery and the invoice disagree, mark the difference unresolved or disputed.",
    ],
  },
  {
    id: "education",
    title: "Education",
    problem: "Fees are billed once and collected in instalments, sometimes by a sponsor whose name differs from the student account.",
    steps: [
      "Enter the fee record and each instalment receipt separately.",
      "Allocate each receipt to the fee and keep the remaining balance visible.",
      "Confirm the outstanding balance before any reminder. A sponsor payment that cannot be identified stays unallocated.",
    ],
  },
  {
    id: "property",
    title: "Property management",
    problem: "Tenants pay rent, service charges and arrears in combinations that a single bank narrative does not explain.",
    steps: [
      "Separate rent and service-charge records so a combined transfer can be split.",
      "Allocate the explained portion and leave the residue unallocated or unresolved.",
      "Send a follow-up draft only for the portion classified as confirmed outstanding.",
    ],
  },
] as const;

export const faqs = [
  {
    id: "partial",
    question: "How are partial payments handled?",
    answer:
      "A partial payment is an allocation, not a new invoice and not a write-off. You enter the amount to apply, and the invoice keeps the unpaid remainder. One payment can be split across several invoices. Several payments can be applied to one invoice. The workspace rejects an amount above either remaining balance.",
  },
  {
    id: "accounting",
    question: "Does this replace our accounting system?",
    answer:
      "No. RevenueTrace is a reconciliation and recovery layer. It is not a general ledger, a bank, a payment processor or a debt purchaser. Invoices and journals can stay in the accounting system you already use. The workspace explains which cash has been applied, which balance is still outstanding, and which difference is still open.",
  },
  {
    id: "unallocated",
    question: "What is an unallocated payment?",
    answer:
      "It is money already received that has not been applied to a sales record. It is not an additional amount the customer owes. Allocating it increases recognised collections. It becomes verified new recovery only when the payment was entered as new cash, not when an older receipt is identified and matched.",
  },
  {
    id: "authority",
    question: "Who can approve a balance or a collection step?",
    answer:
      "A person who is authorised to use the underlying records. The product model is that software may propose a relationship, deterministic checks test the amount, currency and duplicates, and a person approves what can be adjusted or collected. This frontend has no accounts, roles or connected approval service. Every classification and allocation is a manual decision in the browser session.",
  },
  {
    id: "currencies",
    question: "How are currencies treated?",
    answer:
      "Each record keeps its ISO currency code. Amounts are validated in minor units, so a dollar-and-cent currency cannot be over-allocated by a rounding error. Different currencies are never added together, and this build does not convert them. Choose a reporting currency for the workspace; it sets the default for new rows and the order of the overview.",
  },
  {
    id: "data",
    question: "What happens to data entered on this site?",
    answer:
      "Workspace records stay in session storage in this browser tab. Closing the tab or resetting the workspace clears them. File contents are not read or stored. The contact form copies an enquiry to the clipboard and does not send it. No reconciliation model, bank or payment service is contacted.",
  },
] as const;

export const pricingPlans = [
  {
    id: "essentials",
    name: "Essentials",
    basis: "Transaction-volume subscription",
    summary: "One reporting entity reconciling invoices, sales records and incoming payments.",
    covers: [
      "A single-entity reconciliation workflow",
      "Partial payments, combined transfers and instalments",
      "Exception review with the source record attached",
      "Recovery drafts limited to confirmed balances",
    ],
  },
  {
    id: "growth",
    name: "Growth",
    basis: "Transaction-volume subscription with multi-branch monitoring",
    summary: "Several branches or locations, with the same controls over matching and recovery.",
    covers: [
      "Branch-level records inside one workspace",
      "Bank, gateway and local deposit channels kept distinct",
      "A position that can be filtered by branch and period",
      "The same rule that unverified gaps are not collected",
    ],
  },
  {
    id: "enterprise",
    name: "Enterprise",
    basis: "Scoped integrations and an agreed operating model",
    summary: "Organisations that need authorised read-only connections and a defined operating scope.",
    covers: [
      "Read-only connections agreed per system, when that release exists",
      "Entities, channels and historical periods defined before work starts",
      "Permissions for the people allowed to approve a balance",
      "Commercial terms agreed before any paid use",
    ],
  },
] as const;

export const principles = [
  {
    title: "Trace the payment",
    body: "Every applied amount keeps the invoice, the payment, the currency and the time of the manual decision.",
  },
  {
    title: "Explain the difference",
    body: "A discrepancy stays open until it is matched, adjusted with a reason, disputed, or left unresolved on purpose.",
  },
  {
    title: "Recover a verified balance",
    body: "A reminder is available only after a person classifies the remaining amount as confirmed outstanding.",
  },
  {
    title: "Keep authority with the business",
    body: "The platform does not take custody of funds, replace the ledger, or send a demand on its own.",
  },
] as const;
