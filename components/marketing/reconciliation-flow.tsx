const sources = [
  { title: "Invoices", detail: "Open sales, fees and references.", icon: "invoice", tone: "text-primary bg-indigo-soft" },
  { title: "Bank transactions", detail: "Deposits, transfers and combined payments.", icon: "bank", tone: "text-[#1d4ed8] bg-[#e8efff]" },
  { title: "Settlements", detail: "Payouts, fees and refunds from a channel.", icon: "card", tone: "text-teal bg-teal-soft" },
];

const outcomes = [
  { title: "Matched", detail: "Payment applied to the right record.", tone: "border-teal/30 bg-teal-soft" },
  { title: "Needs review", detail: "A relationship still waiting on evidence.", tone: "border-[#e4d3a8] bg-warning-soft" },
  { title: "Outstanding", detail: "A balance confirmed as still owed.", tone: "border-primary/30 bg-indigo-soft" },
];

export function ReconciliationFlow() {
  return (
    <figure className="rounded-[16px] bg-gradient-to-br from-[#4338CA] via-[#3b4fd8] to-[#2563EB] p-px" aria-labelledby="flow-caption">
      <div className="relative overflow-hidden rounded-[15px] bg-surface">
        <div className="ledger-grid pointer-events-none absolute inset-0 opacity-50" aria-hidden="true" />
        <div className="relative p-4 sm:p-5">
          <figcaption id="flow-caption" className="mb-4 flex items-center justify-between gap-3">
            <span className="text-sm font-semibold text-ink">AI-assisted view of earned, received and owed</span>
            <span className="hidden font-mono text-[11px] text-secondary sm:inline">One currency at a time</span>
          </figcaption>
          <div className="hidden md:grid md:grid-cols-[1fr_64px_160px_64px_1fr] md:items-center md:gap-x-2">
            <ul className="space-y-3">
              {sources.map((item) => (
                <li key={item.title}>
                  <SourceCard title={item.title} detail={item.detail} icon={item.icon} tone={item.tone} />
                </li>
              ))}
            </ul>
            <FlowLinks direction="in" />
            <div className="rounded-2xl border border-primary bg-indigo-soft px-3 py-4 text-center shadow-[0_10px_30px_rgba(67,56,202,0.08)]">
              <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-primary">AI analysis</p>
              <p className="mt-1 text-sm font-semibold text-ink">Reconcile</p>
              <p className="mt-1 text-xs leading-5 text-secondary">Amount, date, reference and payer</p>
            </div>
            <FlowLinks direction="out" />
            <ul className="space-y-3">
              {outcomes.map((item) => (
                <li key={item.title}>
                  <div className={`rounded-xl border px-3 py-2.5 ${item.tone}`}>
                    <p className="text-sm font-semibold text-ink">{item.title}</p>
                    <p className="mt-0.5 text-xs leading-5 text-secondary">{item.detail}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
          <ol className="space-y-4 md:hidden">
            <li>
              <p className="mb-2 text-sm font-semibold">Records</p>
              <ul className="space-y-2">
                {sources.map((item) => (
                  <li key={item.title}>
                    <SourceCard title={item.title} detail={item.detail} icon={item.icon} tone={item.tone} />
                  </li>
                ))}
              </ul>
            </li>
            <li className="rounded-xl border border-primary bg-indigo-soft px-3 py-3">
              <p className="text-sm font-semibold">Reconcile</p>
              <p className="text-sm text-secondary">Amount, date, reference and payer are brought into one position.</p>
            </li>
            <li>
              <p className="mb-2 text-sm font-semibold">What your team can act on</p>
              <ul className="space-y-2">
                {outcomes.map((item) => (
                  <li key={item.title} className={`rounded-xl border px-3 py-2.5 ${item.tone}`}>
                    <p className="text-sm font-semibold text-ink">{item.title}</p>
                    <p className="text-xs leading-5 text-secondary">{item.detail}</p>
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

function SourceCard({ title, detail, icon, tone }: { title: string; detail: string; icon: string; tone: string }) {
  return (
    <div className="flex items-start gap-2.5 rounded-xl border border-line bg-surface px-3 py-2.5">
      <span className={`mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${tone}`} aria-hidden="true">
        <SourceIcon name={icon} />
      </span>
      <span>
        <span className="block text-sm font-semibold text-ink">{title}</span>
        <span className="mt-0.5 block text-xs leading-5 text-secondary">{detail}</span>
      </span>
    </div>
  );
}

function SourceIcon({ name }: { name: string }) {
  if (name === "bank") {
    return (
      <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path d="M2 6.5 8 3l6 3.5" />
        <path d="M3.5 7v5M8 7v5M12.5 7v5M2.5 12.5h11" />
      </svg>
    );
  }
  if (name === "card") {
    return (
      <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.5">
        <rect x="1.5" y="3.5" width="13" height="9" rx="1.5" />
        <path d="M1.5 6.5h13" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M4 2.5h6l2.5 2.5V13.5H4z" />
      <path d="M10 2.5V5h2.5M6 8h4M6 10.5h3" />
    </svg>
  );
}

function FlowLinks({ direction }: { direction: "in" | "out" }) {
  const stroke = direction === "in" ? "#4338CA" : "#087F70";
  return (
    <svg viewBox="0 0 64 220" className="h-[220px] w-16" aria-hidden="true">
      <path d="M4 28 C 32 28, 32 110, 60 110" className="flow-line" fill="none" stroke={stroke} strokeWidth="1.5" />
      <path d="M4 110 H 60" className="flow-line" fill="none" stroke={stroke} strokeWidth="1.5" />
      <path d="M4 192 C 32 192, 32 110, 60 110" className="flow-line" fill="none" stroke={stroke} strokeWidth="1.5" />
    </svg>
  );
}
