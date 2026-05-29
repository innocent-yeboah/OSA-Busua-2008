import { requireAdmin } from "@/lib/auth";
import { DashboardShell } from "@/components/layout/DashboardShell";

export const dynamic = "force-dynamic";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const admin = await requireAdmin();
  return (
    <DashboardShell
      variant="admin"
      isAdmin
      member={{
        full_name: admin.full_name,
        email: admin.email,
        profile_photo: admin.profile_photo,
        role: admin.role,
      }}
    >
      {children}
    </DashboardShell>
  );
}
