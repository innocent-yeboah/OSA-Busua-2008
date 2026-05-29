import type { Metadata } from "next";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { Badge } from "@/components/ui/Badge";
import { formatDate } from "@/lib/utils";
import type { EventRow } from "@/lib/types/database";

export const metadata: Metadata = {
  title: "Events",
  description: "Upcoming and past gatherings of the Old Skull Association.",
};

export default async function EventsPage() {
  const supabase = createSupabaseServerClient();
  const today = new Date().toISOString().slice(0, 10);

  const [upcomingRes, pastRes] = await Promise.all([
    supabase
      .from("events")
      .select(
        "id,title,description,event_date,event_time,location,event_type,status,cover_photo,budget,is_public",
      )
      .eq("is_public", true)
      .gte("event_date", today)
      .order("event_date", { ascending: true }),
    supabase
      .from("events")
      .select(
        "id,title,description,event_date,event_time,location,event_type,status,cover_photo,is_public",
      )
      .eq("is_public", true)
      .lt("event_date", today)
      .order("event_date", { ascending: false })
      .limit(6),
  ]);

  const upcoming = (upcomingRes.data ?? []) as EventRow[];
  const past = (pastRes.data ?? []) as EventRow[];

  return (
    <>
      <section className="bg-brand-700 py-20 text-white">
        <div className="container max-w-3xl">
          <Badge tone="accent" className="bg-accent-500/20 text-accent-100 ring-accent-400/30">
            Gatherings
          </Badge>
          <h1 className="mt-4 font-display text-4xl font-bold sm:text-5xl">
            We come home, every year.
          </h1>
          <p className="mt-5 text-lg text-brand-100/90">
            The annual get-together is our anchor. Smaller meetings keep the
            engine running. Photos and stories from each gathering find their
            way back here.
          </p>
        </div>
      </section>

      <section className="container py-16">
        <h2 className="font-display text-2xl font-bold text-brand-700">
          Upcoming
        </h2>
        <div className="mt-6 grid gap-5 md:grid-cols-2">
          {upcoming.length === 0 ? (
            <div className="col-span-full rounded-2xl border border-dashed border-slate-200 px-6 py-12 text-center text-slate-500">
              Nothing scheduled publicly. Sign in to see member-only gatherings.
            </div>
          ) : (
            upcoming.map((e) => <EventCard key={e.id} event={e} />)
          )}
        </div>
      </section>

      {past.length > 0 && (
        <section className="bg-white py-16">
          <div className="container">
            <h2 className="font-display text-2xl font-bold text-brand-700">
              Past gatherings
            </h2>
            <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {past.map((e) => (
                <EventCard key={e.id} event={e} tone="muted" />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}

function EventCard({
  event,
  tone = "active",
}: {
  event: EventRow;
  tone?: "active" | "muted";
}) {
  return (
    <article
      className={
        tone === "active"
          ? "overflow-hidden rounded-2xl border border-slate-200 bg-gradient-to-br from-brand-50 to-white p-6 shadow-card"
          : "overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-card"
      }
    >
      <div className="flex items-center justify-between">
        <Badge tone={tone === "active" ? "brand" : "neutral"}>
          {event.event_type.replaceAll("_", " ")}
        </Badge>
        <span className="text-sm font-medium text-brand-700">
          {formatDate(event.event_date)}
        </span>
      </div>
      <h3 className="mt-4 font-display text-xl font-semibold text-brand-700">
        {event.title}
      </h3>
      {event.location && (
        <p className="mt-1 text-sm text-slate-600">{event.location}</p>
      )}
      {event.description && (
        <p className="mt-3 line-clamp-3 text-sm text-slate-600">
          {event.description}
        </p>
      )}
    </article>
  );
}
