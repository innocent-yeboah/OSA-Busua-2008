import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { createSupabaseServiceClient } from "@/lib/supabase/server";
import { emailTemplates, notifyEmail, notifyWhatsApp } from "@/lib/notifications";
import { formatCedi } from "@/lib/utils";

const schema = z.object({
  amount_approved: z.number().optional(),
  amount_disbursed: z.number().optional(),
  note: z.string().optional(),
});

const VALID_ACTIONS = ["approve", "reject", "disburse"] as const;
type Action = (typeof VALID_ACTIONS)[number];

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string; action: string } },
) {
  const admin = await requireAdmin();
  const action = params.action as Action;
  if (!VALID_ACTIONS.includes(action)) {
    return NextResponse.json(
      { ok: false, message: "Unknown action" },
      { status: 400 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    body = {};
  }
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, message: "Invalid input" },
      { status: 400 },
    );
  }
  const { amount_approved, amount_disbursed, note } = parsed.data;

  const supabase = createSupabaseServiceClient();

  const { data: request_, error: readError } = await supabase
    .from("welfare_requests")
    .select(
      "id, member_id, title, status, amount_approved, amount_disbursed, members(id, full_name, email, phone, whatsapp_phone, notify_email, notify_whatsapp)",
    )
    .eq("id", params.id)
    .single();

  if (readError || !request_) {
    return NextResponse.json(
      { ok: false, message: readError?.message ?? "Not found" },
      { status: 404 },
    );
  }

  const updates: Record<string, unknown> = {
    reviewed_at: new Date().toISOString(),
    reviewed_by: admin.id,
    admin_notes: note ?? null,
  };

  if (action === "approve") {
    updates.status = "approved";
    if (amount_approved != null) updates.amount_approved = amount_approved;
  } else if (action === "reject") {
    updates.status = "rejected";
  } else if (action === "disburse") {
    updates.status = "disbursed";
    updates.disbursed_at = new Date().toISOString();
    updates.disbursed_by = admin.id;
    if (amount_disbursed != null) updates.amount_disbursed = amount_disbursed;
  }

  const { error: updateError } = await supabase
    .from("welfare_requests")
    .update(updates)
    .eq("id", params.id);

  if (updateError) {
    return NextResponse.json(
      { ok: false, message: updateError.message },
      { status: 500 },
    );
  }

  // If we just disbursed, record an expense.
  if (action === "disburse" && amount_disbursed != null) {
    await supabase.from("expenses").insert({
      description: `Welfare disbursement · ${request_.title}`,
      amount: amount_disbursed,
      category: "welfare",
      reference_type: "welfare_request",
      reference_id: request_.id,
      approved_by: admin.id,
      recorded_by: admin.id,
    });
  }

  // Notify member. Supabase joined relations type as arrays; coerce safely.
  const memberRaw = request_.members as unknown;
  const member = (Array.isArray(memberRaw) ? memberRaw[0] : memberRaw) as
    | {
        id: string;
        full_name: string;
        email: string;
        phone: string;
        whatsapp_phone: string | null;
        notify_email: boolean;
        notify_whatsapp: boolean;
      }
    | null
    | undefined;

  if (member) {
    const statusLabel = action === "approve" ? "approved" : action === "reject" ? "rejected" : "disbursed";
    const tpl = emailTemplates.welfareUpdate({
      name: member.full_name,
      title: request_.title,
      status: statusLabel,
      note,
    });
    void notifyEmail({
      member,
      template: `welfare_${action}`,
      subject: tpl.subject,
      html: tpl.html,
    });
    const waMessage =
      action === "approve"
        ? `Hi ${member.full_name.split(" ")[0]}, your welfare request "${request_.title}" is approved${amount_approved ? ` for ${formatCedi(amount_approved)}` : ""}. Disbursement will follow soon.`
        : action === "reject"
          ? `Hi ${member.full_name.split(" ")[0]}, your welfare request "${request_.title}" was not approved. Please check your dashboard for details.`
          : `Hi ${member.full_name.split(" ")[0]}, ${formatCedi(amount_disbursed ?? 0)} has been disbursed for "${request_.title}". Stay strong.`;
    void notifyWhatsApp({
      member,
      template: `welfare_${action}`,
      message: waMessage,
    });
  }

  return NextResponse.json({ ok: true });
}
