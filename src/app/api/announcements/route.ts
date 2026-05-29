import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { createSupabaseServiceClient } from "@/lib/supabase/server";
import { emailTemplates, notifyEmail, notifyWhatsApp } from "@/lib/notifications";

const schema = z.object({
  title: z.string().trim().min(2),
  content: z.string().trim().min(2),
  is_public: z.boolean().optional(),
  pinned: z.boolean().optional(),
  send_email: z.boolean().optional(),
  send_whatsapp: z.boolean().optional(),
  author_id: z.string().uuid(),
});

export async function POST(request: NextRequest) {
  await requireAdmin();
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
  const payload = parsed.data;

  const supabase = createSupabaseServiceClient();
  const { data: row, error } = await supabase
    .from("announcements")
    .insert({
      title: payload.title,
      content: payload.content,
      is_public: payload.is_public ?? false,
      pinned: payload.pinned ?? false,
      send_email: payload.send_email ?? false,
      send_whatsapp: payload.send_whatsapp ?? false,
      author_id: payload.author_id,
      published_at: new Date().toISOString(),
    })
    .select("id")
    .single();

  if (error || !row) {
    return NextResponse.json(
      { ok: false, message: error?.message ?? "Failed to publish" },
      { status: 500 },
    );
  }

  if (payload.send_email || payload.send_whatsapp) {
    const { data: members } = await supabase
      .from("members")
      .select(
        "id, full_name, email, phone, whatsapp_phone, notify_email, notify_whatsapp",
      )
      .eq("status", "active");

    if (members) {
      // Fire-and-forget; failures land in the notifications log.
      void Promise.all(
        members.map(async (m) => {
          if (payload.send_email) {
            const tpl = emailTemplates.announcement({
              title: payload.title,
              content: payload.content,
            });
            await notifyEmail({
              member: m,
              template: "announcement",
              subject: tpl.subject,
              html: tpl.html,
            });
          }
          if (payload.send_whatsapp) {
            await notifyWhatsApp({
              member: m,
              template: "announcement",
              message: `📣 ${payload.title}\n\n${payload.content}`,
            });
          }
        }),
      );
    }
  }

  return NextResponse.json({ ok: true, id: row.id });
}
