import { NextResponse, type NextRequest } from "next/server";
import { isAuthorisedCron } from "@/lib/cron-auth";
import { createSupabaseServiceClient } from "@/lib/supabase/server";
import { emailTemplates, notifyEmail, notifyWhatsApp } from "@/lib/notifications";

export async function GET(request: NextRequest) {
  if (!isAuthorisedCron(request)) {
    return NextResponse.json({ ok: false }, { status: 401 });
  }

  const supabase = createSupabaseServiceClient();
  const { data, error } = await supabase.rpc("members_birthday_today");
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
    whatsapp_phone: string;
  }>;

  let sent = 0;
  for (const r of rows) {
    const member = {
      id: r.member_id,
      full_name: r.full_name,
      email: r.email,
      phone: r.whatsapp_phone,
      whatsapp_phone: r.whatsapp_phone,
      notify_email: true,
      notify_whatsapp: true,
    };
    const tpl = emailTemplates.birthday({ name: r.full_name });
    const e = await notifyEmail({
      member,
      template: "birthday",
      subject: tpl.subject,
      html: tpl.html,
    });
    const w = await notifyWhatsApp({
      member,
      template: "birthday",
      message: `Happy birthday, ${r.full_name.split(" ")[0]}! 🎉 From the Old Skull family — wishing you health, joy, and quiet wins.`,
    });
    if (e.ok || w.ok) sent += 1;
  }

  return NextResponse.json({ ok: true, sent, total: rows.length });
}
