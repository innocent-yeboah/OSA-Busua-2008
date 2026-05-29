import { NextResponse, type NextRequest } from "next/server";
import { verifyPaystack } from "@/lib/payments/paystack";
import { markContributionPaid } from "@/lib/payments/record-payment";

/**
 * Browser-redirect callback after the user finishes the Paystack checkout.
 * We verify with the Paystack API (defence-in-depth alongside the webhook).
 */
export async function GET(request: NextRequest) {
  const url = new URL(request.url);
  const reference = url.searchParams.get("reference");
  if (!reference) {
    return NextResponse.redirect(
      new URL("/dashboard/contributions?status=failed", url),
    );
  }

  const v = await verifyPaystack(reference);
  if (!v.ok || v.status !== "success") {
    return NextResponse.redirect(
      new URL(
        `/dashboard/contributions?status=failed&reference=${reference}`,
        url,
      ),
    );
  }

  await markContributionPaid({
    reference,
    paidAt: v.paidAt,
    channel: v.channel,
  });

  return NextResponse.redirect(
    new URL(
      `/dashboard/contributions?status=success&reference=${reference}`,
      url,
    ),
  );
}
