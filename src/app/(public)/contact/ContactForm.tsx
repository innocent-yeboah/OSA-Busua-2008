"use client";

import { useState } from "react";
import { Send } from "lucide-react";
import { Input, Textarea } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Alert";

export function ContactForm() {
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<"ok" | "error" | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    setResult(null);
    const form = new FormData(e.currentTarget);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(form)),
      });
      const json = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        message?: string;
      };
      if (!res.ok || !json.ok) {
        setResult("error");
        setMessage(json.message ?? "Let's try that again together.");
      } else {
        setResult("ok");
        setMessage("Message received — thank you. We will reply soon.");
        (e.target as HTMLFormElement).reset();
      }
    } catch {
      setResult("error");
      setMessage("Something went wrong on our side. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={onSubmit}
      className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card sm:p-8"
    >
      {result === "ok" && message && <Alert tone="success">{message}</Alert>}
      {result === "error" && message && <Alert tone="danger">{message}</Alert>}

      <div className="mt-2 grid gap-4 sm:grid-cols-2">
        <Input
          label="Your name"
          name="name"
          required
          placeholder="Ama Mensah"
          autoComplete="name"
        />
        <Input
          label="Email"
          name="email"
          type="email"
          required
          placeholder="you@example.com"
          autoComplete="email"
        />
      </div>
      <div className="mt-4">
        <Input
          label="Phone (optional)"
          name="phone"
          placeholder="024 123 4567"
          autoComplete="tel"
        />
      </div>
      <div className="mt-4">
        <Textarea
          label="Message"
          name="message"
          required
          placeholder="Tell us how we can help."
          rows={5}
        />
      </div>
      <div className="mt-5">
        <Button type="submit" loading={submitting} fullWidth>
          <Send size={16} />
          Send message
        </Button>
      </div>
    </form>
  );
}
