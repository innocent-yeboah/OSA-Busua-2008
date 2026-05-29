import type { Metadata } from "next";
import Link from "next/link";
import { ForgotForm } from "./ForgotForm";

export const metadata: Metadata = { title: "Reset your password" };

export default function ForgotPasswordPage() {
  return (
    <div>
      <h1 className="font-display text-3xl font-bold text-brand-700">
        Reset your password
      </h1>
      <p className="mt-1.5 text-sm text-slate-600">
        Enter the email on your account and we will send a reset link.
      </p>
      <div className="mt-6">
        <ForgotForm />
      </div>
      <p className="mt-6 text-sm text-slate-600">
        Remembered it?{" "}
        <Link href="/login" className="font-medium text-brand-700 hover:underline">
          Back to sign in
        </Link>
      </p>
    </div>
  );
}
