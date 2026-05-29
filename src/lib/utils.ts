import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Tailwind-aware class joiner. Use everywhere instead of string templates
 * so conflicting classes (e.g. `p-2 p-4`) are resolved deterministically.
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const GHS = new Intl.NumberFormat("en-GH", {
  style: "currency",
  currency: "GHS",
  minimumFractionDigits: 2,
});

export function formatCedi(amount: number | string | null | undefined): string {
  const n =
    typeof amount === "string"
      ? Number.parseFloat(amount)
      : typeof amount === "number"
        ? amount
        : 0;
  if (!Number.isFinite(n)) return "GH₵0.00";
  return GHS.format(n).replace("GHS", "GH₵");
}

export function formatDate(
  value: string | Date | null | undefined,
  opts?: Intl.DateTimeFormatOptions,
): string {
  if (!value) return "—";
  const d = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-GH", {
    year: "numeric",
    month: "short",
    day: "numeric",
    ...opts,
  });
}

export function formatMonth(value: string | Date): string {
  const d = value instanceof Date ? value : new Date(value);
  return d.toLocaleDateString("en-GH", { year: "numeric", month: "long" });
}

export function initials(name: string | null | undefined): string {
  if (!name) return "OS";
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");
}

/**
 * Return the first word of a name (e.g. "Innocent Golden" → "Innocent").
 * Always returns a string — never undefined — so callers can compose
 * greetings safely with `noUncheckedIndexedAccess`.
 */
export function firstName(name: string | null | undefined): string {
  if (!name) return "friend";
  const first = name.trim().split(/\s+/)[0];
  return first || "friend";
}

/**
 * Normalise a Ghanaian phone number to E.164 (e.g. +233244123456).
 * Accepts forms like 0244 123 456 / 233244123456 / +233 244 123 456.
 * Returns null when the input does not look like a valid GH number.
 */
export function normaliseGhPhone(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const digits = raw.replace(/[^\d]/g, "");
  if (!digits) return null;
  if (digits.startsWith("233") && digits.length === 12) return `+${digits}`;
  if (digits.startsWith("0") && digits.length === 10)
    return `+233${digits.slice(1)}`;
  if (digits.length === 9) return `+233${digits}`;
  return null;
}

/**
 * Format an amount as a Paystack-ready integer in pesewas (GHS × 100).
 */
export function toPesewas(amount: number): number {
  return Math.round(amount * 100);
}

/**
 * Retry a promise factory with exponential backoff.
 *
 * @example
 *   const data = await withRetry(() => fetch(url).then(r => r.json()));
 */
export async function withRetry<T>(
  factory: () => Promise<T>,
  opts: { attempts?: number; baseMs?: number } = {},
): Promise<T> {
  const attempts = opts.attempts ?? 3;
  const baseMs = opts.baseMs ?? 300;
  let lastError: unknown;
  for (let i = 0; i < attempts; i++) {
    try {
      return await factory();
    } catch (err) {
      lastError = err;
      if (i === attempts - 1) break;
      await new Promise((r) => setTimeout(r, baseMs * 2 ** i));
    }
  }
  throw lastError instanceof Error ? lastError : new Error(String(lastError));
}

export function monthKey(date: Date = new Date()): string {
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}-01`;
}

export function generateReference(prefix = "OSA"): string {
  const ts = Date.now().toString(36).toUpperCase();
  const rand = Math.random().toString(36).slice(2, 8).toUpperCase();
  return `${prefix}-${ts}-${rand}`;
}
