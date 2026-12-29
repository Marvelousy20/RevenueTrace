import Link from "next/link";

export default function NotFound() {
  return (
    <main id="main" className="mx-auto flex min-h-[70vh] w-full max-w-xl flex-col justify-center px-5">
      <p className="text-sm font-semibold text-primary">404</p>
      <h1 className="mt-3 font-display text-4xl font-medium tracking-[-0.04em]">This page is not on the site.</h1>
      <p className="mt-3 text-base leading-7 text-secondary">The address does not match a published page or a workspace view.</p>
      <div className="mt-6 flex gap-3">
        <Link href="/" className="inline-flex min-h-12 items-center rounded-[12px] bg-primary px-5 text-sm font-semibold text-on-primary">
          Go to the homepage
        </Link>
        <Link href="/demo" className="inline-flex min-h-12 items-center rounded-[12px] border border-line bg-elevated px-5 text-sm font-semibold">
          Try live demo
        </Link>
      </div>
    </main>
  );
}
