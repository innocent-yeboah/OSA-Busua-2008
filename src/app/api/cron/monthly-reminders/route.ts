import { NextResponse, type NextRequest } from "next/server";
import { isAuthorisedCron } from "@/lib/cron-auth";
import { createSupabaseServiceClient } from "@/lib/supabase/server";
import { emailTemplates, notifyEmail, notifyWhatsApp } from "@/lib/notifications";
import { config } from "@/lib/config";
import { monthKey, formatCedi, formatMonth } from "@/lib/utils";

/**
 * Daily cron that nudges members who haven't paid the current month.
 *
 * Schedule (vercel.json): runs daily at 09:00 Africa/Accra. The function
 * itself decides whether to send (matching the reminder_days setting).
 */
export async function GET(request: NextRequest) {
  if (!isAuthorisedCron(request)) {
    return NextResponse.json({ ok: false }, { status: 401 });
  }

  const supabase = createSupabaseServiceClient();

  const { data: settings } = await supabase
    .from("settings")
    .select("key, value")
    .in("key", ["reminder_days", "monthly_contribution_amount"]);

  const reminderDays = (settings?.find((s) => s.key === "reminder_days")?.value as number[]) ?? [1, 7, 14, 21];
  const amount = Number(
    settings?.find((s) => s.key === "monthly_contribution_amount")?.value ??
      config.monthlyContribution,
  );

  const dayOfMonth = new Date().getUTCDate();
  if (!reminderDays.includes(dayOfMonth)) {
    return NextResponse.json({ ok: true, skipped: true, dayOfMonth });
  }

  const month = monthKey();
  const { data, error } = await supabase.rpc("members_owing_month", {
    p_month: month,
  });
  if (error) {
    return NextResponse.json(
      { ok: false, message: error.message },
      { status: 500 },
    );
  }
  const rows = (data ?? []) as Array<{
    member_id: string;
    full_name: string;
    email: string;
    whatsapp_phone: string | null;
    notify_email: boolean;
    notify_whatsapp: boolean;
  }>;

  let sent = 0;
  for (const r of rows) {
    const member = {
      id: r.member_id,
      full_name: r.full_name,
      email: r.email,
      phone: r.whatsapp_phone ?? "",
      whatsapp_phone: r.whatsapp_phone,
      notify_email: r.notify_email,
      notify_whatsapp: r.notify_whatsapp,
    };
    const tpl = emailTemplates.contributionReminder({
      name: r.full_name,
      month,
      amount,
      payUrl: `${config.appUrl}/dashboard/contributions`,
    });
    const e = await notifyEmail({
      member,
      template: "contribution_reminder",
      subject: tpl.subject,
      html: tpl.html,
    });
    const w = await notifyWhatsApp({
      member,
      template: "contribution_reminder",
      message: `Hi ${r.full_name.split(" ")[0]}, your ${formatMonth(month)} contribution of ${formatCedi(amount)} is outstanding. Pay here: ${config.appUrl}/dashboard/contributions`,
    });
    if (e.ok || w.ok) sent += 1;
  }

  return NextResponse.json({ ok: true, sent, total: rows.length, dayOfMonth });
}
