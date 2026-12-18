export const enquiryTopics = [
  { id: "general", label: "General enquiries" },
  { id: "sales", label: "Sales" },
  { id: "enterprise", label: "Enterprise integrations" },
  { id: "support", label: "Technical support" },
  { id: "privacy", label: "Privacy" },
] as const;

export type EnquiryTopicId = (typeof enquiryTopics)[number]["id"];

export const workflowStages = [
  {
    id: "records",
    index: "01",
    title: "Bring records together",
    summary: "Business profile, channels, invoices and statements enter one working set.",
    body: "Start with the business, the country or territory, and the reporting currency. Add the invoices, sales records and payments your team is authorised to review. Statement files can be listed beside those rows so the source stays visible.",
    points: ["Business, country and reporting currency", "Invoices, sales and payments", "Statement files kept with their details"],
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
    body: "Recovery starts from a balance a person has confirmed. The draft can become a statement, a reminder, a request for remittance advice, or a note of a payment commitment. Disputed and unclassified amounts stay out of that queue. Sending the statement, and any payment link, stays with your team and your payment provider.",
    points: ["Confirmed balances only", "Editable statement draft", "Disputes held for review"],
  },
  {
    id: "monitor",
    index: "05",
    title: "Monitor continuously",
    summary: "History, alerts and branch performance follow once data can refresh.",
    body: "Keep the reconciliation history, compare branches and channels, and return to the same position as new records arrive. The workspace shows the decisions your team has made and the time of the latest change.",
    points: ["Reconciliation history", "Branch and channel view", "A position your team can return to"],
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
      "Someone authorised to use the underlying records. RevenueTrace can propose a relationship. Checks then test the amount, the currency and whether the pair was already used. A person approves an allocation, an adjustment or a recovery step. A proposal does not become a confirmed balance on its own.",
  },
  {
    id: "currencies",
    question: "How are currencies treated?",
    answer:
      "Each record keeps its own currency. Different currencies are shown separately and are not added together or converted. The reporting currency sets the default for new rows and the order of the overview.",
  },
  {
    id: "data",
    question: "What happens to data entered on this site?",
    answer:
      "Records you add in the workspace stay in this browser until you close the tab or reset the workspace. File contents are not read. A contact enquiry is sent only when a delivery address has been configured. The privacy notice describes the handling in full.",
  },
] as const;

export const principles = [
  {
    title: "Every payment should be traceable",
    body: "An applied amount keeps the invoice, the payment, the currency and the moment the decision was made.",
  },
  {
    title: "Every discrepancy should have an explanation",
    body: "A difference stays open until it is matched, adjusted with a reason, disputed, or left unresolved on purpose.",
  },
  {
    title: "Every recovery should begin with a verified balance",
    body: "A statement or reminder is prepared only after a person confirms that the remaining amount is still owed.",
  },
  {
    title: "Businesses retain control",
    body: "Your team approves what can be allocated, adjusted or followed up. RevenueTrace does not take custody of funds.",
  },
  {
    title: "AI supports accountability",
    body: "A suggested match is there to be checked. It does not replace the person who confirms the balance.",
  },
] as const;
