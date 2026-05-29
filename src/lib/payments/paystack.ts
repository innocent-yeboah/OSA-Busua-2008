import "server-only";
import crypto from "node:crypto";
import { withRetry, toPesewas } from "@/lib/utils";

const BASE = "https://api.paystack.co";

function secretKey(): string {
  const k = process.env.PAYSTACK_SECRET_KEY;
  if (!k) throw new Error("PAYSTACK_SECRET_KEY is not set");
  return k;
}

export interface PaystackInitInput {
  email: string;
  amount: number; // in GHS
  reference: string;
  callbackUrl: string;
  metadata?: Record<string, unknown>;
  channels?: Array<
    "card" | "bank" | "ussd" | "qr" | "mobile_money" | "bank_transfer"
  >;
}

export interface PaystackInitResult {
  ok: boolean;
  authorizationUrl?: string;
  accessCode?: string;
  reference?: string;
  error?: string;
}

/**
 * Initialise a Paystack transaction and return the hosted checkout URL.
 * Currency is GHS (Ghana). Amount is converted from cedis to pesewas.
 */
export async function initialisePaystack(
  input: PaystackInitInput,
): Promise<PaystackInitResult> {
  try {
    const res = await withRetry(() =>
      fetch(`${BASE}/transaction/initialize`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${secretKey()}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: input.email,
          amount: toPesewas(input.amount),
          currency: "GHS",
          reference: input.reference,
          callback_url: input.callbackUrl,
          metadata: input.metadata ?? {},
          channels: input.channels ?? [
            "card",
            "mobile_money",
            "bank_transfer",
            "ussd",
          ],
        }),
        cache: "no-store",
      }),
    );

    const json = (await res.json()) as {
      status: boolean;
      message: string;
      data?: { authorization_url: string; access_code: string; reference: string };
    };

    if (!res.ok || !json.status || !json.data) {
      return { ok: false, error: json.message || `HTTP ${res.status}` };
    }
    return {
      ok: true,
      authorizationUrl: json.data.authorization_url,
      accessCode: json.data.access_code,
      reference: json.data.reference,
    };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : String(err) };
  }
}

export interface PaystackVerifyResult {
  ok: boolean;
  status?: string; // 'success' | 'failed' | ...
  amount?: number; // in GHS
  currency?: string;
  paidAt?: string;
  channel?: string;
  customerEmail?: string;
  reference?: string;
  metadata?: Record<string, unknown>;
  raw?: unknown;
  error?: string;
}

export async function verifyPaystack(
  reference: string,
): Promise<PaystackVerifyResult> {
  try {
    const res = await withRetry(() =>
      fetch(`${BASE}/transaction/verify/${encodeURIComponent(reference)}`, {
        headers: { Authorization: `Bearer ${secretKey()}` },
        cache: "no-store",
      }),
    );
    const json = (await res.json()) as {
      status: boolean;
      message: string;
      data?: {
        status: string;
        amount: number;
        currency: string;
        paid_at: string;
        channel: string;
        reference: string;
        customer: { email: string };
        metadata?: Record<string, unknown>;
      };
    };
    if (!res.ok || !json.status || !json.data) {
      return { ok: false, error: json.message || `HTTP ${res.status}` };
    }
    return {
      ok: true,
      status: json.data.status,
      amount: json.data.amount / 100,
      currency: json.data.currency,
      paidAt: json.data.paid_at,
      channel: json.data.channel,
      reference: json.data.reference,
      customerEmail: json.data.customer.email,
      metadata: json.data.metadata,
      raw: json.data,
    };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : String(err) };
  }
}

/**
 * Verify the HMAC-SHA512 signature Paystack sends on every webhook.
 */
export function verifyPaystackSignature(
  rawBody: string,
  signature: string | null,
): boolean {
  if (!signature) return false;
  const expected = crypto
    .createHmac("sha512", secretKey())
    .update(rawBody)
    .digest("hex");
  try {
    return crypto.timingSafeEqual(
      Buffer.from(expected),
      Buffer.from(signature),
    );
  } catch {
    return false;
  }
}
