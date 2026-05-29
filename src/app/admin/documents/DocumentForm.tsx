"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Card, CardHeader } from "@/components/ui/Card";
import { Input, Textarea, Select, Checkbox } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Alert";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

const docTypes = [
  { value: "bylaw", label: "Bylaw" },
  { value: "minutes", label: "Meeting minutes" },
  { value: "financial_report", label: "Financial report" },
  { value: "event", label: "Event document" },
  { value: "other", label: "Other" },
];

export function DocumentForm({ adminId }: { adminId: string }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [fileInfo, setFileInfo] = useState<{
    url: string;
    size: number;
    type: string;
  } | null>(null);

  async function uploadFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError(null);
    try {
      const supabase = createSupabaseBrowserClient();
      const path = `${adminId}/${Date.now()}-${file.name.replace(/\s+/g, "_")}`;
      const { error: upErr } = await supabase.storage
        .from("documents")
        .upload(path, file, { contentType: file.type, upsert: false });
      if (upErr) throw upErr;
      const { data: signed } = await supabase.storage
        .from("documents")
        .createSignedUrl(path, 60 * 60 * 24 * 365);
      const url =
        signed?.signedUrl ??
        supabase.storage.from("documents").getPublicUrl(path).data.publicUrl;
      setFileInfo({ url, size: file.size, type: file.type });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setUploading(false);
    }
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSuccess(false);
    setError(null);
    if (!fileInfo) {
      setError("Please upload a file first.");
      return;
    }
    const f = new FormData(e.currentTarget);

    startTransition(async () => {
      const supabase = createSupabaseBrowserClient();
      const { error: err } = await supabase.from("documents").insert({
        title: String(f.get("title") ?? "").trim(),
        description: String(f.get("description") ?? "").trim() || null,
        document_type: String(f.get("document_type") ?? "other"),
        file_url: fileInfo.url,
        file_size: fileInfo.size,
        mime_type: fileInfo.type,
        is_public: !!f.get("is_public"),
        uploaded_by: adminId,
      });
      if (err) {
        setError(err.message);
        return;
      }
      setSuccess(true);
      setFileInfo(null);
      (e.target as HTMLFormElement).reset();
      router.refresh();
    });
  }

  return (
    <Card>
      <CardHeader title="Upload document" />
      {success && (
        <Alert tone="success" className="mb-4">
          Document saved.
        </Alert>
      )}
      {error && (
        <Alert tone="danger" className="mb-4">
          {error}
        </Alert>
      )}
      <form onSubmit={onSubmit} className="space-y-4">
        <Input label="Title" name="title" required />
        <Select label="Type" name="document_type" required>
          {docTypes.map((d) => (
            <option key={d.value} value={d.value}>
              {d.label}
            </option>
          ))}
        </Select>
        <Textarea label="Description" name="description" rows={2} />
        <div>
          <label className="text-sm font-medium text-slate-700">File</label>
          <input
            type="file"
            onChange={uploadFile}
            className="mt-1 block w-full text-xs file:mr-3 file:rounded-lg file:border-0 file:bg-brand-50 file:px-3 file:py-2 file:text-sm file:font-medium file:text-brand-700"
          />
          {uploading && (
            <p className="mt-1 text-xs text-slate-500">Uploading…</p>
          )}
          {fileInfo && (
            <p className="mt-1 text-xs text-emerald-700">
              Uploaded · {(fileInfo.size / 1024).toFixed(0)} KB
            </p>
          )}
        </div>
        <Checkbox label="Visible to non-members (public site)" name="is_public" />
        <Button type="submit" loading={isPending} fullWidth disabled={!fileInfo}>
          Save document
        </Button>
      </form>
    </Card>
  );
}
