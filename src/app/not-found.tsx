import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-6">
      <div className="text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-accent-600">
          We can't find that page
        </p>
        <h1 className="mt-3 font-display text-4xl font-bold text-brand-700 sm:text-5xl">
          Let's get you back home.
        </h1>
        <p className="mx-auto mt-3 max-w-md text-slate-600">
          The page you were looking for has either moved or never existed.
          Don't worry — there's plenty of family right where you started.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Link
            href="/"
            className="inline-flex h-11 items-center rounded-xl bg-brand-600 px-5 text-sm font-semibold text-white shadow-soft hover:bg-brand-700"
          >
            Back to home
          </Link>
          <Link
            href="/dashboard"
            className="inline-flex h-11 items-center rounded-xl border border-brand-200 px-5 text-sm font-medium text-brand-700 hover:bg-brand-50"
          >
            Open dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}
