import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { createSupabaseServiceClient } from "@/lib/supabase/server";
import { emailTemplates, notifyEmail, notifyWhatsApp } from "@/lib/notifications";
import { config } from "@/lib/config";
import { monthKey, formatCedi, formatMonth } from "@/lib/utils";

const schema = z.object({
  month: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
});

export async function POST(request: NextRequest) {
  await requireAdmin();
  const body = (await request.json().catch(() => ({}))) as unknown;
  const parsed = schema.safeParse(body);
  const month = parsed.success && parsed.data.month ? parsed.data.month : monthKey();

  const supabase = createSupabaseServiceClient();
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

  const { data: settings } = await supabase
    .from("settings")
    .select("value")
    .eq("key", "monthly_contribution_amount")
    .maybeSingle();
  const amount = Number(settings?.value ?? config.monthlyContribution);

  let sent = 0;
  await Promise.all(
    rows.map(async (r) => {
      const memberLike = {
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
        member: memberLike,
        template: "contribution_reminder",
        subject: tpl.subject,
        html: tpl.html,
      });
      const w = await notifyWhatsApp({
        member: memberLike,
        template: "contribution_reminder",
        message: `Hi ${r.full_name.split(" ")[0]}, your ${formatMonth(month)} contribution of ${formatCedi(amount)} is outstanding. Pay quickly here: ${config.appUrl}/dashboard/contributions`,
      });
      if (e.ok || w.ok) sent += 1;
    }),
  );

  return NextResponse.json({ ok: true, sent, total: rows.length });
}
