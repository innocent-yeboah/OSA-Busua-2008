import { CalendarDays } from "lucide-react";
import { requireMember } from "@/lib/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { Card, CardHeader } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { PageHeader } from "@/components/layout/PageHeader";
import { EmptyState } from "@/components/ui/EmptyState";
import { EventRsvpRow } from "./EventRsvpRow";
import { formatDate, formatCedi } from "@/lib/utils";
import type { EventRow, EventRsvp } from "@/lib/types/database";

export const dynamic = "force-dynamic";

export default async function MemberEventsPage() {
  const member = await requireMember();
  const supabase = createSupabaseServerClient();
  const today = new Date().toISOString().slice(0, 10);

  const [eventsRes, rsvpsRes] = await Promise.all([
    supabase
      .from("events")
      .select("*")
      .gte("event_date", today)
      .order("event_date", { ascending: true }),
    supabase
      .from("event_rsvps")
      .select("*")
      .eq("member_id", member.id),
  ]);

  const events = (eventsRes.data ?? []) as EventRow[];
  const rsvps = (rsvpsRes.data ?? []) as EventRsvp[];
  const rsvpByEvent = new Map(rsvps.map((r) => [r.event_id, r]));

  return (
    <>
      <PageHeader
        title="Events"
        description="RSVP so the organisers can plan well."
      />

      {events.length === 0 ? (
        <EmptyState
          icon={<CalendarDays size={18} />}
          title="No upcoming events"
          description="When the next gathering is scheduled, you'll see it here."
        />
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {events.map((e) => (
            <Card key={e.id}>
              <div className="flex items-center justify-between">
                <Badge tone="brand">
                  {e.event_type.replaceAll("_", " ")}
                </Badge>
                <span className="text-sm font-medium text-brand-700">
                  {formatDate(e.event_date)}
                  {e.event_time ? ` · ${e.event_time}` : ""}
                </span>
              </div>
              <h2 className="mt-3 font-display text-xl font-semibold text-brand-700">
                {e.title}
              </h2>
              {e.location && (
                <p className="text-sm text-slate-600">{e.location}</p>
              )}
              {e.description && (
                <p className="mt-3 text-sm text-slate-600">{e.description}</p>
              )}
              {e.budget != null && (
                <p className="mt-3 text-xs text-slate-500">
                  Budget: {formatCedi(Number(e.budget))}
                </p>
              )}
              <div className="mt-5 border-t border-slate-100 pt-4">
                <EventRsvpRow
                  eventId={e.id}
                  memberId={member.id}
                  initial={rsvpByEvent.get(e.id) ?? null}
                />
              </div>
            </Card>
          ))}
        </div>
      )}
    </>
  );
}
