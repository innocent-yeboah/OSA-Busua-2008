import Link from "next/link";
import { Wallet, ArrowRight, CheckCircle2 } from "lucide-react";
import { requireMember } from "@/lib/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { Card, CardHeader, StatCard } from "@/components/ui/Card";
import { Badge, statusTone } from "@/components/ui/Badge";
import { PageHeader } from "@/components/layout/PageHeader";
import { EmptyState } from "@/components/ui/EmptyState";
import { PayNowButton } from "./PayNowButton";
import { formatCedi, formatMonth, formatDate, monthKey } from "@/lib/utils";
import { config } from "@/lib/config";
import type { Contribution } from "@/lib/types/database";

export const dynamic = "force-dynamic";

export default async function ContributionsPage({
  searchParams,
}: {
  searchParams: { status?: string; reference?: string };
}) {
  const member = await requireMember();
  const supabase = createSupabaseServerClient();
  const thisMonth = monthKey();

  const [allRes, currentRes] = await Promise.all([
    supabase
      .from("contributions")
      .select("id, amount, month, status, paid_at, reference, payment_method")
      .eq("member_id", member.id)
      .order("month", { ascending: false }),
    supabase
      .from("contributions")
      .select("id, amount, status")
      .eq("member_id", member.id)
      .eq("month", thisMonth)
      .maybeSingle(),
  ]);

  const all = (allRes.data ?? []) as Pick<
    Contribution,
    | "id"
    | "amount"
    | "month"
    | "status"
    | "paid_at"
    | "reference"
    | "payment_method"
  >[];
  const current = currentRes.data as Pick<
    Contribution,
    "id" | "amount" | "status"
  > | null;

  const totalPaid = all
    .filter((c) => c.status === "paid")
    .reduce((s, c) => s + Number(c.amount), 0);
  const monthsPaid = all.filter((c) => c.status === "paid").length;
  const outstanding = !current || current.status !== "paid";

  return (
    <>
      <PageHeader
        title="My contributions"
        description={`Members contribute ${formatCedi(config.monthlyContribution)} each month. Every cedi funds welfare and our gatherings.`}
      />

      {searchParams.status === "success" && (
        <div className="mb-6 flex items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-800">
          <CheckCircle2 size={20} />
          <p className="text-sm">
            Payment confirmed — thank you. A receipt is on its way to your inbox.
          </p>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          label="Lifetime total"
          value={formatCedi(totalPaid)}
          hint={`${monthsPaid} months on record`}
          tone="brand"
          icon={<Wallet size={18} />}
        />
        <StatCard
          label="This month"
          value={
            outstanding
              ? formatCedi(config.monthlyContribution)
              : formatCedi(Number(current?.amount ?? config.monthlyContribution))
          }
          hint={outstanding ? "Outstanding" : "Paid"}
          tone={outstanding ? "warm" : "accent"}
        />
        <StatCard
          label="Membership"
          value={member.membership_number ?? "—"}
          tone="neutral"
        />
      </div>

      <Card className="mt-6">
        <CardHeader
          title="Pay this month"
          description={`Pay your ${formatMonth(thisMonth)} contribution securely via mobile money or card.`}
        />
        {outstanding ? (
          <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-amber-200 bg-amber-50 p-5 sm:flex-row sm:items-center">
            <div>
              <p className="font-display text-lg font-semibold text-amber-900">
                {formatMonth(thisMonth)} · {formatCedi(config.monthlyContribution)}
              </p>
              <p className="text-sm text-amber-700">
                Powered by Paystack. We accept MTN, Vodafone, AirtelTigo, and cards.
              </p>
            </div>
            <PayNowButton amount={config.monthlyContribution} month={thisMonth} />
          </div>
        ) : (
          <div className="flex items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-5">
            <CheckCircle2 className="text-emerald-600" size={22} />
            <div>
              <p className="font-display text-lg font-semibold text-emerald-900">
                You're square for {formatMonth(thisMonth)}.
              </p>
              <p className="text-sm text-emerald-700">
                Thank you for keeping the family strong.
              </p>
            </div>
          </div>
        )}
      </Card>

      <Card className="mt-6">
        <CardHeader title="History" description="Every contribution, in order." />
        {all.length === 0 ? (
          <EmptyState
            icon={<Wallet size={18} />}
            title="No contributions yet"
            description="Your contributions will appear here as you make them."
            action={
              <Link
                href="#"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-700 hover:underline"
              >
                Pay your first <ArrowRight size={14} />
              </Link>
            }
          />
        ) : (
          <div className="-mx-6 overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-slate-100 text-left text-xs uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-6 py-3 font-medium">Month</th>
                  <th className="px-6 py-3 font-medium">Amount</th>
                  <th className="px-6 py-3 font-medium">Paid at</th>
                  <th className="px-6 py-3 font-medium">Method</th>
                  <th className="px-6 py-3 font-medium">Reference</th>
                  <th className="px-6 py-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {all.map((c) => (
                  <tr key={c.id}>
                    <td className="px-6 py-3 font-medium text-slate-800">
                      {formatMonth(c.month)}
                    </td>
                    <td className="px-6 py-3">{formatCedi(Number(c.amount))}</td>
                    <td className="px-6 py-3 text-slate-500">
                      {c.paid_at ? formatDate(c.paid_at) : "—"}
                    </td>
                    <td className="px-6 py-3 text-slate-500">
                      {c.payment_method?.replaceAll("_", " ") ?? "—"}
                    </td>
                    <td className="px-6 py-3 font-mono text-xs text-slate-500">
                      {c.reference ?? "—"}
                    </td>
                    <td className="px-6 py-3">
                      <Badge tone={statusTone(c.status)}>{c.status}</Badge>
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
