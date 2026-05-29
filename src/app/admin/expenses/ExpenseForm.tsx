"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Card, CardHeader } from "@/components/ui/Card";
import { Input, Textarea, Select } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Alert";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

const categories = [
  { value: "welfare", label: "Welfare" },
  { value: "event", label: "Event" },
  { value: "administration", label: "Administration" },
  { value: "communication", label: "Communication" },
  { value: "other", label: "Other" },
];

export function ExpenseForm({ adminId }: { adminId: string }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [receiptUrl, setReceiptUrl] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSuccess(false);
    setError(null);
    const f = new FormData(e.currentTarget);
    const payload = {
      description: String(f.get("description") ?? "").trim(),
      amount: Number(f.get("amount") ?? 0),
      category: String(f.get("category") ?? ""),
      paid_to: String(f.get("paid_to") ?? "").trim() || null,
      expense_date: String(f.get("expense_date") ?? "") || null,
      receipt_url: receiptUrl,
      recorded_by: adminId,
      approved_by: adminId,
    };

    startTransition(async () => {
      const supabase = createSupabaseBrowserClient();
      const { error: err } = await supabase.from("expenses").insert(payload);
      if (err) {
        setError(err.message);
        return;
      }
      setSuccess(true);
      setReceiptUrl(null);
      (e.target as HTMLFormElement).reset();
      router.refresh();
    });
  }

  async function uploadReceipt(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const supabase = createSupabaseBrowserClient();
      const path = `${adminId}/${Date.now()}-${file.name.replace(/\s+/g, "_")}`;
      const { error: upErr } = await supabase.storage
        .from("receipts")
        .upload(path, file, { contentType: file.type, upsert: false });
      if (upErr) throw upErr;
      const { data } = supabase.storage.from("receipts").getPublicUrl(path);
      setReceiptUrl(data.publicUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setUploading(false);
    }
  }

  return (
    <Card>
      <CardHeader title="Record an expense" />
      {success && (
        <Alert tone="success" className="mb-4">
          Expense recorded.
        </Alert>
      )}
      {error && (
        <Alert tone="danger" className="mb-4">
          {error}
        </Alert>
      )}
      <form onSubmit={onSubmit} className="space-y-4">
        <Textarea
          label="Description"
          name="description"
          required
          rows={2}
          placeholder="What was the spend for?"
        />
        <div className="grid gap-3 sm:grid-cols-2">
          <Input
            label="Amount (GH₵)"
            name="amount"
            type="number"
            min="0"
            step="0.01"
            required
          />
          <Select label="Category" name="category" required>
            {categories.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
          </Select>
        </div>
        <Input
          label="Paid to"
          name="paid_to"
          placeholder="Optional — vendor or recipient"
        />
        <Input
          label="Date"
          name="expense_date"
          type="date"
          defaultValue={new Date().toISOString().slice(0, 10)}
        />
        <div>
          <label className="text-sm font-medium text-slate-700">
            Receipt
          </label>
          <input
            type="file"
            accept="image/*,application/pdf"
            onChange={uploadReceipt}
            className="mt-1 block w-full text-xs file:mr-3 file:rounded-lg file:border-0 file:bg-brand-50 file:px-3 file:py-2 file:text-sm file:font-medium file:text-brand-700"
          />
          {uploading && <p className="mt-1 text-xs text-slate-500">Uploading…</p>}
          {receiptUrl && (
            <p className="mt-1 text-xs text-emerald-700">Receipt uploaded.</p>
          )}
        </div>
        <Button type="submit" loading={isPending} fullWidth>
          Save expense
        </Button>
      </form>
    </Card>
  );
}
