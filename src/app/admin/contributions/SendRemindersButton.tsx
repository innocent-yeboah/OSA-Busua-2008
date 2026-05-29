"use client";

import { useState } from "react";
import { Bell } from "lucide-react";
import { Button } from "@/components/ui/Button";

export function SendRemindersButton({ month }: { month: string }) {
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  async function onClick() {
    setLoading(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/admin/contributions/send-reminders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ month }),
      });
      const json = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        sent?: number;
        message?: string;
      };
      if (!res.ok || !json.ok) {
        setFeedback(json.message ?? "Couldn't send reminders.");
      } else {
        setFeedback(`Reminders sent to ${json.sent ?? 0} members.`);
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col items-end gap-2">
      <Button onClick={onClick} loading={loading} variant="primary">
        <Bell size={14} />
        Send reminders for this month
      </Button>
      {feedback && (
        <p className="max-w-xs text-xs text-slate-500">{feedback}</p>
      )}
    </div>
  );
}
