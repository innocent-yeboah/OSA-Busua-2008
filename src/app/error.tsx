"use client";

import { useEffect } from "react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // eslint-disable-next-line no-console
    console.error(error);
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-6">
      <div className="max-w-md text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-rose-600">
          Something needs our attention
        </p>
        <h1 className="mt-3 font-display text-3xl font-bold text-brand-700 sm:text-4xl">
          Let's try that again together.
        </h1>
        <p className="mt-3 text-slate-600">
          We hit a small bump on our side. It has been noted. You can retry now,
          or come back in a moment.
        </p>
        <button
          onClick={() => reset()}
          className="mt-6 inline-flex h-11 items-center rounded-xl bg-brand-600 px-5 text-sm font-semibold text-white shadow-soft hover:bg-brand-700"
        >
          Try again
        </button>
      </div>
    </div>
  );
}
