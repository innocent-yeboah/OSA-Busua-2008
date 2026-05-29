import { Megaphone, Pin } from "lucide-react";
import { requireMember } from "@/lib/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { Card } from "@/components/ui/Card";
import { PageHeader } from "@/components/layout/PageHeader";
import { EmptyState } from "@/components/ui/EmptyState";
import { Badge } from "@/components/ui/Badge";
import { formatDate } from "@/lib/utils";
import type { Announcement } from "@/lib/types/database";

export const dynamic = "force-dynamic";

export default async function AnnouncementsPage() {
  await requireMember();
  const supabase = createSupabaseServerClient();
  const { data } = await supabase
    .from("announcements")
    .select("*, author:members(full_name, profile_photo)")
    .order("pinned", { ascending: false })
    .order("published_at", { ascending: false });

  const items = (data ?? []) as unknown as (Announcement & {
    author?: { full_name: string; profile_photo: string | null } | null;
  })[];

  return (
    <>
      <PageHeader
        title="Announcements"
        description="Everything the executive wants the family to know."
      />

      {items.length === 0 ? (
        <EmptyState icon={<Megaphone size={18} />} title="No announcements" />
      ) : (
        <div className="space-y-4">
          {items.map((a) => (
            <Card key={a.id}>
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                <span>{formatDate(a.published_at)}</span>
                {a.author?.full_name && (
                  <span>· by {a.author.full_name}</span>
                )}
                {a.pinned && (
                  <Badge tone="warning" className="ml-1">
                    <Pin size={10} /> Pinned
                  </Badge>
                )}
                {a.is_public && <Badge tone="brand">Public</Badge>}
              </div>
              <h2 className="mt-1 font-display text-xl font-semibold text-brand-700">
                {a.title}
              </h2>
              <p className="mt-3 whitespace-pre-wrap text-sm text-slate-700">
                {a.content}
              </p>
            </Card>
          ))}
        </div>
      )}
    </>
  );
}
