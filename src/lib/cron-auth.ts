import type { NextRequest } from "next/server";

/**
 * Guard cron endpoints with either a `Authorization: Bearer <CRON_SECRET>`
 * header or Vercel's signed `x-vercel-cron` request header.
 */
export function isAuthorisedCron(request: NextRequest): boolean {
  if (request.headers.get("x-vercel-cron")) return true;
  const auth = request.headers.get("authorization") || "";
  const secret = process.env.CRON_SECRET;
  if (!secret) return false;
  return auth === `Bearer ${secret}`;
}
