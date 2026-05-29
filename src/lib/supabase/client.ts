"use client";

import { createBrowserClient } from "@supabase/ssr";

/**
 * Supabase client for browser components.
 *
 * Uses the anon key — all writes go through RLS.
 * Never call this from server code; use `@/lib/supabase/server` instead.
 */
export function createSupabaseBrowserClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anon) {
    throw new Error(
      "Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY",
    );
  }
  return createBrowserClient(url, anon);
}
