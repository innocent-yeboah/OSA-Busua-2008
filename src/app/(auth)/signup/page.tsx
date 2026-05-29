import type { Metadata } from "next";
import Link from "next/link";
import { SignupForm } from "./SignupForm";

export const metadata: Metadata = { title: "Create your account" };

export default function SignupPage() {
  return (
    <div>
      <h1 className="font-display text-3xl font-bold text-brand-700">
        Join the family
      </h1>
      <p className="mt-1.5 text-sm text-slate-600">
        Membership is open to every Year Group 2008 alum of Busua D/A JSS.
      </p>

      <div className="mt-6">
        <SignupForm />
      </div>

      <p className="mt-6 text-sm text-slate-600">
        Already a member?{" "}
        <Link href="/login" className="font-medium text-brand-700 hover:underline">
          Sign in
        </Link>
      </p>
    </div>
  );
}
