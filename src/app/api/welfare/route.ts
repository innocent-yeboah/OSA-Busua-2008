import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { requireMember } from "@/lib/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { emailTemplates, notifyEmail } from "@/lib/notifications";

const schema = z.object({
  request_type: z.enum([
    "childbirth",
    "naming",
    "wedding",
    "funeral",
    "illness",
    "accident",
    "emergency",
    "other",
  ]),
  title: z.string().trim().min(2),
  description: z.string().trim().min(5),
  amount_requested: z.union([z.string(), z.number(), z.null()]).optional(),
  beneficiary_name: z.string().nullable().optional(),
  event_date: z.union([z.string(), z.null()]).optional(),
});

export async function POST(request: NextRequest) {
  const member = await requireMember();
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, message: "Invalid request" },
      { status: 400 },
    );
  }
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, message: parsed.error.issues[0]?.message ?? "Invalid input" },
      { status: 400 },
    );
  }
  const supabase = createSupabaseServerClient();
  const amount =
    parsed.data.amount_requested === null ||
    parsed.data.amount_requested === undefined ||
    parsed.data.amount_requested === ""
      ? null
      : Number(parsed.data.amount_requested);

  const { error } = await supabase.from("welfare_requests").insert({
    member_id: member.id,
    request_type: parsed.data.request_type,
    title: parsed.data.title,
    description: parsed.data.description,
    amount_requested: amount,
    beneficiary_name: parsed.data.beneficiary_name || null,
    event_date: parsed.data.event_date || null,
    status: "pending",
  });

  if (error) {
    return NextResponse.json(
      { ok: false, message: error.message },
      { status: 500 },
    );
  }

  // Best-effort acknowledgement email.
  const tpl = emailTemplates.welfareReceived({
    name: member.full_name,
    title: parsed.data.title,
    status: "pending",
  });
  void notifyEmail({
    member,
    template: "welfare_received",
    subject: tpl.subject,
    html: tpl.html,
  });

  return NextResponse.json({ ok: true });
}
