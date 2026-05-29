import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { Card, CardHeader } from "@/components/ui/Card";
import { Badge, statusTone } from "@/components/ui/Badge";
import { PageHeader } from "@/components/layout/PageHeader";
import { EmptyState } from "@/components/ui/EmptyState";
import { EventForm } from "./EventForm";
import { formatCedi, formatDate } from "@/lib/utils";
import type { EventRow } from "@/lib/types/database";

export const dynamic = "force-dynamic";

export default async function AdminEventsPage() {
  await requireAdmin();
  const supabase = createSupabaseServerClient();

  const [eventsRes, rsvpsRes] = await Promise.all([
    supabase.from("events").select("*").order("event_date", { ascending: false }),
    supabase
      .from("event_rsvps")
      .select("event_id, attending, guests_count"),
  ]);

  const events = (eventsRes.data ?? []) as EventRow[];
  const rsvps = (rsvpsRes.data ?? []) as {
    event_id: string;
    attending: boolean;
    guests_count: number;
  }[];

  const counts = new Map<
    string,
    { attending: number; declined: number; guests: number }
  >();
  for (const r of rsvps) {
    const c = counts.get(r.event_id) ?? {
      attending: 0,
      declined: 0,
      guests: 0,
    };
    if (r.attending) {
      c.attending += 1;
      c.guests += r.guests_count;
    } else {
      c.declined += 1;
    }
    counts.set(r.event_id, c);
  }

  return (
    <>
      <PageHeader
        title="Events"
        description="Plan gatherings, track RSVPs, and watch the family come together."
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <EventForm />

        <Card className="lg:col-span-2">
          <CardHeader title={`${events.length} events`} />
          {events.length === 0 ? (
            <EmptyState title="No events yet" />
          ) : (
            <ul className="space-y-3">
              {events.map((e) => {
                const c = counts.get(e.id) ?? {
                  attending: 0,
                  declined: 0,
                  guests: 0,
                };
                return (
                  <li
                    key={e.id}
                    className="rounded-2xl border border-slate-200 bg-slate-50/60 p-4"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <Badge tone="brand">
                            {e.event_type.replaceAll("_", " ")}
                          </Badge>
                          <Badge tone={statusTone(e.status)}>{e.status}</Badge>
                        </div>
                        <p className="mt-2 font-display text-lg font-semibold text-brand-700">
                          {e.title}
                        </p>
                        <p className="text-xs text-slate-500">
                          {formatDate(e.event_date)}
                          {e.event_time ? ` · ${e.event_time}` : ""}
                          {e.location ? ` · ${e.location}` : ""}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          Attending: <strong>{c.attending}</strong>
                          {" "}· Guests: <strong>{c.guests}</strong>
                          {" "}· Declined: <strong>{c.declined}</strong>
                          {e.budget != null && (
                            <>
                              {" "}· Budget:{" "}
                              <strong>{formatCedi(Number(e.budget))}</strong>
                            </>
                          )}
                        </p>
                      </div>
                      <Link
                        href={`/dashboard/events`}
                        className="text-xs font-medium text-brand-700 hover:underline"
                      >
                        Member view →
                      </Link>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>
      </div>
    </>
  );
}
