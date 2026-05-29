import "server-only";
import { withRetry, normaliseGhPhone } from "@/lib/utils";

/**
 * CallMeBot WhatsApp sender (free, per-recipient API key required).
 *
 * Each recipient must first message the CallMeBot WhatsApp number once
 * to obtain their personal API key, which we store on `members.referral_code`
 * adjacent column (or a dedicated column you can add). For the launch
 * implementation we accept the key as a parameter.
 *
 * In production, replace with the WhatsApp Cloud API (`sendViaCloudApi`).
 */
export interface SendWhatsAppInput {
  /** Recipient phone in E.164 (e.g. +233244123456) or local Ghanaian. */
  to: string;
  message: string;
  /** Per-recipient CallMeBot API key. Falls back to env default. */
  apiKey?: string;
}

export async function sendWhatsAppViaCallMeBot(
  input: SendWhatsAppInput,
): Promise<{ ok: boolean; skipped?: boolean; error?: string }> {
  const apiKey = input.apiKey || process.env.CALLMEBOT_API_KEY;
  const phone = normaliseGhPhone(input.to);
  if (!phone) return { ok: false, error: "Invalid phone number" };
  if (!apiKey) return { ok: false, skipped: true, error: "No CallMeBot key" };

  const url = new URL("https://api.callmebot.com/whatsapp.php");
  url.searchParams.set("phone", phone.replace("+", ""));
  url.searchParams.set("text", input.message);
  url.searchParams.set("apikey", apiKey);

  try {
    const res = await withRetry(() =>
      fetch(url.toString(), { method: "GET", cache: "no-store" }),
    );
    if (!res.ok) return { ok: false, error: `HTTP ${res.status}` };
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : String(err),
    };
  }
}

/**
 * WhatsApp Cloud API (Meta) sender. Use when the association has
 * graduated to a Business Account.
 */
export async function sendWhatsAppViaCloudApi(input: {
  to: string;
  body: string;
}): Promise<{ ok: boolean; skipped?: boolean; error?: string }> {
  const phoneId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  const token = process.env.WHATSAPP_ACCESS_TOKEN;
  if (!phoneId || !token) {
    return { ok: false, skipped: true, error: "Cloud API not configured" };
  }
  const to = normaliseGhPhone(input.to)?.replace("+", "");
  if (!to) return { ok: false, error: "Invalid phone" };

  try {
    const res = await withRetry(() =>
      fetch(`https://graph.facebook.com/v20.0/${phoneId}/messages`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          messaging_product: "whatsapp",
          to,
          type: "text",
          text: { body: input.body },
        }),
        cache: "no-store",
      }),
    );
    if (!res.ok) {
      const txt = await res.text().catch(() => "");
      return { ok: false, error: `HTTP ${res.status} ${txt}` };
    }
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : String(err),
    };
  }
}

/**
 * Unified sender — prefers Cloud API when configured, falls back to CallMeBot.
 */
export async function sendWhatsApp(input: {
  to: string;
  message: string;
  callMeBotKey?: string;
}) {
  if (process.env.WHATSAPP_PHONE_NUMBER_ID && process.env.WHATSAPP_ACCESS_TOKEN) {
    return sendWhatsAppViaCloudApi({ to: input.to, body: input.message });
  }
  return sendWhatsAppViaCallMeBot({
    to: input.to,
    message: input.message,
    apiKey: input.callMeBotKey,
  });
}
