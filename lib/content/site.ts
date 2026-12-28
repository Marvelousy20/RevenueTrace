export const enquiryTopics = [
  { id: "general", label: "General enquiries" },
  { id: "sales", label: "Sales" },
  { id: "enterprise", label: "Enterprise integrations" },
  { id: "support", label: "Technical support" },
  { id: "privacy", label: "Privacy" },
  { id: "waitlist", label: "Waitlist" },
] as const;

export type EnquiryTopicId = (typeof enquiryTopics)[number]["id"];

export const workflowStages = [
  {
    id: "records",
    index: "01",
    title: "Upload your financial records",
    summary: "Bring invoices, bank statements, sales records and gateway settlements together.",
    body: "Bring together invoices, bank statements, sales records and payment gateway settlements in one place. Reconvvia uses those records to understand what was earned, what arrived and what still needs attention.",
    points: ["Invoices and sales records", "Bank statements and receipts", "Payment gateway settlements"],
  },
  {
    id: "match",
    index: "02",
    title: "Let AI analyse your transactions",
    summary: "AI examines references, amounts, dates and customer relationships.",
    body: "AI examines payment references, amounts, dates and customer relationships to identify potential matches across financial records. Partial payments, combined transfers and instalments stay visible as relationships to review.",
    points: ["Intelligent transaction matching", "Partial and combined payments", "Name and reference variations"],
  },
  {
    id: "investigate",
    index: "03",
    title: "Uncover revenue discrepancies",
    summary: "Unmatched payments, missing collections and outstanding invoices come into view.",
    body: "Identify unmatched payments, missing collections, outstanding invoices and inconsistencies that require attention. Unallocated receipts, documented adjustments, disputed amounts and unresolved differences stay separate from recoverable debt.",
    points: ["Unallocated payments", "Outstanding invoices", "Revenue leakage signals"],
  },
  {
    id: "recover",
    index: "04",
    title: "Recover outstanding revenue",
    summary: "Verified balances become recovery priorities and professional follow-ups.",
    body: "Review verified outstanding balances, prioritise recovery opportunities and prepare professional customer payment follow-ups. A recommendation does not become a collection step until a person confirms the balance.",
    points: ["Verified balances only", "Recovery recommendations", "Human approval before follow-up"],
  },
  {
    id: "monitor",
    index: "05",
    title: "Stay ahead of revenue leakage",
    summary: "Monitor performance and recurring discrepancies over time.",
    body: "Monitor revenue performance, understand recurring discrepancies and gain greater visibility into your financial operations. Continuous review helps your team see where collections, allocations and outstanding balances are changing.",
    points: ["Revenue monitoring", "Recurring discrepancy patterns", "Financial reporting and insights"],
  },
] as const;

export const industries = [
  {
    id: "wholesale",
    title: "Wholesale distribution",
    problem: "Customers settle several invoices in one transfer, or spread one invoice across instalments, often from an account name that does not match the customer record.",
    steps: [
      "AI compares transfers, invoice remainders and customer payment patterns to identify likely relationships.",
      "A combined payment can be applied across the invoices it covers, and instalments can reduce one invoice over time.",
      "A payer-name mismatch stays in review until someone confirms it. Unmatched cash is not treated as a new debt.",
    ],
  },
  {
    id: "retail",
    title: "Retail and multi-branch trade",
    problem: "Branch deposits, card settlements and till records arrive on different days and rarely share one reference.",
    steps: [
      "Branch deposits and channel settlements are reviewed against the sales they are meant to clear.",
      "AI helps identify partial deposits and delayed settlements that would otherwise look like missing revenue.",
      "A missing settlement is treated as unresolved cash, not as confirmed outstanding sales.",
    ],
  },
  {
    id: "ecommerce",
    title: "E-commerce",
    problem: "Gateway payouts batch many orders, then refunds and fees change the amount that reaches the bank.",
    steps: [
      "Orders, gateway settlements and bank receipts are brought into one reconciliation view.",
      "AI helps relate a payout to the orders it contains, while approved fees remain documented adjustments.",
      "Refunds that do not yet tie to an order stay unresolved until the evidence is complete.",
    ],
  },
  {
    id: "logistics",
    title: "Logistics",
    problem: "A customer pays against a load, a delivery note or a house reference that is not the invoice number.",
    steps: [
      "Delivery references and invoice details are compared so inconsistent payment narratives can be reviewed.",
      "AI can suggest a relationship from the delivery reference, then only a validated amount is allocated.",
      "If proof of delivery and the invoice disagree, the difference stays unresolved or disputed.",
    ],
  },
  {
    id: "education",
    title: "Education",
    problem: "Fees are billed once and collected in instalments, sometimes by a sponsor whose name differs from the student account.",
    steps: [
      "Fee records and instalment receipts are reviewed together so remaining balances stay visible.",
      "AI helps identify sponsor payments and split collections that do not share the student name.",
      "A reminder is prepared only after the outstanding balance is confirmed. Unidentified cash stays unallocated.",
    ],
  },
  {
    id: "property",
    title: "Property management",
    problem: "Tenants pay rent, service charges and arrears in combinations that a single bank narrative does not explain.",
    steps: [
      "Rent, service charges and arrears are kept distinct so a combined transfer can be understood.",
      "AI helps separate the explained portion of a payment from cash that still needs review.",
      "A follow-up is prepared only for the portion classified as confirmed outstanding.",
    ],
  },
] as const;

export const faqs = [
  {
    id: "ai",
    question: "How does AI help with reconciliation?",
    answer:
      "Reconvvia is an AI-powered revenue reconciliation and recovery platform. AI is designed to examine payment references, amounts, dates and customer relationships, then surface likely matches, unallocated payments and discrepancies. Your team still verifies the figures before a balance is treated as outstanding.",
  },
  {
    id: "partial",
    question: "How are partial payments handled?",
    answer:
      "A partial payment is applied to the invoice and leaves the unpaid remainder visible. One payment can cover several invoices, and several payments can reduce one invoice. An amount cannot exceed either remaining balance.",
  },
  {
    id: "accounting",
    question: "Does this replace our accounting system?",
    answer:
      "No. Reconvvia is an AI-powered reconciliation and recovery platform. It is not a general ledger, a bank, a payment processor or a debt collection agency. Your accounting system can remain the book of record while Reconvvia helps explain what was earned, received and genuinely still owed.",
  },
  {
    id: "unallocated",
    question: "What is an unallocated payment?",
    answer:
      "It is money already received that has not been applied to a sales record. It is not an additional amount the customer owes. Unallocated receipts, documented adjustments, disputed amounts and unresolved discrepancies are not classified as recoverable debt.",
  },
  {
    id: "authority",
    question: "Who can approve a balance or a collection step?",
    answer:
      "Someone authorised to use the underlying records. AI can recommend a relationship or a recovery priority. A person approves an allocation, an adjustment or a follow-up. A recommendation does not become a confirmed balance on its own.",
  },
  {
    id: "pricing",
    question: "How do the plans work?",
    answer:
      "Essentials is $49 per month, Growth is $149 per month, and Enterprise is custom priced. Annual billing saves 20%. Join the waitlist to request full product access. Commercial onboarding is confirmed through a sales enquiry. This website does not take card payments.",
  },
  {
    id: "access",
    question: "How do I try Reconvvia before joining?",
    answer:
      "Open the guided demo to walk through Northline Trading, a fictional business with labelled sample invoices, bank transactions and settlements. Or open the guest workspace to explore the same product independently. Full access for your own records is requested through the waitlist.",
  },
  {
    id: "data",
    question: "What happens to data entered on this site?",
    answer:
      "The guest workspace and guided demo use labelled sample records stored in this browser session. They do not import your financial files or keep a permanent customer account. Waitlist and contact enquiries are sent to the published email address. The privacy notice describes the handling in full.",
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
    body: "Your team approves what can be allocated, adjusted or followed up. Reconvvia does not take custody of funds.",
  },
  {
    title: "AI supports informed decisions",
    body: "AI is designed to surface matches, discrepancies and recovery priorities. It does not replace the person who confirms the balance.",
  },
] as const;

export const platformCapabilities = [
  {
    title: "AI-powered payment reconciliation",
    body: "Bring invoices, bank transactions and payment records into one working position so finance teams spend less time assembling the picture by hand.",
  },
  {
    title: "Intelligent transaction matching",
    body: "AI examines references, amounts, dates and customer relationships to identify likely matches, including partial payments and combined transfers.",
  },
  {
    title: "Revenue leakage detection",
    body: "Surface unmatched payments, missing collections and unexplained differences before they become accepted losses or delayed cash.",
  },
  {
    title: "Outstanding revenue management",
    body: "See which invoices remain unpaid, what has already arrived and which balances are genuinely still owed.",
  },
  {
    title: "AI-assisted recovery workflows",
    body: "Prioritise verified outstanding balances and prepare professional follow-ups only after a person confirms the amount.",
  },
  {
    title: "Financial intelligence and reporting",
    body: "Give finance teams a clearer view of collections, discrepancies and outstanding revenue so decisions rest on a current position.",
  },
] as const;
