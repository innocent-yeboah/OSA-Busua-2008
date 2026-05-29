"use client";

import { useTransition, useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardHeader } from "@/components/ui/Card";
import { Input, Textarea, Select, Checkbox } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Alert";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

const eventTypes = [
  { value: "annual_get_together", label: "Annual get-together" },
  { value: "meeting", label: "Meeting" },
  { value: "special", label: "Special" },
  { value: "other", label: "Other" },
];

export function EventForm() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSuccess(false);
    setError(null);
    const f = new FormData(e.currentTarget);
    const payload = {
      title: String(f.get("title") ?? "").trim(),
      description: String(f.get("description") ?? "").trim() || null,
      event_type: String(f.get("event_type") ?? "other"),
      event_date: String(f.get("event_date") ?? ""),
      event_time: String(f.get("event_time") ?? "") || null,
      location: String(f.get("location") ?? "").trim() || null,
      budget: f.get("budget") ? Number(f.get("budget")) : null,
      is_public: !!f.get("is_public"),
    };

    startTransition(async () => {
      const supabase = createSupabaseBrowserClient();
      const { error: err } = await supabase.from("events").insert(payload);
      if (err) {
        setError(err.message);
        return;
      }
      setSuccess(true);
      (e.target as HTMLFormElement).reset();
      router.refresh();
    });
  }

  return (
    <Card>
      <CardHeader title="Create event" />
      {success && (
        <Alert tone="success" className="mb-4">
          Event saved.
        </Alert>
      )}
      {error && (
        <Alert tone="danger" className="mb-4">
          {error}
        </Alert>
      )}
      <form onSubmit={onSubmit} className="space-y-4">
        <Input label="Title" name="title" required />
        <Select label="Type" name="event_type" required>
          {eventTypes.map((t) => (
            <option key={t.value} value={t.value}>
              {t.label}
            </option>
          ))}
        </Select>
        <div className="grid gap-3 sm:grid-cols-2">
          <Input label="Date" name="event_date" type="date" required />
          <Input label="Time" name="event_time" type="time" />
        </div>
        <Input label="Location" name="location" />
        <Input
          label="Budget (GH₵)"
          name="budget"
          type="number"
          min="0"
          step="0.01"
        />
        <Textarea label="Description" name="description" rows={3} />
        <Checkbox
          name="is_public"
          label="Visible on public site"
          defaultChecked
        />
        <Button type="submit" loading={isPending} fullWidth>
          Save event
        </Button>
      </form>
    </Card>
  );
}
