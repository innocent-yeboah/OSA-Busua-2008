"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Alert";

export function SignupForm() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setLoading(true);

    const form = new FormData(e.currentTarget);
    const payload = {
      fullName: String(form.get("fullName") ?? "").trim(),
      email: String(form.get("email") ?? "").trim().toLowerCase(),
      phone: String(form.get("phone") ?? "").trim(),
      password: String(form.get("password") ?? ""),
    };

    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        message?: string;
        needsVerification?: boolean;
      };
      if (!res.ok || !json.ok) {
        setError(json.message ?? "We couldn't create your account just now.");
        return;
      }
      if (json.needsVerification) {
        setSuccess(
          "Check your inbox — we sent a verification link. Once you confirm it, you can sign in.",
        );
        return;
      }
      router.replace("/dashboard");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  if (success) {
    return (
      <Alert tone="success" title="Almost there">
        {success}
      </Alert>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      {error && <Alert tone="danger">{error}</Alert>}
      <Input
        label="Full name"
        name="fullName"
        required
        autoComplete="name"
        placeholder="Kwame Asante"
      />
      <Input
        label="Email"
        name="email"
        type="email"
        required
        autoComplete="email"
        placeholder="you@example.com"
      />
      <Input
        label="Phone (WhatsApp)"
        name="phone"
        type="tel"
        required
        autoComplete="tel"
        placeholder="024 123 4567"
        hint="Used for monthly reminders and welfare updates."
      />
      <Input
        label="Choose a password"
        name="password"
        type="password"
        required
        minLength={8}
        autoComplete="new-password"
        placeholder="At least 8 characters"
      />
      <p className="text-xs text-slate-500">
        By joining you agree to abide by the Association bylaws. Your privacy
        controls live inside your profile — you decide what other members see.
      </p>
      <Button type="submit" loading={loading} fullWidth size="lg">
        Create my account
      </Button>
    </form>
  );
}
