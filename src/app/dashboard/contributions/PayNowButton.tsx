"use client";

import { useState } from "react";
import { CreditCard } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Alert";

export function PayNowButton({
  amount,
  month,
}: {
  amount: number;
  month: string;
}) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onClick() {
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/paystack/initialize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount, month, purpose: "contribution" }),
      });
      const json = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        url?: string;
        message?: string;
      };
      if (!res.ok || !json.ok || !json.url) {
        setError(json.message ?? "Couldn't start the payment.");
        setLoading(false);
        return;
      }
      window.location.href = json.url;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col items-end gap-2">
      <Button onClick={onClick} loading={loading} variant="primary" size="lg">
        <CreditCard size={16} />
        Pay now
      </Button>
      {error && (
        <Alert tone="danger" className="max-w-xs text-xs">
          {error}
        </Alert>
      )}
    </div>
  );
}
