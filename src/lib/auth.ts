import { redirect } from "next/navigation";
import { cache } from "react";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { Member } from "@/lib/types/database";

/**
 * Return the currently signed-in member profile, or null when no
 * session exists. Cached per-request to avoid duplicate round trips
 * within the same Server Component tree.
 */
export const getCurrentMember = cache(async (): Promise<Member | null> => {
  const supabase = createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data, error } = await supabase
    .from("members")
    .select("*")
    .eq("user_id", user.id)
    .single();

  if (error || !data) return null;
  return data as Member;
});

/**
 * Server-side guard for member routes. Redirects unauthenticated visitors
 * to the login page, preserving the originally requested path.
 */
export async function requireMember(redirectTo = "/dashboard"): Promise<Member> {
  const member = await getCurrentMember();
  if (!member) {
    const next = encodeURIComponent(redirectTo);
    redirect(`/login?next=${next}`);
  }
  return member;
}

/**
 * Server-side guard for admin routes. Redirects non-admins to their
 * member dashboard with a friendly message via the query string.
 */
export async function requireAdmin(): Promise<Member> {
  const member = await requireMember("/admin");
  const isAdmin =
    member.is_admin ||
    ["admin", "chairperson", "secretary", "treasurer"].includes(member.role);
  if (!isAdmin) redirect("/dashboard?error=admin-only");
  return member;
}

export function isAdminRole(member: Pick<Member, "is_admin" | "role">) {
  return (
    member.is_admin ||
    ["admin", "chairperson", "secretary", "treasurer"].includes(member.role)
  );
}
