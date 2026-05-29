import { requireAdmin } from "@/lib/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { Card, CardHeader } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { PageHeader } from "@/components/layout/PageHeader";
import { EmptyState } from "@/components/ui/EmptyState";
import { DocumentForm } from "./DocumentForm";
import { formatDate } from "@/lib/utils";
import type { DocumentRow } from "@/lib/types/database";

export const dynamic = "force-dynamic";

export default async function AdminDocumentsPage() {
  const admin = await requireAdmin();
  const supabase = createSupabaseServerClient();
  const { data } = await supabase
    .from("documents")
    .select("*")
    .order("uploaded_at", { ascending: false });
  const docs = (data ?? []) as DocumentRow[];

  return (
    <>
      <PageHeader
        title="Documents"
        description="Bylaws, meeting minutes, financial reports — preserved for the family."
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <DocumentForm adminId={admin.id} />

        <Card className="lg:col-span-2">
          <CardHeader title={`${docs.length} documents`} />
          {docs.length === 0 ? (
            <EmptyState title="No documents uploaded yet" />
          ) : (
            <ul className="space-y-3">
              {docs.map((d) => (
                <li
                  key={d.id}
                  className="flex items-start justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50/60 p-4"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <Badge tone="brand" className="capitalize">
                        {d.document_type.replaceAll("_", " ")}
                      </Badge>
                      {d.is_public && <Badge tone="info">Public</Badge>}
                    </div>
                    <p className="mt-1 font-display font-semibold text-brand-700">
                      {d.title}
                    </p>
                    {d.description && (
                      <p className="mt-1 line-clamp-2 text-sm text-slate-600">
                        {d.description}
                      </p>
                    )}
                    <p className="mt-1 text-xs text-slate-500">
                      Uploaded {formatDate(d.uploaded_at)}
                    </p>
                  </div>
                  <a
                    href={d.file_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-9 items-center rounded-lg bg-brand-600 px-3 text-xs font-medium text-white hover:bg-brand-700"
                  >
                    Open
                  </a>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </>
  );
}
