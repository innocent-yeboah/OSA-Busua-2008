import { requireAdmin } from "@/lib/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { Card, CardHeader, StatCard } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { PageHeader } from "@/components/layout/PageHeader";
import { EmptyState } from "@/components/ui/EmptyState";
import { formatCedi, formatMonth } from "@/lib/utils";
import type { TreasurySummary } from "@/lib/types/database";

export const dynamic = "force-dynamic";

interface MemberStandingRow {
  member_id: string;
  full_name: string;
  email: string;
  status: string;
  total_paid: number;
  months_paid: number;
  months_pending: number;
  last_payment: string | null;
}

interface MonthlyRow {
  month: string;
  paid_count: number;
  pending_count: number;
  total_collected: number;
  total_outstanding: number;
}

export default async function AdminReportsPage() {
  await requireAdmin();
  const supabase = createSupabaseServerClient();

  const [summaryRes, monthlyRes, standingRes] = await Promise.all([
    supabase.from("v_treasury_summary").select("*").maybeSingle(),
    supabase
      .from("v_monthly_contributions")
      .select("*")
      .order("month", { ascending: false })
      .limit(24),
    supabase
      .from("v_member_standing")
      .select("*")
      .order("total_paid", { ascending: false }),
  ]);

  const summary = (summaryRes.data ?? null) as TreasurySummary | null;
  const monthly = (monthlyRes.data ?? []) as MonthlyRow[];
  const standing = (standingRes.data ?? []) as MemberStandingRow[];

  return (
    <>
      <PageHeader
        title="Reports"
        description="Run the numbers — share with the executive and the membership."
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Total collected"
          value={summary ? formatCedi(Number(summary.total_collected)) : "—"}
          tone="brand"
        />
        <StatCard
          label="Total spent"
          value={summary ? formatCedi(Number(summary.total_spent)) : "—"}
          tone="warm"
        />
        <StatCard
          label="Balance"
          value={summary ? formatCedi(Number(summary.balance)) : "—"}
          tone="accent"
        />
        <StatCard
          label="Welfare disbursed"
          value={
            summary ? formatCedi(Number(summary.welfare_disbursed_total)) : "—"
          }
          tone="neutral"
        />
      </div>

      <Card className="mt-6">
        <CardHeader title="Monthly contributions (last 24 months)" />
        {monthly.length === 0 ? (
          <EmptyState title="No data" />
        ) : (
          <div className="-mx-6 overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-slate-100 text-left text-xs uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-6 py-3 font-medium">Month</th>
                  <th className="px-6 py-3 font-medium">Paid</th>
                  <th className="px-6 py-3 font-medium">Pending</th>
                  <th className="px-6 py-3 font-medium">Collected</th>
                  <th className="px-6 py-3 font-medium">Outstanding</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {monthly.map((m) => (
                  <tr key={m.month}>
                    <td className="px-6 py-3 font-medium">
                      {formatMonth(m.month)}
                    </td>
                    <td className="px-6 py-3">{m.paid_count}</td>
                    <td className="px-6 py-3">{m.pending_count}</td>
                    <td className="px-6 py-3 text-brand-700">
                      {formatCedi(Number(m.total_collected))}
                    </td>
                    <td className="px-6 py-3 text-amber-700">
                      {formatCedi(Number(m.total_outstanding))}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <Card className="mt-6">
        <CardHeader title="Member standing" />
        {standing.length === 0 ? (
          <EmptyState title="No data" />
        ) : (
          <div className="-mx-6 overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-slate-100 text-left text-xs uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-6 py-3 font-medium">Member</th>
                  <th className="px-6 py-3 font-medium">Status</th>
                  <th className="px-6 py-3 font-medium">Months paid</th>
                  <th className="px-6 py-3 font-medium">Total contributed</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {standing.map((m) => (
                  <tr key={m.member_id}>
                    <td className="px-6 py-3">
                      <p className="font-medium text-slate-800">
                        {m.full_name}
                      </p>
                      <p className="text-xs text-slate-500">{m.email}</p>
                    </td>
                    <td className="px-6 py-3">
                      <Badge tone="neutral" className="capitalize">
                        {m.status}
                      </Badge>
                    </td>
                    <td className="px-6 py-3">{m.months_paid}</td>
                    <td className="px-6 py-3 font-medium text-brand-700">
                      {formatCedi(Number(m.total_paid))}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </>
  );
}
