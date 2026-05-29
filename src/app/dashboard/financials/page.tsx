import {
  Wallet,
  Receipt,
  PiggyBank,
  HeartHandshake,
} from "lucide-react";
import { requireMember } from "@/lib/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { StatCard, Card, CardHeader } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { PageHeader } from "@/components/layout/PageHeader";
import { EmptyState } from "@/components/ui/EmptyState";
import { formatCedi, formatDate, formatMonth } from "@/lib/utils";
import type { Expense, TreasurySummary } from "@/lib/types/database";

export const dynamic = "force-dynamic";

interface MonthlyRow {
  month: string;
  paid_count: number;
  pending_count: number;
  total_collected: number;
  total_outstanding: number;
}

export default async function FinancialsPage() {
  await requireMember();
  const supabase = createSupabaseServerClient();

  const [summaryRes, monthlyRes, expensesRes] = await Promise.all([
    supabase.from("v_treasury_summary").select("*").maybeSingle(),
    supabase
      .from("v_monthly_contributions")
      .select("*")
      .order("month", { ascending: false })
      .limit(12),
    supabase
      .from("expenses")
      .select("*")
      .order("expense_date", { ascending: false })
      .limit(20),
  ]);

  const summary = (summaryRes.data ?? null) as TreasurySummary | null;
  const monthly = (monthlyRes.data ?? []) as MonthlyRow[];
  const expenses = (expensesRes.data ?? []) as Expense[];

  return (
    <>
      <PageHeader
        title="Financial transparency"
        description="Every cedi in, every cedi out — visible to every member."
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Total collected"
          value={summary ? formatCedi(Number(summary.total_collected)) : "—"}
          tone="brand"
          icon={<Wallet size={18} />}
        />
        <StatCard
          label="Total spent"
          value={summary ? formatCedi(Number(summary.total_spent)) : "—"}
          tone="warm"
          icon={<Receipt size={18} />}
        />
        <StatCard
          label="Current balance"
          value={summary ? formatCedi(Number(summary.balance)) : "—"}
          tone="accent"
          icon={<PiggyBank size={18} />}
        />
        <StatCard
          label="Welfare disbursed"
          value={
            summary ? formatCedi(Number(summary.welfare_disbursed_total)) : "—"
          }
          hint={`${summary?.welfare_disbursed_count ?? 0} disbursements`}
          tone="neutral"
          icon={<HeartHandshake size={18} />}
        />
      </div>

      <Card className="mt-6">
        <CardHeader
          title="Monthly contributions"
          description="The last twelve months."
        />
        {monthly.length === 0 ? (
          <EmptyState title="No data yet" />
        ) : (
          <div className="-mx-6 overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-slate-100 text-left text-xs uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-6 py-3 font-medium">Month</th>
                  <th className="px-6 py-3 font-medium">Paid</th>
                  <th className="px-6 py-3 font-medium">Outstanding</th>
                  <th className="px-6 py-3 font-medium">Collected</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {monthly.map((m) => (
                  <tr key={m.month}>
                    <td className="px-6 py-3 font-medium text-slate-800">
                      {formatMonth(m.month)}
                    </td>
                    <td className="px-6 py-3">{m.paid_count}</td>
                    <td className="px-6 py-3">{m.pending_count}</td>
                    <td className="px-6 py-3 font-medium text-brand-700">
                      {formatCedi(Number(m.total_collected))}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <Card className="mt-6">
        <CardHeader
          title="Recent expenses"
          description="The last twenty entries."
        />
        {expenses.length === 0 ? (
          <EmptyState title="No expenses recorded" />
        ) : (
          <div className="-mx-6 overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-slate-100 text-left text-xs uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-6 py-3 font-medium">Date</th>
                  <th className="px-6 py-3 font-medium">Description</th>
                  <th className="px-6 py-3 font-medium">Category</th>
                  <th className="px-6 py-3 font-medium text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {expenses.map((e) => (
                  <tr key={e.id}>
                    <td className="px-6 py-3 text-slate-500">
                      {formatDate(e.expense_date)}
                    </td>
                    <td className="px-6 py-3 text-slate-800">{e.description}</td>
                    <td className="px-6 py-3">
                      <Badge tone="neutral" className="capitalize">
                        {e.category}
                      </Badge>
                    </td>
                    <td className="px-6 py-3 text-right font-medium text-rose-700">
                      {formatCedi(Number(e.amount))}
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
