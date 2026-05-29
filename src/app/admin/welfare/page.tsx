import { requireAdmin } from "@/lib/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { Card, CardHeader } from "@/components/ui/Card";
import { Badge, statusTone } from "@/components/ui/Badge";
import { Avatar } from "@/components/ui/Avatar";
import { PageHeader } from "@/components/layout/PageHeader";
import { EmptyState } from "@/components/ui/EmptyState";
import { WelfareReviewPanel } from "./WelfareReviewPanel";
import { formatCedi, formatDate } from "@/lib/utils";
import type { WelfareRequest, Member } from "@/lib/types/database";

export const dynamic = "force-dynamic";

export default async function AdminWelfarePage() {
  await requireAdmin();
  const supabase = createSupabaseServerClient();
  const { data } = await supabase
    .from("welfare_requests")
    .select("*, members(id, full_name, email, profile_photo)")
    .order("request_date", { ascending: false });
  const items = (data ?? []) as unknown as (WelfareRequest & {
    members: Pick<Member, "id" | "full_name" | "email" | "profile_photo"> | null;
  })[];

  return (
    <>
      <PageHeader
        title="Welfare requests"
        description="Review, approve, and disburse with care."
      />

      {items.length === 0 ? (
        <EmptyState title="No welfare requests" />
      ) : (
        <div className="space-y-4">
          {items.map((w) => (
            <Card key={w.id}>
              <CardHeader
                title={w.title}
                description={`${w.request_type.replaceAll("_", " ")} · submitted ${formatDate(w.request_date)}`}
                action={<Badge tone={statusTone(w.status)}>{w.status}</Badge>}
              />
              <div className="flex flex-wrap items-start gap-4">
                <div className="flex items-center gap-2">
                  <Avatar
                    src={w.members?.profile_photo ?? null}
                    name={w.members?.full_name ?? "Member"}
                    size={36}
                  />
                  <div>
                    <p className="text-sm font-medium text-slate-800">
                      {w.members?.full_name ?? "Member"}
                    </p>
                    <p className="text-xs text-slate-500">{w.members?.email}</p>
                  </div>
                </div>
                {w.amount_requested != null && (
                  <div className="text-sm">
                    <span className="text-slate-500">Requested:</span>{" "}
                    <strong className="text-brand-700">
                      {formatCedi(Number(w.amount_requested))}
                    </strong>
                  </div>
                )}
                {w.beneficiary_name && (
                  <div className="text-sm">
                    <span className="text-slate-500">Beneficiary:</span>{" "}
                    <strong>{w.beneficiary_name}</strong>
                  </div>
                )}
              </div>
              <p className="mt-4 whitespace-pre-wrap rounded-xl bg-slate-50 px-4 py-3 text-sm text-slate-700">
                {w.description}
              </p>
              {w.admin_notes && (
                <p className="mt-2 whitespace-pre-wrap rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-900">
                  <strong>Notes:</strong> {w.admin_notes}
                </p>
              )}
              <div className="mt-4 border-t border-slate-100 pt-4">
                <WelfareReviewPanel
                  requestId={w.id}
                  currentStatus={w.status}
                  currentApprovedAmount={
                    w.amount_approved != null ? Number(w.amount_approved) : null
                  }
                  currentDisbursedAmount={
                    w.amount_disbursed != null
                      ? Number(w.amount_disbursed)
                      : null
                  }
                />
              </div>
            </Card>
          ))}
        </div>
      )}
    </>
  );
}
