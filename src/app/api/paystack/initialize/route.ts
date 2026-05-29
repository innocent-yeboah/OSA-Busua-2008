import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { requireMember } from "@/lib/auth";
import { createSupabaseServiceClient } from "@/lib/supabase/server";
import { initialisePaystack } from "@/lib/payments/paystack";
import { generateReference, monthKey } from "@/lib/utils";
import { config } from "@/lib/config";

const schema = z.object({
  amount: z.number().positive(),
  month: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  purpose: z.enum(["contribution", "welfare", "donation"]).default("contribution"),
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
  const { amount, month, purpose } = parsed.data;
  const targetMonth = month ?? monthKey();

  const admin = createSupabaseServiceClient();
  const reference = generateReference(purpose === "contribution" ? "OSA-CT" : "OSA");

  // Insert / upsert a pending contribution row for contributions.
  if (purpose === "contribution") {
    const { error } = await admin.from("contributions").upsert(
      {
        member_id: member.id,
        amount,
        month: targetMonth,
        status: "pending",
        payment_method: "mobile_money",
        reference,
      },
      { onConflict: "member_id,month" },
    );
    if (error) {
      return NextResponse.json(
        { ok: false, message: error.message },
        { status: 500 },
      );
    }
  }

  const init = await initialisePaystack({
    email: member.email,
    amount,
    reference,
    callbackUrl: `${config.appUrl}/api/paystack/callback?reference=${encodeURIComponent(reference)}`,
    channels: ["mobile_money", "card", "bank_transfer", "ussd"],
    metadata: {
      member_id: member.id,
      purpose,
      month: targetMonth,
    },
  });

  if (!init.ok || !init.authorizationUrl) {
    return NextResponse.json(
      { ok: false, message: init.error ?? "Couldn't reach Paystack." },
      { status: 502 },
    );
  }

  return NextResponse.json({
    ok: true,
    url: init.authorizationUrl,
    reference,
  });
}
