import Link from "next/link";
import {
  Users,
  Wallet,
  HeartHandshake,
  CalendarDays,
  Receipt,
  ArrowRight,
} from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { StatCard, Card, CardHeader } from "@/components/ui/Card";
import { Badge, statusTone } from "@/components/ui/Badge";
import { PageHeader } from "@/components/layout/PageHeader";
import { Avatar } from "@/components/ui/Avatar";
import { formatCedi, formatDate, formatMonth, monthKey } from "@/lib/utils";
import type {
  TreasurySummary,
  WelfareRequest,
  Contribution,
  Member,
} from "@/lib/types/database";

export default async function AdminDashboardPage() {
  await requireAdmin();
  const supabase = createSupabaseServerClient();
  const month = monthKey();

  const [
    summaryRes,
    pendingWelfareRes,
    currentMonthRes,
    activeMembersRes,
    recentPaymentsRes,
  ] = await Promise.all([
    supabase.from("v_treasury_summary").select("*").maybeSingle(),
    supabase
      .from("welfare_requests")
      .select("id, title, request_type, amount_requested, request_date, status, members(full_name, profile_photo)")
      .eq("status", "pending")
      .order("request_date", { ascending: false })
      .limit(5),
    supabase
      .from("v_monthly_contributions")
      .select("*")
      .eq("month", month)
      .maybeSingle(),
    supabase
      .from("members")
      .select("id", { count: "exact", head: true })
      .eq("status", "active"),
    supabase
      .from("contributions")
      .select(
        "id, amount, status, paid_at, month, payment_method, members(full_name, profile_photo)",
      )
      .order("paid_at", { ascending: false, nullsFirst: false })
      .limit(5),
  ]);

  const summary = (summaryRes.data ?? null) as TreasurySummary | null;
  const pending = (pendingWelfareRes.data ?? []) as unknown as (Pick<
    WelfareRequest,
    "id" | "title" | "request_type" | "amount_requested" | "request_date" | "status"
  > & { members: Pick<Member, "full_name" | "profile_photo"> | null })[];
  const currentMonth = currentMonthRes.data as {
    paid_count: number;
    pending_count: number;
    total_collected: number;
    total_outstanding: number;
  } | null;
  const activeMembersCount = activeMembersRes.count ?? 0;
  const recentPayments = (recentPaymentsRes.data ?? []) as unknown as (Pick<
    Contribution,
    "id" | "amount" | "status" | "paid_at" | "month" | "payment_method"
  > & { members: Pick<Member, "full_name" | "profile_photo"> | null })[];

  return (
    <>
      <PageHeader
        title="Admin overview"
        description="A quick look at the family's finances and pending work."
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Active members"
          value={String(activeMembersCount)}
          tone="brand"
          icon={<Users size={18} />}
        />
        <StatCard
          label={`${formatMonth(month)} collected`}
          value={
            currentMonth
              ? formatCedi(Number(currentMonth.total_collected))
              : formatCedi(0)
          }
          hint={
            currentMonth
              ? `${currentMonth.paid_count} paid · ${currentMonth.pending_count} pending`
              : "—"
          }
          tone="accent"
          icon={<Wallet size={18} />}
        />
        <StatCard
          label="Balance on hand"
          value={summary ? formatCedi(Number(summary.balance)) : "—"}
          tone="warm"
          icon={<Receipt size={18} />}
        />
        <StatCard
          label="Pending welfare"
          value={String(pending.length)}
          tone="neutral"
          icon={<HeartHandshake size={18} />}
        />
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader
            title="Pending welfare requests"
            description="Review and approve so help arrives quickly."
            action={
              <Link
                href="/admin/welfare"
                className="text-sm font-medium text-brand-700 hover:underline"
              >
                Manage all
              </Link>
            }
          />
          {pending.length === 0 ? (
            <p className="rounded-xl bg-emerald-50 px-4 py-6 text-sm text-emerald-700">
              No pending requests — the family is well.
            </p>
          ) : (
            <ul className="space-y-3">
              {pending.map((w) => (
                <li
                  key={w.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50/60 p-4"
                >
                  <div className="flex items-start gap-3">
                    <Avatar
                      src={w.members?.profile_photo ?? null}
                      name={w.members?.full_name ?? "Member"}
                      size={40}
                    />
                    <div>
                      <p className="font-medium text-slate-800">
                        {w.members?.full_name ?? "Member"}
                      </p>
                      <p className="text-xs text-slate-500">
                        {w.request_type} · {formatDate(w.request_date)}
                      </p>
                      <p className="mt-0.5 text-sm text-slate-700">
                        {w.title}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    {w.amount_requested != null && (
                      <span className="font-medium text-brand-700">
                        {formatCedi(Number(w.amount_requested))}
                      </span>
                    )}
                    <Badge tone={statusTone(w.status)}>{w.status}</Badge>
                    <Link
                      href="/admin/welfare"
                      className="inline-flex h-9 items-center gap-1 rounded-lg bg-brand-600 px-3 text-xs font-semibold text-white hover:bg-brand-700"
                    >
                      Review <ArrowRight size={12} />
                    </Link>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card>
          <CardHeader title="Recent payments" />
          {recentPayments.length === 0 ? (
            <p className="text-sm text-slate-500">No payments yet.</p>
          ) : (
            <ul className="space-y-3">
              {recentPayments.map((p) => (
                <li key={p.id} className="flex items-center gap-3">
                  <Avatar
                    src={p.members?.profile_photo ?? null}
                    name={p.members?.full_name ?? "Member"}
                    size={36}
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-slate-800">
                      {p.members?.full_name ?? "Member"}
                    </p>
                    <p className="text-xs text-slate-500">
                      {formatMonth(p.month)}{" "}
                      {p.paid_at && `· ${formatDate(p.paid_at)}`}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-medium text-brand-700">
                      {formatCedi(Number(p.amount))}
                    </p>
                    <Badge tone={statusTone(p.status)} className="text-[10px]">
                      {p.status}
                    </Badge>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Link
          href="/admin/contributions"
          className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card transition hover:border-brand-300 hover:shadow-soft"
        >
          <Wallet className="text-brand-600" size={20} />
          <p className="mt-3 font-display font-semibold text-brand-700">
            Send contribution reminders
          </p>
          <p className="text-sm text-slate-500">
            Email + WhatsApp the members who haven't paid this month.
          </p>
        </Link>
        <Link
          href="/admin/announcements"
          className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card transition hover:border-brand-300 hover:shadow-soft"
        >
          <Users className="text-brand-600" size={20} />
          <p className="mt-3 font-display font-semibold text-brand-700">
            Post an announcement
          </p>
          <p className="text-sm text-slate-500">
            Reach every member instantly.
          </p>
        </Link>
        <Link
          href="/admin/events"
          className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card transition hover:border-brand-300 hover:shadow-soft"
        >
          <CalendarDays className="text-brand-600" size={20} />
          <p className="mt-3 font-display font-semibold text-brand-700">
            Plan a gathering
          </p>
          <p className="text-sm text-slate-500">Create or update events.</p>
        </Link>
        <Link
          href="/admin/expenses"
          className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card transition hover:border-brand-300 hover:shadow-soft"
        >
          <Receipt className="text-brand-600" size={20} />
          <p className="mt-3 font-display font-semibold text-brand-700">
            Record an expense
          </p>
          <p className="text-sm text-slate-500">
            Keep our transparency promise alive.
          </p>
        </Link>
      </div>
    </>
  );
}
