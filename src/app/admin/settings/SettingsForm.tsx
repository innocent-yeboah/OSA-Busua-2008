"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Alert";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export function SettingsForm({
  initial,
}: {
  initial: {
    monthly_contribution_amount: number;
    association_name: string;
    association_motto: string;
  };
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSuccess(false);
    setError(null);
    const f = new FormData(e.currentTarget);
    const rows = [
      {
        key: "monthly_contribution_amount",
        value: Number(f.get("monthly_contribution_amount") ?? 0),
      },
      {
        key: "association_name",
        value: String(f.get("association_name") ?? ""),
      },
      {
        key: "association_motto",
        value: String(f.get("association_motto") ?? ""),
      },
    ];

    startTransition(async () => {
      const supabase = createSupabaseBrowserClient();
      for (const r of rows) {
        const { error: err } = await supabase
          .from("settings")
          .upsert({ key: r.key, value: r.value });
        if (err) {
          setError(err.message);
          return;
        }
      }
      setSuccess(true);
      router.refresh();
    });
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      {success && <Alert tone="success">Settings saved.</Alert>}
      {error && <Alert tone="danger">{error}</Alert>}
      <Input
        label="Monthly contribution (GH₵)"
        name="monthly_contribution_amount"
        type="number"
        min="0"
        step="0.01"
        defaultValue={initial.monthly_contribution_amount}
        required
      />
      <Input
        label="Association name"
        name="association_name"
        defaultValue={initial.association_name}
        required
      />
      <Input
        label="Motto"
        name="association_motto"
        defaultValue={initial.association_motto}
      />
      <div className="flex justify-end">
        <Button type="submit" loading={isPending}>
          Save settings
        </Button>
      </div>
    </form>
  );
}
