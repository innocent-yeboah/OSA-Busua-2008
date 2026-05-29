import type { Metadata } from "next";
import { ResetForm } from "./ResetForm";

export const metadata: Metadata = { title: "Choose a new password" };

export default function ResetPasswordPage() {
  return (
    <div>
      <h1 className="font-display text-3xl font-bold text-brand-700">
        Choose a new password
      </h1>
      <p className="mt-1.5 text-sm text-slate-600">
        Pick something memorable — at least 8 characters.
      </p>
      <div className="mt-6">
        <ResetForm />
      </div>
    </div>
  );
}
