"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useTransition } from "react";
import { Search } from "lucide-react";

export function DirectorySearch({
  initialQuery = "",
}: {
  initialQuery?: string;
}) {
  const router = useRouter();
  const params = useSearchParams();
  const [isPending, startTransition] = useTransition();

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const q = String(new FormData(e.currentTarget).get("q") ?? "").trim();
    const next = new URLSearchParams(params.toString());
    if (q) next.set("q", q);
    else next.delete("q");
    startTransition(() => router.replace(`/dashboard/directory?${next.toString()}`));
  }

  return (
    <form onSubmit={onSubmit} className="relative">
      <Search
        size={16}
        className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
      />
      <input
        name="q"
        defaultValue={initialQuery}
        placeholder="Search by name, business, or hometown…"
        className="h-12 w-full rounded-xl border border-slate-200 bg-white pl-11 pr-28 text-sm shadow-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200"
      />
      <button
        type="submit"
        className="absolute right-2 top-1/2 inline-flex h-9 -translate-y-1/2 items-center rounded-lg bg-brand-600 px-4 text-sm font-medium text-white hover:bg-brand-700"
      >
        {isPending ? "Searching…" : "Search"}
      </button>
    </form>
  );
}
