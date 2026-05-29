"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import type { ContributionStatus } from "@/lib/types/database";

export function ContributionRowActions({
  contributionId,
  status,
}: {
  contributionId: string;
  status: ContributionStatus;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  function update(next: ContributionStatus) {
    startTransition(async () => {
      const supabase = createSupabaseBrowserClient();
      await supabase
        .from("contributions")
        .update({
          status: next,
          paid_at: next === "paid" ? new Date().toISOString() : null,
        })
        .eq("id", contributionId);
      router.refresh();
    });
  }

  if (status === "paid") {
    return (
      <Button
        size="sm"
        variant="ghost"
        onClick={() => update("pending")}
        loading={isPending}
      >
        Revert to pending
      </Button>
    );
  }
  return (
    <Button
      size="sm"
      variant="accent"
      onClick={() => update("paid")}
      loading={isPending}
    >
      Mark paid
    </Button>
  );
}
