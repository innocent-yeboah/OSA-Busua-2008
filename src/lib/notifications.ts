import "server-only";
import { createSupabaseServiceClient } from "@/lib/supabase/server";
import { sendEmail } from "@/lib/email/resend";
import { emailTemplates } from "@/lib/email/templates";
import { sendWhatsApp } from "@/lib/whatsapp/callmebot";
import type { Member } from "@/lib/types/database";

type LogStatus = "sent" | "failed" | "skipped";

async function log(args: {
  memberId: string | null;
  type: "email" | "whatsapp" | "in_app";
  template?: string;
  subject?: string;
  content?: string;
  status: LogStatus;
  error?: string;
}) {
  const supabase = createSupabaseServiceClient();
  await supabase.from("notifications").insert({
    member_id: args.memberId,
    type: args.type,
    template: args.template,
    subject: args.subject,
    content: args.content,
    status: args.status,
    error: args.error,
    sent_at: args.status === "sent" ? new Date().toISOString() : null,
  });
}

export async function notifyEmail(args: {
  member: Pick<Member, "id" | "email" | "notify_email" | "full_name">;
  template: string;
  subject: string;
  html: string;
}) {
  if (!args.member.notify_email) {
    await log({
      memberId: args.member.id,
      type: "email",
      template: args.template,
      subject: args.subject,
      status: "skipped",
      error: "notify_email=false",
    });
    return { ok: false, skipped: true };
  }
  const res = await sendEmail({
    to: args.member.email,
    subject: args.subject,
    html: args.html,
  });
  await log({
    memberId: args.member.id,
    type: "email",
    template: args.template,
    subject: args.subject,
    status: res.ok ? "sent" : res.skipped ? "skipped" : "failed",
    error: res.error,
  });
  return res;
}

export async function notifyWhatsApp(args: {
  member: Pick<
    Member,
    "id" | "phone" | "whatsapp_phone" | "notify_whatsapp" | "full_name"
  >;
  template: string;
  message: string;
}) {
  if (!args.member.notify_whatsapp) {
    await log({
      memberId: args.member.id,
      type: "whatsapp",
      template: args.template,
      status: "skipped",
      error: "notify_whatsapp=false",
    });
    return { ok: false, skipped: true };
  }
  const res = await sendWhatsApp({
    to: args.member.whatsapp_phone || args.member.phone,
    message: args.message,
  });
  await log({
    memberId: args.member.id,
    type: "whatsapp",
    template: args.template,
    content: args.message,
    status: res.ok ? "sent" : res.skipped ? "skipped" : "failed",
    error: res.error,
  });
  return res;
}

/** Convenience: send welcome email on signup. */
export async function sendWelcomeEmail(
  member: Pick<Member, "id" | "email" | "notify_email" | "full_name">,
  loginUrl: string,
) {
  const tpl = emailTemplates.welcome({ name: member.full_name, loginUrl });
  return notifyEmail({
    member,
    template: "welcome",
    subject: tpl.subject,
    html: tpl.html,
  });
}

export { emailTemplates };
