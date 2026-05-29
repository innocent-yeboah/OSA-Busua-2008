import { requireMember, isAdminRole } from "@/lib/auth";
import { DashboardShell } from "@/components/layout/DashboardShell";

export const dynamic = "force-dynamic";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const member = await requireMember("/dashboard");
  return (
    <DashboardShell
      variant="member"
      isAdmin={isAdminRole(member)}
      member={{
        full_name: member.full_name,
        email: member.email,
        profile_photo: member.profile_photo,
        role: member.role,
      }}
    >
      {children}
    </DashboardShell>
  );
}
