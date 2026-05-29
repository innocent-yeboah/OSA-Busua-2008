import { NextResponse, type NextRequest } from "next/server";
import { verifyPaystackSignature } from "@/lib/payments/paystack";
import { markContributionPaid } from "@/lib/payments/record-payment";

/**
 * Paystack server-to-server webhook (signed with HMAC-SHA512).
 *
 * We only act on `charge.success` events that contain a known reference.
 */
export async function POST(request: NextRequest) {
  const raw = await request.text();
  const sig = request.headers.get("x-paystack-signature");

  if (!verifyPaystackSignature(raw, sig)) {
    return NextResponse.json(
      { ok: false, message: "Invalid signature" },
      { status: 401 },
    );
  }

  let event: { event: string; data: { reference: string; paid_at: string; channel: string } };
  try {
    event = JSON.parse(raw);
  } catch {
    return NextResponse.json(
      { ok: false, message: "Bad JSON" },
      { status: 400 },
    );
  }

  if (event.event === "charge.success" && event.data?.reference) {
    await markContributionPaid({
      reference: event.data.reference,
      paidAt: event.data.paid_at,
      channel: event.data.channel,
    });
  }

  return NextResponse.json({ ok: true });
}
