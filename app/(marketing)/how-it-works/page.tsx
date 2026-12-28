import Link from "next/link";
import { WaitlistLink } from "@/components/marketing/waitlist-link";
import { pageMetadata } from "@/lib/seo";
import { workflowStages } from "@/lib/content/site";

export const metadata = pageMetadata(
  "How it works",
  "See how Reconvvia’s AI-powered workflow takes financial records from upload through matching, discrepancy review, recovery and ongoing monitoring.",
  "/how-it-works",
);

const container = "mx-auto w-full max-w-[1240px] px-5 md:px-8 lg:px-12";

const tones = [
  "bg-indigo-soft text-primary",
  "bg-info-soft text-info",
  "bg-warning-soft text-warning",
  "bg-teal-soft text-teal",
  "bg-indigo-soft text-primary",
] as const;

export default function HowItWorksPage() {
  return (
    <>
      <header className="border-b border-line">
        <div className={`${container} py-10 md:py-14`}>
          <p className="text-sm font-semibold text-primary">How it works</p>
          <h1 className="mt-2 max-w-3xl font-display text-4xl font-semibold tracking-[-0.02em] md:text-5xl">
            From financial records to AI-powered revenue clarity
          </h1>
          <p className="mt-4 max-w-2xl text-lg leading-8 text-secondary">
            Provide the records. AI helps analyse transactions, uncover discrepancies and support recovery. Your team verifies the balances that matter.
          </p>
        </div>
      </header>

      <section className={`${container} py-12 md:py-16`} aria-labelledby="steps-heading">
        <h2 id="steps-heading" className="sr-only">
          Five steps
        </h2>
        <ol className="grid gap-4">
          {workflowStages.map((stage, index) => (
            <li key={stage.id} className="grid gap-5 rounded-[16px] border border-line bg-surface p-5 md:grid-cols-[88px_1fr_220px] md:items-start md:p-6">
              <div className={`inline-flex h-14 w-14 items-center justify-center rounded-2xl ${tones[index]}`} aria-hidden="true">
                <StepIcon index={index} />
              </div>
              <div>
                <p className="font-mono text-sm text-secondary">Step {index + 1}</p>
                <h3 className="mt-1 font-display text-2xl font-semibold tracking-[-0.02em]">{stage.title}</h3>
                <p className="mt-3 text-[15px] leading-7 text-secondary">{stage.body}</p>
              </div>
              <ul className="space-y-2 rounded-xl border border-line bg-canvas p-4">
                {stage.points.map((point) => (
                  <li key={point} className="flex gap-2 text-sm leading-6 text-ink">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" aria-hidden="true" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      </section>

      <section className="border-t border-line bg-surface py-12 md:py-16">
        <div className={`${container} grid gap-6 lg:grid-cols-2`}>
          <div>
            <h2 className="font-display text-3xl font-semibold tracking-[-0.02em]">Safeguards stay in place</h2>
            <p className="mt-3 text-base leading-7 text-secondary">
              AI recommendations do not turn every gap into debt. Unallocated receipts, documented adjustments, disputed amounts and unresolved discrepancies remain outside recoverable balances until the evidence supports a different classification.
            </p>
          </div>
          <div className="rounded-[14px] border border-line bg-canvas p-5">
            <p className="text-sm font-semibold">Continue in the guest workspace</p>
            <p className="mt-2 text-sm leading-6 text-secondary">
              The guided demo explains the product. The guest workspace lets you explore the same sample records independently. Join the waitlist when you want full access.
            </p>
            <div className="mt-4 flex flex-col gap-3 sm:flex-row">
              <Link href="/demo" className="inline-flex min-h-11 items-center rounded-xl bg-primary px-4 text-sm font-semibold text-on-primary hover:bg-primary-hover">
                Try live demo
              </Link>
              <WaitlistLink className="inline-flex min-h-11 items-center rounded-xl border border-line px-4 text-sm font-semibold">
                Get started
              </WaitlistLink>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

function StepIcon({ index }: { index: number }) {
  const common = { viewBox: "0 0 24 24", className: "h-6 w-6", fill: "none", stroke: "currentColor", strokeWidth: 1.7 };
  if (index === 1) {
    return (
      <svg {...common}>
        <circle cx="11" cy="11" r="6" />
        <path d="m16 16 4 4" strokeLinecap="round" />
      </svg>
    );
  }
  if (index === 2) {
    return (
      <svg {...common}>
        <path d="M5 17V10M10 17V7M15 17v-4M20 17V5" strokeLinecap="round" />
      </svg>
    );
  }
  if (index === 3) {
    return (
      <svg {...common}>
        <path d="M5 12.5 9.5 17 19 7.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  if (index === 4) {
    return (
      <svg {...common}>
        <circle cx="12" cy="12" r="7" />
        <path d="M12 8v4l2.5 1.5" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg {...common}>
      <path d="M7 4h7l4 4v12H7z" />
      <path d="M14 4v4h4M9 13h6M9 16h4" />
    </svg>
  );
}
