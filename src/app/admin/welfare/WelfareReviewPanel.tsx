"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Input, Textarea } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Alert";
import type { WelfareStatus } from "@/lib/types/database";

export function WelfareReviewPanel({
  requestId,
  currentStatus,
  currentApprovedAmount,
  currentDisbursedAmount,
}: {
  requestId: string;
  currentStatus: WelfareStatus;
  currentApprovedAmount: number | null;
  currentDisbursedAmount: number | null;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [approvedAmount, setApprovedAmount] = useState<string>(
    currentApprovedAmount?.toString() ?? "",
  );
  const [disbursedAmount, setDisbursedAmount] = useState<string>(
    currentDisbursedAmount?.toString() ?? "",
  );
  const [note, setNote] = useState("");

  async function send(action: "approve" | "reject" | "disburse") {
    setLoading(action);
    setError(null);
    try {
      const res = await fetch(`/api/welfare/${requestId}/${action}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount_approved:
            action === "approve" ? Number(approvedAmount) : undefined,
          amount_disbursed:
            action === "disburse" ? Number(disbursedAmount) : undefined,
          note,
        }),
      });
      const json = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        message?: string;
      };
      if (!res.ok || !json.ok) {
        setError(json.message ?? "Couldn't update just now.");
      } else {
        router.refresh();
      }
    } finally {
      setLoading(null);
    }
  }

  const canApprove = currentStatus === "pending";
  const canReject = currentStatus === "pending";
  const canDisburse = currentStatus === "approved";

  return (
    <div className="space-y-3">
      {error && <Alert tone="danger">{error}</Alert>}

      <div className="grid gap-3 sm:grid-cols-2">
        <Input
          label="Amount to approve (GH₵)"
          type="number"
          value={approvedAmount}
          onChange={(e) => setApprovedAmount(e.target.value)}
          min="0"
          step="0.01"
          disabled={!canApprove}
        />
        <Input
          label="Amount to disburse (GH₵)"
          type="number"
          value={disbursedAmount}
          onChange={(e) => setDisbursedAmount(e.target.value)}
          min="0"
          step="0.01"
          disabled={!canDisburse}
        />
      </div>
      <Textarea
        label="Note to member (optional)"
        rows={2}
        value={note}
        onChange={(e) => setNote(e.target.value)}
        placeholder="Anything kind or useful for the member to see."
      />
      <div className="flex flex-wrap gap-2">
        <Button
          size="sm"
          variant="accent"
          onClick={() => send("approve")}
          loading={loading === "approve"}
          disabled={!canApprove}
        >
          Approve
        </Button>
        <Button
          size="sm"
          variant="danger"
          onClick={() => send("reject")}
          loading={loading === "reject"}
          disabled={!canReject}
        >
          Reject
        </Button>
        <Button
          size="sm"
          variant="primary"
          onClick={() => send("disburse")}
          loading={loading === "disburse"}
          disabled={!canDisburse}
        >
          Mark disbursed
        </Button>
      </div>
    </div>
  );
}
