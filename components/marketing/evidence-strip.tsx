const items = [
  {
    title: "Confirmed outstanding",
    body: "A remaining balance a person has verified as still owed. Only this amount is eligible for recovery.",
    icon: "outstanding",
  },
  {
    title: "Received but unallocated",
    body: "Money already in the account or settlement that has not been applied to a sales record.",
    icon: "unallocated",
  },
  {
    title: "Documented adjustments",
    body: "An approved discount, credit or write-off. It explains part of the gap and is not collected.",
    icon: "adjustment",
  },
  {
    title: "Unresolved",
    body: "A difference with no agreed explanation. It stays out of confirmed debt until the evidence is clear.",
    icon: "unresolved",
  },
] as const;

export function EvidenceStrip() {
  return (
    <section aria-labelledby="evidence-heading" className="border-y border-line bg-surface">
      <h2 id="evidence-heading" className="sr-only">
        Four different meanings of a reconciliation gap
      </h2>
      <div className="mx-auto grid w-full max-w-[1240px] sm:grid-cols-2 lg:grid-cols-4">
        {items.map((item, index) => (
          <article key={item.title} className={`px-5 py-5 md:px-6 ${index > 0 ? "border-t border-line sm:border-t-0 lg:border-l" : ""} ${index === 1 ? "sm:border-l" : ""} ${index === 2 ? "sm:border-t lg:border-t-0" : ""} ${index === 3 ? "sm:border-t sm:border-l lg:border-t-0" : ""}`}>
            <div className="flex items-center gap-2">
              <StripIcon name={item.icon} />
              <h3 className="text-sm font-semibold text-ink">{item.title}</h3>
            </div>
            <p className="mt-2 text-sm leading-6 text-secondary">{item.body}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

function StripIcon({ name }: { name: (typeof items)[number]["icon"] }) {
  const common = { width: 18, height: 18, viewBox: "0 0 18 18", fill: "none", "aria-hidden": true as const };
  if (name === "outstanding") {
    return (
      <svg {...common}>
        <circle cx="9" cy="9" r="6.25" stroke="#B42318" strokeWidth="1.5" />
        <path d="M9 5.5v4l2.2 1.4" stroke="#B42318" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    );
  }
  if (name === "unallocated") {
    return (
      <svg {...common}>
        <rect x="2.5" y="4" width="13" height="10" rx="1.5" stroke="#4338CA" strokeWidth="1.5" />
        <path d="M2.5 7.5h13" stroke="#4338CA" strokeWidth="1.5" />
      </svg>
    );
  }
  if (name === "adjustment") {
    return (
      <svg {...common}>
        <path d="M4 13.5h10M5 4.5h8v6H5z" stroke="#946200" strokeWidth="1.5" strokeLinejoin="round" />
      </svg>
    );
  }
  return (
    <svg {...common}>
      <path d="M4 9h10M9 4v10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <circle cx="9" cy="9" r="6.25" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}
