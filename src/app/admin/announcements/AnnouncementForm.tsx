"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardHeader } from "@/components/ui/Card";
import { Input, Textarea, Checkbox } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Alert";

export function AnnouncementForm({ authorId }: { authorId: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setSuccess(false);
    setError(null);
    const f = new FormData(e.currentTarget);
    const payload = {
      title: String(f.get("title") ?? "").trim(),
      content: String(f.get("content") ?? "").trim(),
      is_public: !!f.get("is_public"),
      pinned: !!f.get("pinned"),
      send_email: !!f.get("send_email"),
      send_whatsapp: !!f.get("send_whatsapp"),
      author_id: authorId,
    };

    const res = await fetch("/api/announcements", {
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
      setError(json.message ?? "Couldn't post just now.");
      return;
    }
    setSuccess(true);
    (e.target as HTMLFormElement).reset();
    router.refresh();
  }

  return (
    <Card>
      <CardHeader title="Post announcement" />
      {success && (
        <Alert tone="success" className="mb-4">
          Posted. Notifications dispatched.
        </Alert>
      )}
      {error && (
        <Alert tone="danger" className="mb-4">
          {error}
        </Alert>
      )}
      <form onSubmit={onSubmit} className="space-y-4">
        <Input label="Title" name="title" required />
        <Textarea label="Content" name="content" rows={6} required />
        <div className="space-y-2">
          <Checkbox label="Visible to non-members (public site)" name="is_public" />
          <Checkbox label="Pin to the top" name="pinned" />
          <Checkbox
            label="Email every member"
            name="send_email"
            hint="Sends via Resend in the background."
          />
          <Checkbox
            label="Send WhatsApp"
            name="send_whatsapp"
            hint="Uses your configured WhatsApp sender."
          />
        </div>
        <Button type="submit" loading={loading} fullWidth>
          Post announcement
        </Button>
      </form>
    </Card>
  );
}
