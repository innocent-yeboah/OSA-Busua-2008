import Link from "next/link";
import { ArrowRight, PlayCircle, Sparkles } from "lucide-react";
import { config } from "@/lib/config";
import { formatCedi } from "@/lib/utils";
import type { TreasurySummary } from "@/lib/types/database";

/**
 * Cinematic, photo-free hero for the public landing page.
 *
 * Composition (bottom → top):
 *   1. Deep brand-navy ground with a subtle dot-grid pattern.
 *   2. Two large soft glow orbs (gold + accent green) for warmth.
 *   3. A delicate aurora gradient sweeping diagonally across the hero.
 *   4. Eyebrow tag with a pulsing gold dot.
 *   5. Headline with an animated gold underline drawing on the keyword.
 *   6. CTAs: primary gold "Join the family", secondary glass "Watch our story".
 *   7. Right side (desktop): a stylised OSA emblem — a quiet, brand-aligned
 *      visual anchor that replaces the photo collage with something the
 *      association literally owns.
 *   8. Transparency snapshot strip pulled from `v_treasury_summary`.
 *
 * Animations respect `prefers-reduced-motion` via the global rule in globals.css.
 */
export function Hero({ summary }: { summary: TreasurySummary | null }) {
  return (
    <section className="relative isolate overflow-hidden bg-brand-900 text-white">
      {/* Layer 1 — subtle dot-grid texture */}
      <div
        className="absolute inset-0 -z-10 opacity-[0.07]"
        style={{
          backgroundImage:
            "radial-gradient(circle at 1px 1px, rgba(255,255,255,0.6) 1px, transparent 0)",
          backgroundSize: "24px 24px",
        }}
        aria-hidden="true"
      />
      {/* Layer 2 — diagonal aurora sweep */}
      <div
        className="absolute inset-0 -z-10 bg-gradient-to-br from-brand-900 via-brand-800/95 to-brand-700/70"
        aria-hidden="true"
      />
      {/* Layer 3 — soft warm glow orbs */}
      <div
        className="pointer-events-none absolute -left-32 -top-32 -z-10 h-[28rem] w-[28rem] rounded-full bg-warm-gold/20 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-40 right-[-6rem] -z-10 h-[34rem] w-[34rem] rounded-full bg-accent-500/15 blur-3xl"
        aria-hidden="true"
      />

      <div className="container relative grid items-center gap-14 py-24 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:py-32">
        {/* ── Left column: words + CTAs + stats ────────────────────── */}
        <div className="relative">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-medium uppercase tracking-[0.18em] text-warm-gold backdrop-blur-sm">
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-warm-gold animate-pulse" />
            Year Group {config.yearGroup} · {config.schoolName}
          </span>

          <h1 className="mt-6 font-display text-[2.6rem] font-bold leading-[1.05] tracking-tight text-white sm:text-5xl lg:text-[3.75rem]">
            The family that grew up together —
            <span className="relative ml-2 inline-block whitespace-nowrap text-warm-gold">
              still grows together.
              <span
                aria-hidden="true"
                className="absolute -bottom-1 left-0 right-0 block h-[3px] origin-left scale-x-0 rounded-full bg-gradient-to-r from-warm-gold via-amber-300 to-warm-gold animate-underline-draw"
              />
            </span>
          </h1>

          <p className="mt-6 max-w-xl text-lg leading-relaxed text-brand-100/85">
            The Old Skull Association is our living promise. We contribute
            monthly, lift one another in welfare, and gather every year to
            remember where we started — at Busua D/A JSS. This is our home
            online.
          </p>

          <div className="mt-9 flex flex-wrap gap-3">
            <Link
              href="/signup"
              className="group relative inline-flex h-[3.25rem] items-center gap-2 overflow-hidden rounded-2xl bg-warm-gold px-7 py-3.5 text-base font-semibold text-brand-900 shadow-[0_8px_30px_-10px_rgba(228,180,89,0.7)] transition hover:-translate-y-0.5 hover:bg-amber-300 focus-ring"
            >
              <span className="relative z-10">Join the family</span>
              <ArrowRight
                size={18}
                className="relative z-10 transition-transform group-hover:translate-x-0.5"
              />
              <span
                aria-hidden="true"
                className="absolute inset-0 -translate-x-full bg-gradient-to-r from-amber-200/0 via-white/40 to-amber-200/0 transition-transform duration-700 group-hover:translate-x-full"
              />
            </Link>
            <Link
              href="/about"
              className="inline-flex h-[3.25rem] items-center gap-2 rounded-2xl border border-white/20 bg-white/5 px-6 py-3.5 text-base font-medium text-white backdrop-blur-sm transition hover:border-white/40 hover:bg-white/10 focus-ring"
            >
              <PlayCircle size={18} />
              Watch our story
            </Link>
          </div>

          {/* Transparency snapshot strip */}
          <div className="mt-12 grid max-w-xl grid-cols-3 gap-4 border-t border-white/10 pt-7 sm:gap-8">
            <SnapshotStat
              label="Active members"
              value={summary ? String(summary.active_members) : "—"}
            />
            <SnapshotStat
              label="Collected together"
              value={
                summary
                  ? formatCedi(Number(summary.total_collected))
                  : "GH₵—"
              }
              highlight
            />
            <SnapshotStat
              label="Welfare disbursed"
              value={
                summary
                  ? formatCedi(Number(summary.welfare_disbursed_total))
                  : "GH₵—"
              }
            />
          </div>
        </div>

        {/* ── Right column: stylised OSA emblem (desktop) ──────────── */}
        <div
          className="relative hidden h-[34rem] items-center justify-center lg:flex"
          aria-hidden="true"
        >
          <Emblem />
        </div>
      </div>
    </section>
  );
}

function SnapshotStat({
  label,
  value,
  highlight = false,
}: {
  label: string;
  value: string;
  highlight?: boolean;
}) {
  return (
    <div>
      <p
        className={
          highlight
            ? "font-display text-2xl font-bold leading-none text-warm-gold sm:text-[1.75rem]"
            : "font-display text-2xl font-bold leading-none text-white sm:text-[1.75rem]"
        }
      >
        {value}
      </p>
      <p className="mt-2 text-[11px] font-medium uppercase tracking-widest text-brand-100/60">
        {label}
      </p>
    </div>
  );
}

/**
 * Decorative crest that anchors the right side of the hero with quiet
 * confidence. Concentric rings (the years), a gold core (the year group),
 * orbiting accent dots, and the OSA monogram inside.
 */
function Emblem() {
  return (
    <div className="relative h-[26rem] w-[26rem]">
      {/* Outer halo */}
      <div className="absolute inset-0 rounded-full bg-gradient-to-br from-warm-gold/20 via-transparent to-accent-500/20 blur-2xl" />

      {/* Concentric rings */}
      <div className="absolute inset-0 rounded-full border border-white/10" />
      <div className="absolute inset-6 rounded-full border border-white/15" />
      <div className="absolute inset-14 rounded-full border border-warm-gold/30" />
      <div className="absolute inset-24 rounded-full border-2 border-warm-gold/50" />

      {/* Tick marks around the outer ring (every 30°) */}
      {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => (
        <span
          key={deg}
          className="absolute left-1/2 top-1/2 block h-2 w-[2px] -translate-x-1/2 origin-[50%_13rem] bg-white/20"
          style={{ transform: `translate(-50%, -50%) rotate(${deg}deg) translateY(-13rem)` }}
        />
      ))}

      {/* Orbiting accent dots */}
      <span className="absolute left-1/2 top-0 -translate-x-1/2 -translate-y-1/2">
        <span className="block h-3 w-3 rounded-full bg-warm-gold shadow-[0_0_20px_rgba(228,180,89,0.8)]" />
      </span>
      <span className="absolute right-2 top-1/2 -translate-y-1/2 translate-x-1/2">
        <span className="block h-2.5 w-2.5 rounded-full bg-accent-400 shadow-[0_0_15px_rgba(77,168,95,0.7)]" />
      </span>
      <span className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2">
        <span className="block h-2.5 w-2.5 rounded-full bg-warm-coral shadow-[0_0_15px_rgba(226,125,96,0.7)]" />
      </span>
      <span className="absolute left-2 top-1/2 -translate-y-1/2 -translate-x-1/2">
        <span className="block h-2 w-2 rounded-full bg-white/80" />
      </span>

      {/* Core monogram */}
      <div className="absolute inset-24 flex flex-col items-center justify-center rounded-full bg-gradient-to-br from-brand-700 to-brand-900 shadow-[inset_0_2px_20px_rgba(0,0,0,0.5)]">
        <Sparkles size={20} className="text-warm-gold/80" />
        <p className="mt-2 font-display text-[2.75rem] font-black leading-none tracking-tight text-white">
          OSA
        </p>
        <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.3em] text-warm-gold">
          Est. 2008
        </p>
        <p className="mt-3 max-w-[10rem] text-center text-[10px] leading-relaxed text-brand-100/60">
          United from Busua,
          <br />
          building together.
        </p>
      </div>
    </div>
  );
}
