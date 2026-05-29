import Link from "next/link";
import {
  HeartHandshake,
  Users,
  Wallet,
  CalendarDays,
  ShieldCheck,
  Megaphone,
  ArrowRight,
} from "lucide-react";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { config } from "@/lib/config";
import { formatCedi, formatDate } from "@/lib/utils";
import { Badge } from "@/components/ui/Badge";
import { Hero } from "@/components/home/Hero";
import type { TreasurySummary, Announcement, EventRow } from "@/lib/types/database";

export const revalidate = 300;

export default async function HomePage() {
  const supabase = createSupabaseServerClient();

  const [summaryRes, announcementsRes, eventsRes] = await Promise.all([
    supabase.from("v_treasury_summary").select("*").maybeSingle(),
    supabase
      .from("announcements")
      .select("id,title,content,published_at,is_public")
      .eq("is_public", true)
      .order("published_at", { ascending: false })
      .limit(3),
    supabase
      .from("events")
      .select("id,title,description,event_date,location,event_type,status")
      .eq("is_public", true)
      .gte("event_date", new Date().toISOString().slice(0, 10))
      .order("event_date", { ascending: true })
      .limit(2),
  ]);

  const summary = (summaryRes.data ?? null) as TreasurySummary | null;
  const announcements = (announcementsRes.data ?? []) as Pick<
    Announcement,
    "id" | "title" | "content" | "published_at"
  >[];
  const events = (eventsRes.data ?? []) as Pick<
    EventRow,
    "id" | "title" | "description" | "event_date" | "location" | "event_type" | "status"
  >[];

  return (
    <>
      <Hero summary={summary} />

      {/* What we do */}
      <section className="container py-20">
        <header className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-accent-600">
            What we do, together
          </p>
          <h2 className="mt-3 font-display text-3xl font-bold text-brand-700 sm:text-4xl">
            Built on quiet, consistent care
          </h2>
          <p className="mt-3 text-slate-600">
            Six commitments hold us as one — the work the bylaws ask of every
            member, made simple and visible.
          </p>
        </header>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <Pillar
            icon={<Wallet size={20} />}
            title="Monthly contributions"
            description={`${formatCedi(config.monthlyContribution)} per month keeps our welfare fund alive. Pay in seconds via mobile money.`}
          />
          <Pillar
            icon={<HeartHandshake size={20} />}
            title="Welfare support"
            description="Childbirth, weddings, funerals, illness — when life happens, the family responds."
          />
          <Pillar
            icon={<CalendarDays size={20} />}
            title="Annual get-together"
            description="Every year we return to Busua — to reconnect, plan, and laugh until the sun sets."
          />
          <Pillar
            icon={<Users size={20} />}
            title="Member directory"
            description="Find a classmate, support each other's businesses, grow a network that began in Form 1."
          />
          <Pillar
            icon={<ShieldCheck size={20} />}
            title="Transparent finances"
            description="Every cedi in, every cedi out. Real-time totals every member can see."
          />
          <Pillar
            icon={<Megaphone size={20} />}
            title="One voice"
            description="Announcements, meeting minutes, and decisions — all in one calm place."
          />
        </div>
      </section>

      {/* Announcements + Events */}
      <section className="bg-white py-20">
        <div className="container grid gap-10 lg:grid-cols-2">
          <div>
            <h2 className="font-display text-2xl font-bold text-brand-700">
              Latest from the executive
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Public updates from leadership. Members see the full feed inside
              the portal.
            </p>
            <div className="mt-6 space-y-4">
              {announcements.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-200 px-5 py-8 text-sm text-slate-500">
                  Quiet for now — announcements will appear here.
                </div>
              ) : (
                announcements.map((a) => (
                  <article
                    key={a.id}
                    className="rounded-2xl border border-slate-200 bg-slate-50/60 p-5"
                  >
                    <div className="text-xs font-medium uppercase tracking-wider text-slate-500">
                      {formatDate(a.published_at)}
                    </div>
                    <h3 className="mt-1 font-display text-lg font-semibold text-brand-700">
                      {a.title}
                    </h3>
                    <p className="mt-2 line-clamp-3 text-sm text-slate-600">
                      {a.content}
                    </p>
                  </article>
                ))
              )}
            </div>
          </div>

          <div>
            <h2 className="font-display text-2xl font-bold text-brand-700">
              Upcoming gatherings
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Mark your calendar — and bring the family.
            </p>
            <div className="mt-6 space-y-4">
              {events.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-200 px-5 py-8 text-sm text-slate-500">
                  No public events scheduled. Members will see private gatherings
                  inside the portal.
                </div>
              ) : (
                events.map((e) => (
                  <article
                    key={e.id}
                    className="overflow-hidden rounded-2xl border border-slate-200 bg-gradient-to-br from-brand-50 to-white p-5"
                  >
                    <div className="flex items-center justify-between">
                      <Badge tone="brand">{e.event_type.replaceAll("_", " ")}</Badge>
                      <span className="text-sm font-medium text-brand-700">
                        {formatDate(e.event_date)}
                      </span>
                    </div>
                    <h3 className="mt-3 font-display text-xl font-semibold text-brand-700">
                      {e.title}
                    </h3>
                    {e.location && (
                      <p className="mt-1 text-sm text-slate-600">{e.location}</p>
                    )}
                    {e.description && (
                      <p className="mt-3 line-clamp-3 text-sm text-slate-600">
                        {e.description}
                      </p>
                    )}
                  </article>
                ))
              )}
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-accent-500/10 py-20">
        <div className="container text-center">
          <h2 className="font-display text-3xl font-bold text-brand-700 sm:text-4xl">
            Add your name to the register.
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-slate-600">
            Create your account in under a minute. Every member who joins makes
            the welfare fund stronger and the gatherings warmer.
          </p>
          <Link
            href="/signup"
            className="mt-7 inline-flex h-12 items-center gap-2 rounded-xl bg-brand-600 px-7 font-semibold text-white shadow-soft transition hover:bg-brand-700 focus-ring"
          >
            Join the portal
            <ArrowRight size={18} />
          </Link>
        </div>
      </section>
    </>
  );
}

function Pillar({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-card transition hover:shadow-soft">
      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-600 transition group-hover:bg-brand-600 group-hover:text-white">
        {icon}
      </div>
      <h3 className="mt-4 font-display text-lg font-semibold text-brand-700">
        {title}
      </h3>
      <p className="mt-1 text-sm text-slate-600">{description}</p>
    </div>
  );
}
