import { requireAdmin } from "@/lib/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { Card, CardHeader } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { PageHeader } from "@/components/layout/PageHeader";
import { EmptyState } from "@/components/ui/EmptyState";
import { AnnouncementForm } from "./AnnouncementForm";
import { formatDate } from "@/lib/utils";
import type { Announcement } from "@/lib/types/database";

export const dynamic = "force-dynamic";

export default async function AdminAnnouncementsPage() {
  const admin = await requireAdmin();
  const supabase = createSupabaseServerClient();
  const { data } = await supabase
    .from("announcements")
    .select("*")
    .order("published_at", { ascending: false });
  const items = (data ?? []) as Announcement[];

  return (
    <>
      <PageHeader
        title="Announcements"
        description="Post updates and broadcast to email + WhatsApp."
      />
      <div className="grid gap-6 lg:grid-cols-3">
        <AnnouncementForm authorId={admin.id} />

        <Card className="lg:col-span-2">
          <CardHeader title={`${items.length} announcements`} />
          {items.length === 0 ? (
            <EmptyState title="None yet" />
          ) : (
            <ul className="space-y-3">
              {items.map((a) => (
                <li
                  key={a.id}
                  className="rounded-2xl border border-slate-200 bg-slate-50/60 p-4"
                >
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span>{formatDate(a.published_at)}</span>
                    <div className="flex gap-1">
                      {a.is_public && <Badge tone="brand">Public</Badge>}
                      {a.pinned && <Badge tone="warning">Pinned</Badge>}
                    </div>
                  </div>
                  <p className="mt-1 font-display text-lg font-semibold text-brand-700">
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
