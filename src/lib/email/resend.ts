import "server-only";
import { Resend } from "resend";
import { config } from "@/lib/config";
import { withRetry } from "@/lib/utils";

let _client: Resend | null = null;
function client(): Resend | null {
  const key = process.env.RESEND_API_KEY;
  if (!key) return null;
  if (!_client) _client = new Resend(key);
  return _client;
}

const FROM =
  process.env.RESEND_FROM_EMAIL ||
  `${config.appName} <noreply@example.com>`;

export interface SendEmailInput {
  to: string | string[];
  subject: string;
  html: string;
  text?: string;
  replyTo?: string;
}

/**
 * Send a transactional email via Resend.
 *
 * Silently no-ops (and returns `{ skipped: true }`) when `RESEND_API_KEY`
 * is not configured — keeps local development friction-free.
 */
export async function sendEmail(
  input: SendEmailInput,
): Promise<{ ok: boolean; id?: string; skipped?: boolean; error?: string }> {
  const resend = client();
  if (!resend) {
    return { ok: false, skipped: true, error: "RESEND_API_KEY not set" };
  }
  try {
    const res = await withRetry(() =>
      resend.emails.send({
        from: FROM,
        to: input.to,
        subject: input.subject,
        html: input.html,
        text: input.text,
        replyTo: input.replyTo,
      }),
    );
    if (res.error) return { ok: false, error: res.error.message };
    return { ok: true, id: res.data?.id };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : String(err) };
  }
}
