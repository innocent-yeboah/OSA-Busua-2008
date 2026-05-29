import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import {
  createSupabaseServerClient,
  createSupabaseServiceClient,
} from "@/lib/supabase/server";
import { sendWelcomeEmail } from "@/lib/notifications";
import { normaliseGhPhone } from "@/lib/utils";
import { config } from "@/lib/config";

const schema = z.object({
  fullName: z.string().trim().min(2, "Please share your full name."),
  email: z.string().email("That email doesn't look right."),
  phone: z.string().trim().min(7, "We need a phone number we can reach."),
  password: z.string().min(8, "Use at least 8 characters."),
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
  const { fullName, email, phone, password } = parsed.data;
  const normalisedPhone = normaliseGhPhone(phone) ?? phone;

  const supabase = createSupabaseServerClient();
  const { data: signUp, error: signUpError } = await supabase.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: `${config.appUrl}/auth/callback?next=/dashboard`,
      data: { full_name: fullName, phone: normalisedPhone },
    },
  });

  if (signUpError) {
    return NextResponse.json(
      { ok: false, message: signUpError.message },
      { status: 400 },
    );
  }
  if (!signUp.user) {
    return NextResponse.json(
      { ok: false, message: "We couldn't create your account just now." },
      { status: 500 },
    );
  }

  // Use service role for the membership row so the freshly-created user is
  // guaranteed to have a profile even before they verify their email.
  const admin = createSupabaseServiceClient();

  const isInitialAdmin =
    !!process.env.INITIAL_ADMIN_EMAIL &&
    email.toLowerCase() === process.env.INITIAL_ADMIN_EMAIL.toLowerCase();

  const { data: memberRow, error: memberError } = await admin
    .from("members")
    .upsert(
      {
        user_id: signUp.user.id,
        full_name: fullName,
        email,
        phone: normalisedPhone,
        whatsapp_phone: normalisedPhone,
        is_admin: isInitialAdmin,
        role: isInitialAdmin ? "admin" : "member",
      },
      { onConflict: "email" },
    )
    .select("id, email, full_name, notify_email")
    .single();

  if (memberError || !memberRow) {
    return NextResponse.json(
      {
        ok: false,
        message:
          memberError?.message ??
          "Your account was created but the profile failed to save.",
      },
      { status: 500 },
    );
  }

  // Best-effort welcome email — never block the response.
  void sendWelcomeEmail(
    {
      id: memberRow.id,
      email: memberRow.email,
      full_name: memberRow.full_name,
      notify_email: memberRow.notify_email,
    },
    `${config.appUrl}/login`,
  );

  // When email confirmations are enabled (default), Supabase will not set
  // a session until the user clicks the verification link.
  const hasSession = !!signUp.session;
  return NextResponse.json({
    ok: true,
    needsVerification: !hasSession,
  });
}
