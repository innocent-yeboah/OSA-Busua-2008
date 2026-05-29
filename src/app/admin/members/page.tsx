import { requireAdmin } from "@/lib/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { Card, CardHeader } from "@/components/ui/Card";
import { Badge, statusTone } from "@/components/ui/Badge";
import { Avatar } from "@/components/ui/Avatar";
import { PageHeader } from "@/components/layout/PageHeader";
import { EmptyState } from "@/components/ui/EmptyState";
import { MemberRowActions } from "./MemberRowActions";
import { formatDate } from "@/lib/utils";
import type { Member } from "@/lib/types/database";

export const dynamic = "force-dynamic";

export default async function AdminMembersPage() {
  await requireAdmin();
  const supabase = createSupabaseServerClient();
  const { data } = await supabase
    .from("members")
    .select("*")
    .order("created_at", { ascending: false });
  const members = (data ?? []) as Member[];

  return (
    <>
      <PageHeader
        title="Members"
        description="Manage member status, assign roles, and oversee the registry."
      />
      <Card>
        <CardHeader title={`${members.length} members on the books`} />
        {members.length === 0 ? (
          <EmptyState title="No members yet" />
        ) : (
          <div className="-mx-6 overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-slate-100 text-left text-xs uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-6 py-3 font-medium">Member</th>
                  <th className="px-6 py-3 font-medium">Role</th>
                  <th className="px-6 py-3 font-medium">Status</th>
                  <th className="px-6 py-3 font-medium">Phone</th>
                  <th className="px-6 py-3 font-medium">Joined</th>
                  <th className="px-6 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {members.map((m) => (
                  <tr key={m.id}>
                    <td className="px-6 py-3">
                      <div className="flex items-center gap-3">
                        <Avatar
                          src={m.profile_photo}
                          name={m.full_name}
                          size={36}
                        />
                        <div>
                          <p className="font-medium text-slate-800">
                            {m.full_name}
                          </p>
                          <p className="text-xs text-slate-500">{m.email}</p>
                          <p className="text-[10px] text-slate-400">
                            {m.membership_number}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-3">
                      <Badge tone="brand" className="capitalize">
                        {m.role}
                      </Badge>
                    </td>
                    <td className="px-6 py-3">
                      <Badge tone={statusTone(m.status)}>{m.status}</Badge>
                    </td>
                    <td className="px-6 py-3 text-slate-600">{m.phone}</td>
                    <td className="px-6 py-3 text-slate-500">
                      {formatDate(m.join_date)}
                    </td>
                    <td className="px-6 py-3 text-right">
                      <MemberRowActions
                        memberId={m.id}
                        status={m.status}
                        role={m.role}
                        isAdmin={m.is_admin}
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
