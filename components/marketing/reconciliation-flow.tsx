const sources = [
  { title: "Invoices", detail: "Sales and fee records with a reference and a currency." },
  { title: "Bank transactions", detail: "Transfers and deposits, including combined payments." },
  { title: "Gateway settlements", detail: "Payouts, fees and refunds from a payment channel." },
];

const outcomes = [
  { title: "Matched", detail: "A payment applied to a record.", tone: "border-teal/30 bg-teal-soft" },
  { title: "Needs review", detail: "A relationship that is not yet validated.", tone: "border-[#e4d3a8] bg-warning-soft" },
  { title: "Outstanding", detail: "A balance confirmed as still owed.", tone: "border-line bg-surface" },
];

export function ReconciliationFlow() {
  return (
    <figure className="rounded-[16px] bg-gradient-to-br from-[#4338CA] to-[#2563EB] p-px" aria-labelledby="flow-caption">
      <div className="relative overflow-hidden rounded-[15px] bg-surface">
        <div className="ledger-grid pointer-events-none absolute inset-0 opacity-60" aria-hidden="true" />
        <div className="relative p-4 sm:p-5">
          <figcaption id="flow-caption" className="mb-4 text-sm font-semibold text-ink">
            From source records to a decision
          </figcaption>
          <div className="hidden md:grid md:grid-cols-[1fr_72px_148px_72px_1fr] md:items-center md:gap-x-2">
            <ul className="space-y-3">
              {sources.map((item) => (
                <li key={item.title}>
                  <FlowCard title={item.title} detail={item.detail} />
                </li>
              ))}
            </ul>
            <FlowLinks direction="in" />
            <div className="rounded-xl border border-primary bg-indigo-soft px-3 py-4 text-center">
              <p className="text-sm font-semibold text-ink">Matching</p>
              <p className="mt-1 text-xs leading-5 text-secondary">Amount, date, reference and name</p>
            </div>
            <FlowLinks direction="out" />
            <ul className="space-y-3">
              {outcomes.map((item) => (
                <li key={item.title}>
                  <FlowCard title={item.title} detail={item.detail} className={item.tone} />
                </li>
              ))}
            </ul>
          </div>
          <ol className="space-y-4 md:hidden">
            <li>
              <p className="mb-2 text-sm font-semibold">Sources</p>
              <ul className="space-y-2">
                {sources.map((item) => (
                  <li key={item.title}>
                    <FlowCard title={item.title} detail={item.detail} />
                  </li>
                ))}
              </ul>
            </li>
            <li className="rounded-xl border border-primary bg-indigo-soft px-3 py-3">
              <p className="text-sm font-semibold">Matching</p>
              <p className="text-sm text-secondary">Amount, date, reference and name are compared. Nothing is approved by the diagram.</p>
            </li>
            <li>
              <p className="mb-2 text-sm font-semibold">Outcomes</p>
              <ul className="space-y-2">
                {outcomes.map((item) => (
                  <li key={item.title}>
                    <FlowCard title={item.title} detail={item.detail} className={item.tone} />
                  </li>
                ))}
              </ul>
            </li>
          </ol>
        </div>
      </div>
    </figure>
  );
}

function FlowCard({ title, detail, className = "border-line bg-surface" }: { title: string; detail: string; className?: string }) {
  return (
    <div className={`rounded-xl border px-3 py-2.5 ${className}`}>
      <p className="text-sm font-semibold text-ink">{title}</p>
      <p className="mt-0.5 text-xs leading-5 text-secondary">{detail}</p>
    </div>
  );
}

function FlowLinks({ direction }: { direction: "in" | "out" }) {
  const stroke = direction === "in" ? "#4338CA" : "#087F70";
  return (
    <svg viewBox="0 0 72 220" className="h-[220px] w-[72px]" aria-hidden="true">
      <path d="M4 28 C 36 28, 36 110, 68 110" className="flow-line" fill="none" stroke={stroke} strokeWidth="1.5" />
      <path d="M4 110 H 68" className="flow-line" fill="none" stroke={stroke} strokeWidth="1.5" />
      <path d="M4 192 C 36 192, 36 110, 68 110" className="flow-line" fill="none" stroke={stroke} strokeWidth="1.5" />
    </svg>
  );
}
