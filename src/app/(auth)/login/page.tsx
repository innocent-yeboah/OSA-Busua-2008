import type { Metadata } from "next";
import Link from "next/link";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "Sign in" };

export default function LoginPage({
  searchParams,
}: {
  searchParams: { next?: string; verified?: string };
}) {
  return (
    <div>
      <h1 className="font-display text-3xl font-bold text-brand-700">
        Welcome back
      </h1>
      <p className="mt-1.5 text-sm text-slate-600">
        Sign in to your member portal.
      </p>

      {searchParams.verified === "1" && (
        <div className="mt-4 rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-800 ring-1 ring-inset ring-emerald-200">
          Your email is verified — please sign in.
        </div>
      )}

      <div className="mt-6">
        <LoginForm next={searchParams.next} />
      </div>

      <p className="mt-6 text-sm text-slate-600">
        New to the family?{" "}
        <Link
          href={
            searchParams.next
              ? `/signup?next=${encodeURIComponent(searchParams.next)}`
              : "/signup"
          }
          className="font-medium text-brand-700 hover:underline"
        >
          Create your account
        </Link>
      </p>
    </div>
  );
}
