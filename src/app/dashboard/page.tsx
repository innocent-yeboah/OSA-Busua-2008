import Link from "next/link";
import {
  Wallet,
  HeartHandshake,
  CalendarDays,
  Megaphone,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import { requireMember } from "@/lib/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { StatCard, Card, CardHeader } from "@/components/ui/Card";
import { Badge, statusTone } from "@/components/ui/Badge";
import { PageHeader } from "@/components/layout/PageHeader";
import { EmptyState } from "@/components/ui/EmptyState";
import { formatCedi, formatDate, formatMonth, monthKey } from "@/lib/utils";
import { config } from "@/lib/config";
import type {
  Contribution,
  WelfareRequest,
  EventRow,
  Announcement,
} from "@/lib/types/database";

export default async function DashboardPage() {
  const member = await requireMember();
  const supabase = createSupabaseServerClient();
  const thisMonth = monthKey();

  const [
    contributionsRes,
    currentMonthRes,
    welfareRes,
    eventsRes,
    announcementsRes,
  ] = await Promise.all([
    supabase
      .from("contributions")
      .select("id, amount, month, status, paid_at")
      .eq("member_id", member.id)
      .order("month", { ascending: false })
      .limit(6),
    supabase
      .from("contributions")
      .select("id, amount, status, month")
      .eq("member_id", member.id)
      .eq("month", thisMonth)
      .maybeSingle(),
    supabase
      .from("welfare_requests")
      .select("id, title, status, request_type, request_date")
      .eq("member_id", member.id)
      .order("request_date", { ascending: false })
      .limit(3),
    supabase
      .from("events")
      .select("id, title, event_date, location, event_type")
      .gte("event_date", new Date().toISOString().slice(0, 10))
      .order("event_date", { ascending: true })
      .limit(2),
    supabase
      .from("announcements")
      .select("id, title, content, published_at")
      .order("published_at", { ascending: false })
      .limit(3),
  ]);

  const contributions = (contributionsRes.data ?? []) as Pick<
    Contribution,
    "id" | "amount" | "month" | "status" | "paid_at"
  >[];
  const currentMonth = currentMonthRes.data as Pick<
    Contribution,
    "id" | "amount" | "status" | "month"
  > | null;
  const welfare = (welfareRes.data ?? []) as Pick<
    WelfareRequest,
    "id" | "title" | "status" | "request_type" | "request_date"
  >[];
  const events = (eventsRes.data ?? []) as Pick<
    EventRow,
    "id" | "title" | "event_date" | "location" | "event_type"
  >[];
  const announcements = (announcementsRes.data ?? []) as Pick<
    Announcement,
    "id" | "title" | "content" | "published_at"
  >[];

  const totalPaid = contributions
    .filter((c) => c.status === "paid")
    .reduce((s, c) => s + Number(c.amount), 0);

  const monthsPaid = contributions.filter((c) => c.status === "paid").length;
  const isPaidThisMonth = currentMonth?.status === "paid";

  return (
    <>
      <PageHeader
        title={`Welcome back, ${member.full_name.split(" ")[0]}`}
        description="Your contributions, welfare, and family in one calm place."
      />

      {/* Status banner */}
      {isPaidThisMonth ? (
        <div className="mb-6 flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
          <CheckCircle2 className="mt-0.5 text-emerald-600" size={20} />
          <div>
            <p className="text-sm font-semibold text-emerald-800">
              Your {formatMonth(thisMonth)} contribution is in.
            </p>
            <p className="text-sm text-emerald-700">
              Thank you for keeping the circle whole.
            </p>
          </div>
        </div>
      ) : (
        <div className="mb-6 flex items-start justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4">
          <div className="flex items-start gap-3">
            <AlertCircle className="mt-0.5 text-amber-600" size={20} />
            <div>
              <p className="text-sm font-semibold text-amber-800">
                {formatMonth(thisMonth)} contribution outstanding
              </p>
              <p className="text-sm text-amber-700">
                {formatCedi(config.monthlyContribution)} keeps the welfare fund
                strong. Pay in a few seconds.
              </p>
            </div>
          </div>
          <Link
            href="/dashboard/contributions"
            className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-xl bg-amber-600 px-4 text-sm font-semibold text-white shadow-soft hover:bg-amber-700"
          >
            Pay now <ArrowRight size={14} />
          </Link>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="You've contributed"
          value={formatCedi(totalPaid)}
          hint={`${monthsPaid} months on the books`}
          tone="brand"
          icon={<Wallet size={18} />}
        />
        <StatCard
          label="Membership"
          value={member.membership_number ?? "—"}
          hint={`Since ${formatDate(member.join_date)}`}
          tone="accent"
        />
        <StatCard
          label="Welfare requests"
          value={String(welfare.length)}
          hint="Last 30 days"
          tone="warm"
          icon={<HeartHandshake size={18} />}
        />
        <StatCard
          label="Upcoming events"
          value={String(events.length)}
          tone="neutral"
          icon={<CalendarDays size={18} />}
        />
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-3">
        {/* Contributions history */}
        <Card className="lg:col-span-2">
          <CardHeader
            title="Recent contributions"
            description="The last six months at a glance."
            action={
              <Link
                href="/dashboard/contributions"
                className="text-sm font-medium text-brand-700 hover:underline"
              >
                View all
              </Link>
            }
          />
          {contributions.length === 0 ? (
            <EmptyState
              icon={<Wallet size={18} />}
              title="No contributions yet"
              description="Once you make your first contribution, it will appear here."
            />
          ) : (
            <ul className="divide-y divide-slate-100">
              {contributions.map((c) => (
                <li
                  key={c.id}
                  className="flex items-center justify-between py-3"
                >
                  <div>
                    <p className="text-sm font-medium text-slate-800">
                      {formatMonth(c.month)}
                    </p>
                    <p className="text-xs text-slate-500">
                      {c.paid_at ? formatDate(c.paid_at) : "—"}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-medium text-brand-700">
                      {formatCedi(Number(c.amount))}
                    </span>
                    <Badge tone={statusTone(c.status)}>{c.status}</Badge>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>

        {/* Welfare snapshot */}
        <Card>
          <CardHeader
            title="Welfare"
            action={
              <Link
                href="/dashboard/welfare"
                className="text-sm font-medium text-brand-700 hover:underline"
              >
                Open
              </Link>
            }
          />
          {welfare.length === 0 ? (
            <EmptyState
              icon={<HeartHandshake size={18} />}
              title="No active requests"
              description="When life happens, submit a request — the family is here."
              action={
                <Link
                  href="/dashboard/welfare"
                  className="inline-flex h-10 items-center rounded-xl bg-brand-600 px-4 text-sm font-medium text-white"
                >
                  Submit a request
                </Link>
              }
            />
          ) : (
            <ul className="space-y-3">
              {welfare.map((w) => (
                <li key={w.id} className="rounded-xl bg-slate-50 p-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs uppercase tracking-wide text-slate-500">
                      {w.request_type}
                    </span>
                    <Badge tone={statusTone(w.status)}>{w.status}</Badge>
                  </div>
                  <p className="mt-1 text-sm font-medium text-slate-800">
                    {w.title}
                  </p>
                  <p className="text-xs text-slate-500">
                    {formatDate(w.request_date)}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader
            title="Upcoming events"
            action={
              <Link
                href="/dashboard/events"
                className="text-sm font-medium text-brand-700 hover:underline"
              >
                View all
              </Link>
            }
          />
          {events.length === 0 ? (
            <EmptyState
              icon={<CalendarDays size={18} />}
              title="Nothing scheduled"
              description="When an event is planned, you'll see it here first."
            />
          ) : (
            <ul className="space-y-3">
              {events.map((e) => (
                <li
                  key={e.id}
                  className="rounded-xl border border-slate-200 bg-gradient-to-br from-brand-50 to-white p-4"
                >
                  <div className="flex items-center justify-between text-xs">
                    <Badge tone="brand">
                      {e.event_type.replaceAll("_", " ")}
                    </Badge>
                    <span className="font-medium text-brand-700">
                      {formatDate(e.event_date)}
                    </span>
                  </div>
                  <p className="mt-2 font-display font-semibold text-brand-700">
                    {e.title}
                  </p>
                  {e.location && (
                    <p className="text-xs text-slate-500">{e.location}</p>
                  )}
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card>
          <CardHeader
            title="Latest announcements"
            action={
              <Link
                href="/dashboard/announcements"
                className="text-sm font-medium text-brand-700 hover:underline"
              >
                View all
              </Link>
            }
          />
          {announcements.length === 0 ? (
            <EmptyState
              icon={<Megaphone size={18} />}
              title="No announcements"
            />
          ) : (
            <ul className="space-y-3">
              {announcements.map((a) => (
                <li
                  key={a.id}
                  className="rounded-xl border border-slate-200 bg-slate-50/60 p-4"
                >
                  <p className="text-xs text-slate-500">
                    {formatDate(a.published_at)}
                  </p>
                  <p className="font-display font-semibold text-brand-700">
                    {a.title}
                  </p>
                  <p className="mt-1 line-clamp-2 text-sm text-slate-600">
                    {a.content}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </>
  );
}
