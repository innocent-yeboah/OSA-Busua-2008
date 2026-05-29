import { HeartHandshake } from "lucide-react";
import { requireMember } from "@/lib/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { Card, CardHeader } from "@/components/ui/Card";
import { Badge, statusTone } from "@/components/ui/Badge";
import { PageHeader } from "@/components/layout/PageHeader";
import { EmptyState } from "@/components/ui/EmptyState";
import { WelfareRequestForm } from "./WelfareRequestForm";
import { formatCedi, formatDate } from "@/lib/utils";
import type { WelfareRequest } from "@/lib/types/database";

export const dynamic = "force-dynamic";

export default async function WelfarePage() {
  const member = await requireMember();
  const supabase = createSupabaseServerClient();
  const { data } = await supabase
    .from("welfare_requests")
    .select("*")
    .eq("member_id", member.id)
    .order("request_date", { ascending: false });
  const requests = (data ?? []) as WelfareRequest[];

  return (
    <>
      <PageHeader
        title="Welfare"
        description="Submit a request, or check the status of past ones. We respond with care."
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-1">
          <WelfareRequestForm />
        </div>

        <Card className="lg:col-span-2">
          <CardHeader
            title="My requests"
            description="Every welfare request you have submitted."
          />
          {requests.length === 0 ? (
            <EmptyState
              icon={<HeartHandshake size={18} />}
              title="No requests yet"
              description="If life calls for support — childbirth, a funeral, a hospital bill — submit a request and the executive will respond."
            />
          ) : (
            <ul className="space-y-3">
              {requests.map((r) => (
                <li
                  key={r.id}
                  className="rounded-2xl border border-slate-200 bg-slate-50/60 p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="text-xs uppercase tracking-wide text-slate-500">
                        {r.request_type} · {formatDate(r.request_date)}
                      </p>
                      <p className="mt-1 font-display font-semibold text-brand-700">
                        {r.title}
                      </p>
                    </div>
                    <Badge tone={statusTone(r.status)}>{r.status}</Badge>
                  </div>
                  <p className="mt-2 line-clamp-3 text-sm text-slate-600">
                    {r.description}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-3 text-xs text-slate-500">
                    {r.amount_requested != null && (
                      <span>
                        Requested:{" "}
                        <strong className="text-slate-700">
                          {formatCedi(Number(r.amount_requested))}
                        </strong>
                      </span>
                    )}
                    {r.amount_approved != null && (
                      <span>
                        Approved:{" "}
                        <strong className="text-emerald-700">
                          {formatCedi(Number(r.amount_approved))}
                        </strong>
                      </span>
                    )}
                    {r.amount_disbursed != null && (
                      <span>
                        Disbursed:{" "}
                        <strong className="text-brand-700">
                          {formatCedi(Number(r.amount_disbursed))}
                        </strong>
                      </span>
                    )}
                  </div>
                  {r.admin_notes && (
                    <p className="mt-3 rounded-xl bg-white px-3 py-2 text-xs text-slate-600 ring-1 ring-inset ring-slate-200">
                      <strong className="text-slate-700">From the executive:</strong>{" "}
                      {r.admin_notes}
                    </p>
                  )}
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </>
  );
}
