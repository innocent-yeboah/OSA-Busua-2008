import "server-only";
import { withRetry } from "@/lib/utils";

/**
 * MTN MoMo Collections API (lightweight wrapper).
 *
 * For most associations on Ghana cedi rails, Paystack mobile-money checkout
 * is the recommended path — it already supports MTN, Vodafone, and AirtelTigo.
 * This module exists for organisations that need a direct integration.
 *
 * Sandbox: https://momodeveloper.mtn.com
 */
const BASE =
  process.env.MOMO_ENVIRONMENT === "production"
    ? "https://proxy.momoapi.mtn.com"
    : "https://sandbox.momodeveloper.mtn.com";

function env() {
  const subKey = process.env.MOMO_SUBSCRIPTION_KEY;
  const userId = process.env.MOMO_API_USER_ID;
  const apiKey = process.env.MOMO_API_KEY;
  const envName = process.env.MOMO_ENVIRONMENT || "sandbox";
  const callbackHost = process.env.MOMO_CALLBACK_HOST || "";
  if (!subKey || !userId || !apiKey) {
    throw new Error("MoMo credentials are not configured");
  }
  return { subKey, userId, apiKey, envName, callbackHost };
}

async function getAccessToken(): Promise<string> {
  const { subKey, userId, apiKey } = env();
  const basic = Buffer.from(`${userId}:${apiKey}`).toString("base64");
  const res = await withRetry(() =>
    fetch(`${BASE}/collection/token/`, {
      method: "POST",
      headers: {
        Authorization: `Basic ${basic}`,
        "Ocp-Apim-Subscription-Key": subKey,
      },
      cache: "no-store",
    }),
  );
  if (!res.ok) throw new Error(`MoMo token HTTP ${res.status}`);
  const json = (await res.json()) as { access_token: string };
  return json.access_token;
}

export interface MomoRequestToPayInput {
  amount: number; // GHS
  currency?: "GHS" | "EUR";
  externalId: string;
  payerMsisdn: string; // e.g. 233244123456
  payerMessage: string;
  payeeNote: string;
  referenceId: string; // UUID v4
}

/**
 * Initiate a request-to-pay (collection) on the payer's mobile-money wallet.
 */
export async function momoRequestToPay(input: MomoRequestToPayInput) {
  const token = await getAccessToken();
  const { subKey, envName, callbackHost } = env();
  const res = await withRetry(() =>
    fetch(`${BASE}/collection/v1_0/requesttopay`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "X-Reference-Id": input.referenceId,
        "X-Target-Environment": envName,
        "Ocp-Apim-Subscription-Key": subKey,
        "Content-Type": "application/json",
        ...(callbackHost ? { "X-Callback-Url": callbackHost } : {}),
      },
      body: JSON.stringify({
        amount: input.amount.toFixed(2),
        currency: input.currency ?? "GHS",
        externalId: input.externalId,
        payer: { partyIdType: "MSISDN", partyId: input.payerMsisdn },
        payerMessage: input.payerMessage,
        payeeNote: input.payeeNote,
      }),
      cache: "no-store",
    }),
  );
  if (res.status !== 202) {
    const txt = await res.text().catch(() => "");
    throw new Error(`MoMo requestToPay HTTP ${res.status} ${txt}`);
  }
  return { referenceId: input.referenceId };
}

export async function momoGetStatus(referenceId: string) {
  const token = await getAccessToken();
  const { subKey, envName } = env();
  const res = await withRetry(() =>
    fetch(`${BASE}/collection/v1_0/requesttopay/${referenceId}`, {
      headers: {
        Authorization: `Bearer ${token}`,
        "X-Target-Environment": envName,
        "Ocp-Apim-Subscription-Key": subKey,
      },
      cache: "no-store",
    }),
  );
  if (!res.ok) throw new Error(`MoMo status HTTP ${res.status}`);
  return (await res.json()) as {
    amount: string;
    currency: string;
    externalId: string;
    status: "PENDING" | "SUCCESSFUL" | "FAILED";
    reason?: string;
  };
}
