import Link from "next/link";
import { industries } from "@/lib/content/site";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(
  "Industries",
  "AI-powered reconciliation workflows for wholesale, retail, e-commerce, logistics, education and property management across locations and currencies.",
  "/industries",
);

const container = "mx-auto w-full max-w-[1240px] px-5 md:px-8 lg:px-12";

export default function IndustriesPage() {
  return (
    <>
      <header className="border-b border-line">
        <div className={`${container} py-10 md:py-14`}>
          <p className="text-sm font-semibold text-primary">Industries</p>
          <h1 className="mt-2 max-w-3xl font-display text-4xl font-semibold tracking-[-0.02em] md:text-5xl">
            Built for volume, branches and awkward references
          </h1>
          <p className="mt-4 max-w-2xl text-lg leading-8 text-secondary">
            These are operating patterns Reconvvia’s AI-powered platform is designed to handle, across countries, branches and currencies. Bank, gateway and accounting connections are agreed with you before they are used.
          </p>
          <Link href="/demo" className="mt-6 inline-flex min-h-11 items-center rounded-xl bg-primary px-4 text-sm font-semibold text-on-primary hover:bg-primary-hover">
            Try live demo
          </Link>
        </div>
      </header>
      <div className={container}>
        {industries.map((industry, index) => (
          <article id={industry.id} key={industry.id} className="grid gap-6 border-b border-line py-10 md:grid-cols-12 md:py-12">
            <div className={`md:col-span-4 ${index % 2 === 1 ? "md:order-2" : ""}`}>
              <IndustryIcon id={industry.id} />
              <h2 className="mt-4 font-display text-3xl font-semibold tracking-[-0.02em]">{industry.title}</h2>
            </div>
            <div className={`md:col-span-8 ${index % 2 === 1 ? "md:order-1" : ""}`}>
              <p className="text-lg leading-8 text-ink">{industry.problem}</p>
              <ol className="mt-5 space-y-3">
                {industry.steps.map((step, stepIndex) => (
                  <li key={step} className="grid grid-cols-[2rem_1fr] gap-3 text-sm leading-6 text-secondary">
                    <span className="font-mono text-primary">0{stepIndex + 1}</span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            </div>
          </article>
        ))}
      </div>
    </>
  );
}

function IndustryIcon({ id }: { id: string }) {
  const common = { width: 36, height: 36, viewBox: "0 0 36 36", fill: "none", "aria-hidden": true as const };
  if (id === "wholesale") {
    return (
      <svg {...common}>
        <path d="M6 14h24v14H6zM8 14l4-7h12l4 7" stroke="currentColor" strokeWidth="1.6" />
        <path d="M6 20h24" stroke="#4338CA" strokeWidth="1.6" />
      </svg>
    );
  }
  if (id === "retail") {
    return (
      <svg {...common}>
        <path d="M7 15h22v13H7zM10 15V9h16v6" stroke="currentColor" strokeWidth="1.6" />
        <path d="M14 22h8" stroke="#087F70" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    );
  }
  if (id === "ecommerce") {
    return (
      <svg {...common}>
        <rect x="6" y="8" width="24" height="16" rx="2" stroke="currentColor" strokeWidth="1.6" />
        <path d="M6 13h24M12 21h6" stroke="#4338CA" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    );
  }
  if (id === "logistics") {
    return (
      <svg {...common}>
        <path d="M5 22h18V12H5zM23 16h5l3 4v2h-8" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
        <circle cx="11" cy="24.5" r="1.6" stroke="#087F70" />
        <circle cx="25" cy="24.5" r="1.6" stroke="#087F70" />
      </svg>
    );
  }
  if (id === "education") {
    return (
      <svg {...common}>
        <path d="M6 15l12-6 12 6-12 6-12-6z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
        <path d="M12 18v5c3 2 9 2 12 0v-5" stroke="#4338CA" strokeWidth="1.6" />
      </svg>
    );
  }
  return (
    <svg {...common}>
      <path d="M8 28V14l10-6 10 6v14" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M15 28v-7h6v7" stroke="#087F70" strokeWidth="1.6" />
    </svg>
  );
}
