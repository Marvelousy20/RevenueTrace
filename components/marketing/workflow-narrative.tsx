import Link from "next/link";
import { container, displayTitle } from "@/lib/layout";

const steps = [
  {
    title: "Bring records together",
    body: "Invoices, payment records and bank transactions enter through the existing sample or import workflow.",
  },
  {
    title: "Find payment relationships",
    body: "References, amounts, dates and available customer relationships are compared to suggest matches.",
  },
  {
    title: "Review and resolve",
    body: "Approve correct matches, allocate partial receipts, inspect duplicates or explain differences.",
  },
  {
    title: "Act on verified results",
    body: "Export reviewed results and start recovery only for balances a person has confirmed.",
  },
] as const;

export function WorkflowNarrative() {
  return (
    <section className="py-16 md:py-24" aria-labelledby="workflow-heading">
      <div className={container}>
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <h2 id="workflow-heading" className={displayTitle}>
              From scattered records to a reconciled position.
            </h2>
            <p className="mt-4 text-lg leading-8 text-secondary">
              AI is designed to propose relationships. Deterministic checks keep allocations inside remaining balances. A person confirms the result.
            </p>
          </div>
          <Link href="/how-it-works" className="text-sm font-semibold text-primary hover:text-primary-hover">
            See how it works
          </Link>
        </div>

        <ol className="relative mt-12 grid gap-8 md:grid-cols-4">
          <span className="pointer-events-none absolute top-4 right-8 left-8 hidden h-px bg-line md:block" aria-hidden="true" />
          {steps.map((step, index) => (
            <li key={step.title} className="relative">
              <span className="relative z-10 inline-flex h-8 w-8 items-center justify-center rounded-full border border-line bg-canvas font-mono text-xs text-primary">
                {index + 1}
              </span>
              <h3 className="mt-4 text-lg font-semibold text-ink">{step.title}</h3>
              <p className="mt-2 text-sm leading-6 text-secondary">{step.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
