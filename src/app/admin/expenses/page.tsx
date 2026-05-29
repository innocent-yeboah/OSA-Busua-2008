import { requireAdmin } from "@/lib/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { Card, CardHeader } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { PageHeader } from "@/components/layout/PageHeader";
import { EmptyState } from "@/components/ui/EmptyState";
import { ExpenseForm } from "./ExpenseForm";
import { formatCedi, formatDate } from "@/lib/utils";
import type { Expense } from "@/lib/types/database";

export const dynamic = "force-dynamic";

export default async function AdminExpensesPage() {
  const admin = await requireAdmin();
  const supabase = createSupabaseServerClient();
  const { data } = await supabase
    .from("expenses")
    .select("*")
    .order("expense_date", { ascending: false });
  const expenses = (data ?? []) as Expense[];

  const total = expenses.reduce((s, e) => s + Number(e.amount), 0);

  return (
    <>
      <PageHeader
        title="Expenses"
        description="Every cedi out gets a line item — that's our transparency promise."
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <ExpenseForm adminId={admin.id} />

        <Card className="lg:col-span-2">
          <CardHeader
            title="Recorded expenses"
            description={`Total to date: ${formatCedi(total)}`}
          />
          {expenses.length === 0 ? (
            <EmptyState title="No expenses recorded yet" />
          ) : (
            <div className="-mx-6 overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="border-b border-slate-100 text-left text-xs uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-6 py-3 font-medium">Date</th>
                    <th className="px-6 py-3 font-medium">Description</th>
                    <th className="px-6 py-3 font-medium">Category</th>
                    <th className="px-6 py-3 font-medium">Paid to</th>
                    <th className="px-6 py-3 font-medium text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {expenses.map((e) => (
                    <tr key={e.id}>
                      <td className="px-6 py-3 text-slate-500">
                        {formatDate(e.expense_date)}
                      </td>
                      <td className="px-6 py-3 text-slate-800">
                        {e.description}
                        {e.receipt_url && (
                          <a
                            href={e.receipt_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="ml-2 text-xs text-brand-700 hover:underline"
                          >
                            Receipt
                          </a>
                        )}
                      </td>
                      <td className="px-6 py-3">
                        <Badge tone="neutral" className="capitalize">
                          {e.category}
                        </Badge>
                      </td>
                      <td className="px-6 py-3 text-slate-600">
                        {e.paid_to ?? "—"}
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
      </div>
    </>
  );
}
