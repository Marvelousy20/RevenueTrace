import Link from "next/link";

export default function NotFound() {
  return (
    <main id="main" className="mx-auto flex min-h-[70vh] w-full max-w-xl flex-col justify-center px-5">
      <p className="text-sm font-semibold text-primary">404</p>
      <h1 className="mt-2 font-display text-4xl font-semibold tracking-[-0.02em]">This page is not on the site.</h1>
      <p className="mt-3 text-base leading-7 text-secondary">The address does not match a published page or a workspace view.</p>
      <div className="mt-6 flex gap-3">
        <Link href="/" className="inline-flex min-h-11 items-center rounded-xl bg-primary px-4 text-sm font-semibold text-white">
          Go to the homepage
        </Link>
        <Link href="/workspace" className="inline-flex min-h-11 items-center rounded-xl border border-line bg-surface px-4 text-sm font-semibold">
          Open the workspace
        </Link>
      </div>
    </main>
  );
}
