import { NextResponse, type NextRequest } from "next/server";
import { isAuthorisedCron } from "@/lib/cron-auth";
import { createSupabaseServiceClient } from "@/lib/supabase/server";
import { sendEmail } from "@/lib/email/resend";
import { config } from "@/lib/config";
import { formatCedi, formatMonth, monthKey } from "@/lib/utils";

/**
 * Monthly financial summary delivered to leadership on the 1st of each month.
 */
export async function GET(request: NextRequest) {
  if (!isAuthorisedCron(request)) {
    return NextResponse.json({ ok: false }, { status: 401 });
  }
  const supabase = createSupabaseServiceClient();

  const today = new Date();
  if (today.getUTCDate() !== 1) {
    return NextResponse.json({ ok: true, skipped: true });
  }

  const { data: summary } = await supabase
    .from("v_treasury_summary")
    .select("*")
    .maybeSingle();

  const last = new Date();
  last.setUTCMonth(last.getUTCMonth() - 1);
  const lastMonth = monthKey(last);

  const { data: monthly } = await supabase
    .from("v_monthly_contributions")
    .select("*")
    .eq("month", lastMonth)
    .maybeSingle();

  const { data: leaders } = await supabase
    .from("members")
    .select("email, full_name")
    .or("is_admin.eq.true,role.in.(chairperson,secretary,treasurer)");

  if (!leaders?.length) {
    return NextResponse.json({ ok: true, skipped: true, reason: "no leaders" });
  }

  const html = `
    <h2 style="font-family:Nunito,sans-serif;">Monthly summary · ${formatMonth(lastMonth)}</h2>
    <p>Here is the executive snapshot for ${formatMonth(lastMonth)}.</p>
    <ul>
      <li>Total collected (lifetime): <strong>${formatCedi(Number(summary?.total_collected ?? 0))}</strong></li>
      <li>Total spent (lifetime): <strong>${formatCedi(Number(summary?.total_spent ?? 0))}</strong></li>
      <li>Balance: <strong>${formatCedi(Number(summary?.balance ?? 0))}</strong></li>
      <li>Active members: <strong>${summary?.active_members ?? 0}</strong></li>
      <li>${formatMonth(lastMonth)} collected: <strong>${formatCedi(Number(monthly?.total_collected ?? 0))}</strong> (${monthly?.paid_count ?? 0} paid, ${monthly?.pending_count ?? 0} pending)</li>
    </ul>
    <p>Open the admin reports: <a href="${config.appUrl}/admin/reports">${config.appUrl}/admin/reports</a></p>
  `;

  await sendEmail({
    to: leaders.map((l) => l.email),
    subject: `Monthly summary · ${formatMonth(lastMonth)}`,
    html,
  });

  return NextResponse.json({ ok: true, recipients: leaders.length });
}
