"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Check, X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import type { EventRsvp } from "@/lib/types/database";

export function EventRsvpRow({
  eventId,
  memberId,
  initial,
}: {
  eventId: string;
  memberId: string;
  initial: EventRsvp | null;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [guests, setGuests] = useState(initial?.guests_count ?? 0);
  const [attending, setAttending] = useState(initial?.attending ?? null);

  function save(next: boolean) {
    startTransition(async () => {
      const supabase = createSupabaseBrowserClient();
      await supabase.from("event_rsvps").upsert(
        {
          event_id: eventId,
          member_id: memberId,
          attending: next,
          guests_count: next ? guests : 0,
          responded_at: new Date().toISOString(),
        },
        { onConflict: "event_id,member_id" },
      );
      setAttending(next);
      router.refresh();
    });
  }

  function saveGuests(value: number) {
    setGuests(value);
    startTransition(async () => {
      const supabase = createSupabaseBrowserClient();
      await supabase
        .from("event_rsvps")
        .update({ guests_count: value })
        .eq("event_id", eventId)
        .eq("member_id", memberId);
    });
  }

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-sm text-slate-600">
        {attending === null
          ? "Will you be there?"
          : attending
            ? "You're attending — we can't wait to see you."
            : "You said you can't make it — we'll miss you."}
      </p>
      <div className="flex items-center gap-2">
        <Button
          size="sm"
          variant={attending === true ? "accent" : "outline"}
          onClick={() => save(true)}
          loading={isPending && attending !== true}
        >
          <Check size={14} /> Going
        </Button>
        <Button
          size="sm"
          variant={attending === false ? "danger" : "outline"}
          onClick={() => save(false)}
          loading={isPending && attending !== false}
        >
          <X size={14} /> Can't
        </Button>
        {attending && (
          <div className="ml-2 flex items-center gap-2">
            <label htmlFor={`guests-${eventId}`} className="text-xs text-slate-500">
              Guests
            </label>
            <Input
              id={`guests-${eventId}`}
              type="number"
              min="0"
              max="10"
              value={guests}
              onChange={(e) =>
                saveGuests(Math.max(0, Number(e.target.value) || 0))
              }
              className="h-9 w-20 px-2 text-center"
            />
          </div>
        )}
      </div>
    </div>
  );
}
