import { NextResponse, type NextRequest } from "next/server";
import { isAuthorisedCron } from "@/lib/cron-auth";
import { createSupabaseServiceClient } from "@/lib/supabase/server";
import { emailTemplates, notifyEmail, notifyWhatsApp } from "@/lib/notifications";
import { config } from "@/lib/config";
import { formatDate } from "@/lib/utils";

/**
 * Send a reminder when an event is 7 days away and again 1 day away.
 */
export async function GET(request: NextRequest) {
  if (!isAuthorisedCron(request)) {
    return NextResponse.json({ ok: false }, { status: 401 });
  }
  const supabase = createSupabaseServiceClient();

  const targets = [7, 1]
    .map((d) => {
      const dt = new Date();
      dt.setUTCDate(dt.getUTCDate() + d);
      return dt.toISOString().slice(0, 10);
    });

  const { data: events, error } = await supabase
    .from("events")
    .select("id, title, event_date, location, status")
    .in("event_date", targets)
    .neq("status", "cancelled");

  if (error) {
    return NextResponse.json(
      { ok: false, message: error.message },
      { status: 500 },
    );
  }
  if (!events?.length) {
    return NextResponse.json({ ok: true, sent: 0, events: 0 });
  }

  const { data: members } = await supabase
    .from("members")
    .select(
      "id, full_name, email, phone, whatsapp_phone, notify_email, notify_whatsapp",
    )
    .eq("status", "active");

  let sent = 0;
  for (const e of events) {
    for (const m of members ?? []) {
      const tpl = emailTemplates.eventReminder({
        name: m.full_name,
        eventTitle: e.title,
        eventDate: formatDate(e.event_date),
        location: e.location ?? "—",
        rsvpUrl: `${config.appUrl}/dashboard/events`,
      });
      const r1 = await notifyEmail({
        member: m,
        template: "event_reminder",
        subject: tpl.subject,
        html: tpl.html,
      });
      const r2 = await notifyWhatsApp({
        member: m,
        template: "event_reminder",
        message: `Reminder: ${e.title} on ${formatDate(e.event_date)}${e.location ? ` at ${e.location}` : ""}. RSVP: ${config.appUrl}/dashboard/events`,
      });
      if (r1.ok || r2.ok) sent += 1;
    }
  }

  return NextResponse.json({ ok: true, sent, events: events.length });
}
