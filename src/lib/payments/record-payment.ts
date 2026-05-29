import "server-only";
import { createSupabaseServiceClient } from "@/lib/supabase/server";
import { emailTemplates, notifyEmail } from "@/lib/notifications";
import { formatDate } from "@/lib/utils";

/**
 * Mark a contribution row as paid and dispatch the receipt email.
 * Used by the Paystack browser callback AND the server-to-server webhook.
 */
export async function markContributionPaid(args: {
  reference: string;
  paidAt?: string;
  channel?: string;
}) {
  const admin = createSupabaseServiceClient();
  const { data: row } = await admin
    .from("contributions")
    .update({
      status: "paid",
      paid_at: args.paidAt ?? new Date().toISOString(),
      payment_method:
        args.channel === "card"
          ? "card"
          : args.channel === "bank_transfer"
            ? "bank_transfer"
            : "mobile_money",
    })
    .eq("reference", args.reference)
    .select("id, amount, month, member_id")
    .maybeSingle();

  if (!row) return;

  const { data: member } = await admin
    .from("members")
    .select("id, full_name, email, notify_email")
    .eq("id", row.member_id)
    .single();
  if (!member) return;

  const tpl = emailTemplates.contributionReceipt({
    name: member.full_name,
    month: row.month,
    amount: Number(row.amount),
    reference: args.reference,
    paidAt: formatDate(args.paidAt ?? new Date()),
  });
  void notifyEmail({
    member,
    template: "contribution_receipt",
    subject: tpl.subject,
    html: tpl.html,
  });
}
