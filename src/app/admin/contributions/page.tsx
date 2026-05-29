import { requireAdmin } from "@/lib/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { Card, CardHeader } from "@/components/ui/Card";
import { Badge, statusTone } from "@/components/ui/Badge";
import { Avatar } from "@/components/ui/Avatar";
import { PageHeader } from "@/components/layout/PageHeader";
import { EmptyState } from "@/components/ui/EmptyState";
import { ContributionRowActions } from "./ContributionRowActions";
import { SendRemindersButton } from "./SendRemindersButton";
import { formatCedi, formatDate, formatMonth, monthKey } from "@/lib/utils";
import type { Contribution, Member } from "@/lib/types/database";

export const dynamic = "force-dynamic";

export default async function AdminContributionsPage({
  searchParams,
}: {
  searchParams: { month?: string };
}) {
  await requireAdmin();
  const supabase = createSupabaseServerClient();
  const month = searchParams.month ?? monthKey();

  const [contribsRes, membersRes] = await Promise.all([
    supabase
      .from("contributions")
      .select(
        "id, member_id, amount, month, status, paid_at, reference, payment_method, members(full_name, email, profile_photo)",
      )
      .order("created_at", { ascending: false })
      .limit(100),
    supabase
      .from("members")
      .select("id, full_name, email, profile_photo")
      .eq("status", "active"),
  ]);

  const contributions = (contribsRes.data ?? []) as unknown as (Pick<
    Contribution,
    | "id"
    | "member_id"
    | "amount"
    | "month"
    | "status"
    | "paid_at"
    | "reference"
    | "payment_method"
  > & {
    members: Pick<Member, "full_name" | "email" | "profile_photo"> | null;
  })[];

  const activeMembers = (membersRes.data ?? []) as Pick<
    Member,
    "id" | "full_name" | "email" | "profile_photo"
  >[];

  // Compute who hasn't paid for the selected month
  const paidIds = new Set(
    contributions
      .filter((c) => c.month === month && c.status === "paid")
      .map((c) => c.member_id),
  );
  const owing = activeMembers.filter((m) => !paidIds.has(m.id));

  return (
    <>
      <PageHeader
        title="Contributions"
        description="Record payments, send reminders, and keep the ledger clean."
        action={<SendRemindersButton month={month} />}
      />

      <Card className="mb-6">
        <CardHeader
          title={`Outstanding for ${formatMonth(month)}`}
          description={`${owing.length} member${owing.length === 1 ? "" : "s"} have not paid.`}
        />
        {owing.length === 0 ? (
          <p className="rounded-xl bg-emerald-50 px-4 py-6 text-sm text-emerald-700">
            Everyone is paid for {formatMonth(month)}. Beautiful.
          </p>
        ) : (
          <ul className="grid gap-2 sm:grid-cols-2">
            {owing.map((m) => (
              <li
                key={m.id}
                className="flex items-center gap-3 rounded-xl bg-amber-50 p-3"
              >
                <Avatar src={m.profile_photo} name={m.full_name} size={32} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-slate-800">
                    {m.full_name}
                  </p>
                  <p className="truncate text-xs text-slate-500">{m.email}</p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Card>
        <CardHeader
          title="All contributions"
          description="Latest one hundred records."
        />
        {contributions.length === 0 ? (
          <EmptyState title="No contributions yet" />
        ) : (
          <div className="-mx-6 overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-slate-100 text-left text-xs uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-6 py-3 font-medium">Member</th>
                  <th className="px-6 py-3 font-medium">Month</th>
                  <th className="px-6 py-3 font-medium">Amount</th>
                  <th className="px-6 py-3 font-medium">Paid at</th>
                  <th className="px-6 py-3 font-medium">Method</th>
                  <th className="px-6 py-3 font-medium">Reference</th>
                  <th className="px-6 py-3 font-medium">Status</th>
                  <th className="px-6 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {contributions.map((c) => (
                  <tr key={c.id}>
                    <td className="px-6 py-3">
                      <div className="flex items-center gap-2">
                        <Avatar
                          src={c.members?.profile_photo ?? null}
                          name={c.members?.full_name ?? "Member"}
                          size={28}
                        />
                        <span className="text-sm font-medium text-slate-800">
                          {c.members?.full_name ?? "Member"}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-3">{formatMonth(c.month)}</td>
                    <td className="px-6 py-3">
                      {formatCedi(Number(c.amount))}
                    </td>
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
                    <td className="px-6 py-3 text-right">
                      <ContributionRowActions
                        contributionId={c.id}
                        status={c.status}
                      />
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
