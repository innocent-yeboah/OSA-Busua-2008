"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardHeader } from "@/components/ui/Card";
import { Input, Textarea, Select } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Alert";

const types = [
  { value: "childbirth", label: "Childbirth" },
  { value: "naming", label: "Naming ceremony" },
  { value: "wedding", label: "Wedding" },
  { value: "funeral", label: "Funeral" },
  { value: "illness", label: "Illness" },
  { value: "accident", label: "Accident" },
  { value: "emergency", label: "Emergency" },
  { value: "other", label: "Other" },
];

export function WelfareRequestForm() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setSuccess(false);
    setLoading(true);
    const f = new FormData(e.currentTarget);
    const payload = {
      request_type: f.get("request_type"),
      title: f.get("title"),
      description: f.get("description"),
      amount_requested: f.get("amount_requested") || null,
      beneficiary_name: f.get("beneficiary_name") || null,
      event_date: f.get("event_date") || null,
    };

    const res = await fetch("/api/welfare", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const json = (await res.json().catch(() => ({}))) as {
      ok?: boolean;
      message?: string;
    };
    setLoading(false);
    if (!res.ok || !json.ok) {
      setError(json.message ?? "Couldn't submit just now.");
      return;
    }
    setSuccess(true);
    (e.target as HTMLFormElement).reset();
    router.refresh();
  }

  return (
    <Card>
      <CardHeader
        title="Submit a request"
        description="Share with dignity — only the executive sees personal details."
      />
      {success && (
        <Alert tone="success" className="mb-4">
          Request received — we'll be in touch shortly.
        </Alert>
      )}
      {error && (
        <Alert tone="danger" className="mb-4">
          {error}
        </Alert>
      )}
      <form onSubmit={onSubmit} className="space-y-4">
        <Select label="Type of welfare" name="request_type" required>
          {types.map((t) => (
            <option key={t.value} value={t.value}>
              {t.label}
            </option>
          ))}
        </Select>
        <Input
          label="Short title"
          name="title"
          required
          placeholder="e.g. Father's funeral support"
        />
        <Textarea
          label="What happened"
          name="description"
          required
          rows={4}
          placeholder="A few sentences. We treat every word with care."
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Amount requested (GH₵)"
            name="amount_requested"
            type="number"
            min="0"
            step="0.01"
            placeholder="Optional"
          />
          <Input
            label="Event date"
            name="event_date"
            type="date"
            hint="If applicable."
          />
        </div>
        <Input
          label="Beneficiary (if not yourself)"
          name="beneficiary_name"
          placeholder="Optional"
        />
        <Button type="submit" loading={loading} fullWidth size="lg">
          Submit request
        </Button>
      </form>
    </Card>
  );
}
