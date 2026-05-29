import { requireMember } from "@/lib/auth";
import { PageHeader } from "@/components/layout/PageHeader";
import { ProfileForm } from "./ProfileForm";

export const dynamic = "force-dynamic";

export default async function ProfilePage() {
  const member = await requireMember();
  return (
    <>
      <PageHeader
        title="My profile"
        description="Keep your details current — and choose what other members can see."
      />
      <ProfileForm member={member} />
    </>
  );
}
