import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { sendEmail } from "@/lib/email/resend";
import { config } from "@/lib/config";

const schema = z.object({
  name: z.string().trim().min(2),
  email: z.string().email(),
  phone: z.string().optional(),
  message: z.string().trim().min(5),
});

export async function POST(request: NextRequest) {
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
  const { name, email, phone, message } = parsed.data;

  const html = `
    <p><strong>${escape(name)}</strong> &lt;${escape(email)}&gt; wrote:</p>
    ${phone ? `<p>Phone: ${escape(phone)}</p>` : ""}
    <p style="white-space:pre-wrap;">${escape(message)}</p>
  `;

  const res = await sendEmail({
    to: config.supportEmail,
    subject: `Contact form · ${name}`,
    html,
    replyTo: email,
  });

  if (!res.ok && !res.skipped) {
    return NextResponse.json(
      { ok: false, message: res.error ?? "Couldn't send right now." },
      { status: 500 },
    );
  }
  return NextResponse.json({ ok: true });
}

function escape(s: string) {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}
