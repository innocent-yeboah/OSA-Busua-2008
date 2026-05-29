import { requireAdmin } from "@/lib/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { Card, CardHeader } from "@/components/ui/Card";
import { PageHeader } from "@/components/layout/PageHeader";
import { SettingsForm } from "./SettingsForm";

export const dynamic = "force-dynamic";

interface SettingRow {
  key: string;
  value: unknown;
  description: string | null;
}

export default async function AdminSettingsPage() {
  await requireAdmin();
  const supabase = createSupabaseServerClient();
  const { data } = await supabase.from("settings").select("*");
  const settings = (data ?? []) as SettingRow[];

  const get = (key: string) => settings.find((s) => s.key === key)?.value;

  const initial = {
    monthly_contribution_amount: Number(get("monthly_contribution_amount") ?? 50),
    association_name: String(get("association_name") ?? "Old Skull Association"),
    association_motto: String(get("association_motto") ?? ""),
  };

  return (
    <>
      <PageHeader
        title="Settings"
        description="Tweak how the portal serves the family."
      />
      <Card className="max-w-2xl">
        <CardHeader title="Association configuration" />
        <SettingsForm initial={initial} />
      </Card>
    </>
  );
}
