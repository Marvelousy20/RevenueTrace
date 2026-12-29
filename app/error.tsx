"use client";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main id="main" className="mx-auto flex min-h-[70vh] w-full max-w-xl flex-col justify-center px-5">
      <p className="text-sm font-semibold text-primary">Something went wrong</p>
      <h1 className="mt-3 font-display text-4xl font-medium tracking-[-0.04em]">This page could not be shown.</h1>
      <p className="mt-3 text-base leading-7 text-secondary">Try again, or return to the homepage. Public pages remain available without an account.</p>
      <button type="button" onClick={reset} className="mt-6 inline-flex min-h-12 w-fit items-center rounded-[12px] bg-primary px-5 text-sm font-semibold text-on-primary">
        Try again
      </button>
    </main>
  );
}
