import { Mail, Phone, Briefcase, MapPin, Users } from "lucide-react";
import { requireMember } from "@/lib/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { Card } from "@/components/ui/Card";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { PageHeader } from "@/components/layout/PageHeader";
import { EmptyState } from "@/components/ui/EmptyState";
import { DirectorySearch } from "./DirectorySearch";
import type { Member } from "@/lib/types/database";

export const dynamic = "force-dynamic";

export default async function DirectoryPage({
  searchParams,
}: {
  searchParams: { q?: string };
}) {
  await requireMember();
  const supabase = createSupabaseServerClient();
  const q = (searchParams.q ?? "").trim();

  let query = supabase
    .from("members")
    .select(
      "id, full_name, profile_photo, role, business_name, business_type, business_website, business_phone, hometown, residential_address, phone, email, privacy_show_phone, privacy_show_email, privacy_show_business, privacy_show_address",
    )
    .eq("status", "active")
    .order("full_name", { ascending: true });

  if (q) {
    query = query.or(
      `full_name.ilike.%${q}%,business_name.ilike.%${q}%,business_type.ilike.%${q}%,hometown.ilike.%${q}%`,
    );
  }

  const { data } = await query;
  const members = (data ?? []) as Pick<
    Member,
    | "id"
    | "full_name"
    | "profile_photo"
    | "role"
    | "business_name"
    | "business_type"
    | "business_website"
    | "business_phone"
    | "hometown"
    | "residential_address"
    | "phone"
    | "email"
    | "privacy_show_phone"
    | "privacy_show_email"
    | "privacy_show_business"
    | "privacy_show_address"
  >[];

  return (
    <>
      <PageHeader
        title="Member directory"
        description="Find a classmate. Refer a brother's business. The family that knows each other can support each other."
      />
      <DirectorySearch initialQuery={q} />

      {members.length === 0 ? (
        <EmptyState
          icon={<Users size={18} />}
          title="No members found"
          description={
            q
              ? `Nothing matched "${q}". Try a different search.`
              : "Active members will appear here."
          }
        />
      ) : (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {members.map((m) => (
            <Card key={m.id} className="flex flex-col">
              <div className="flex items-start gap-3">
                <Avatar src={m.profile_photo} name={m.full_name} size={52} />
                <div className="min-w-0 flex-1">
                  <p className="font-display font-semibold text-brand-700">
                    {m.full_name}
                  </p>
                  {m.role !== "member" && (
                    <Badge tone="accent" className="mt-1 capitalize">
                      {m.role}
                    </Badge>
                  )}
                </div>
              </div>
              {m.privacy_show_business && m.business_name && (
                <div className="mt-3 flex items-start gap-2 text-sm text-slate-600">
                  <Briefcase size={14} className="mt-0.5 text-slate-400" />
                  <span>
                    <span className="font-medium text-slate-800">
                      {m.business_name}
                    </span>
                    {m.business_type ? ` · ${m.business_type}` : ""}
                    {m.business_website && (
                      <>
                        {" · "}
                        <a
                          href={m.business_website}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-brand-700 hover:underline"
                        >
                          Visit
                        </a>
                      </>
                    )}
                  </span>
                </div>
              )}
              {m.privacy_show_phone && (
                <div className="mt-2 flex items-center gap-2 text-sm text-slate-600">
                  <Phone size={14} className="text-slate-400" />
                  <a href={`tel:${m.phone}`} className="hover:text-brand-700">
                    {m.phone}
                  </a>
                </div>
              )}
              {m.privacy_show_email && (
                <div className="mt-1 flex items-center gap-2 text-sm text-slate-600">
                  <Mail size={14} className="text-slate-400" />
                  <a
                    href={`mailto:${m.email}`}
                    className="break-all hover:text-brand-700"
                  >
                    {m.email}
                  </a>
                </div>
              )}
              {m.privacy_show_address && m.residential_address && (
                <div className="mt-1 flex items-center gap-2 text-sm text-slate-600">
                  <MapPin size={14} className="text-slate-400" />
                  <span>{m.residential_address}</span>
                </div>
              )}
              {m.hometown && (
                <p className="mt-3 text-xs text-slate-400">From {m.hometown}</p>
              )}
            </Card>
          ))}
        </div>
      )}
    </>
  );
}
