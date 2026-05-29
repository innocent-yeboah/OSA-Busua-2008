# Old Skull Association — Member Portal

> The official digital home of the Old Skull Association — Year Group 2008 of
> Busua D/A JSS. Built like a Fortune-500 product, designed to be reusable as
> a white-label SaaS for other alumni groups, churches, and cooperatives.

[![Stack](https://img.shields.io/badge/stack-Next.js%2014%20%C2%B7%20Supabase%20%C2%B7%20TypeScript-1E3A5F)](#)
[![A11y](https://img.shields.io/badge/a11y-WCAG%20AA-2E7D32)](#)

---

## Table of contents

1. [What is this?](#what-is-this)
2. [Feature matrix](#feature-matrix)
3. [Tech stack](#tech-stack)
4. [Project layout](#project-layout)
5. [Local setup](#local-setup)
6. [Environment variables](#environment-variables)
7. [Database](#database)
8. [Auth model & RLS](#auth-model--rls)
9. [Payments (Paystack + MoMo)](#payments-paystack--momo)
10. [Email (Resend)](#email-resend)
11. [WhatsApp (CallMeBot / Cloud API)](#whatsapp-callmebot--cloud-api)
12. [Cron jobs](#cron-jobs)
13. [Deployment (Vercel)](#deployment-vercel)
14. [White-labelling for other associations](#white-labelling-for-other-associations)
15. [Roadmap](#roadmap)

---

## What is this?

A production-grade member portal that supports the bylaws of the Old Skull
Association:

- Self-service member registration with email verification
- Monthly contribution tracking with Paystack mobile-money + card checkout
- Welfare requests (childbirth · naming · wedding · funeral · illness · emergency)
- Annual get-together planning with RSVP and budget tracking
- Public financial transparency dashboard (every cedi in, every cedi out)
- WhatsApp + Email notifications (reminders, receipts, welfare updates, birthdays)
- Document repository (bylaws, minutes, financial reports)
- Member directory with privacy controls

It is also an **income-generating asset**:

- Every screen carries the maker's footer attribution
- Members see the system quality and can refer business
- The codebase is structured to be cleanly rebranded for any other group

---

## Feature matrix

| Area | Public | Member | Admin |
| --- | --- | --- | --- |
| Home / About / Events / Contact | ✅ | ✅ | ✅ |
| Sign up / Log in | ✅ | — | — |
| Dashboard overview | — | ✅ | ✅ |
| Profile, privacy, notifications | — | ✅ | ✅ |
| Contributions: pay, history, receipts | — | ✅ | ✅ |
| Welfare: submit, track | — | ✅ | ✅ |
| Welfare: review / approve / disburse | — | — | ✅ |
| Events + RSVP | (read) | ✅ | ✅ |
| Event admin (create / budgets / tasks) | — | — | ✅ |
| Member directory (privacy-aware) | — | ✅ | ✅ |
| Announcements (post + broadcast) | (public ones) | ✅ | ✅ |
| Expenses (with receipts) | — | (read totals) | ✅ |
| Documents (bylaws etc.) | (public ones) | ✅ | ✅ |
| Reports (member standing, monthly) | — | ✅ (summary) | ✅ (full) |
| Settings (contribution amount, etc.) | — | — | ✅ |

---

## Tech stack

- **Frontend:** Next.js 14 (App Router), React 18, TypeScript (strict),
  Tailwind CSS, `lucide-react` icons
- **Backend:** Supabase (Postgres, Auth, Storage, Row-Level Security)
- **Email:** Resend
- **WhatsApp:** CallMeBot (launch) → WhatsApp Cloud API (scale)
- **Payments:** Paystack (cards, MTN/Vodafone/AirtelTigo MoMo, USSD)
- **Optional payments:** Direct MTN MoMo Collections API
- **Hosting:** Vercel (with cron via `vercel.json`)
- **Validation:** Zod

Every external call uses exponential-backoff retry (`withRetry`), and every
secret is read from environment variables.

---

## Project layout

```
src/
  app/
    (public)/             # public marketing routes
      page.tsx            # / (homepage)
      about/page.tsx
      events/page.tsx
      contact/
    (auth)/               # login, signup, password reset
    dashboard/            # member portal (auth required)
      page.tsx
      profile/
      contributions/
      welfare/
      events/
      directory/
      announcements/
      financials/
    admin/                # admin console (admin role required)
      page.tsx
      members/
      contributions/
      welfare/
      expenses/
      events/
      announcements/
      documents/
      reports/
      settings/
    api/                  # route handlers
      auth/signup/
      auth/callback/
      paystack/initialize/
      paystack/callback/
      paystack/webhook/
      welfare/
      welfare/[id]/[action]/
      announcements/
      admin/contributions/send-reminders/
      contact/
      cron/monthly-reminders/
      cron/birthday-notifications/
      cron/event-reminders/
      cron/financial-summary/
  components/
    layout/               # nav, footer, dashboard shell
    ui/                   # button, card, input, badge, …
  lib/
    supabase/             # browser + server + service-role clients
    email/                # Resend + branded HTML templates
    whatsapp/             # CallMeBot + Cloud API
    payments/             # Paystack + MTN MoMo
    types/                # database types
    auth.ts               # requireMember / requireAdmin
    utils.ts              # cn, formatCedi, normaliseGhPhone, withRetry
    notifications.ts      # email + WhatsApp orchestration + audit log
    cron-auth.ts          # cron endpoint guard
  middleware.ts           # Supabase session refresh + route guards

supabase/migrations/      # schema, RLS, views, storage buckets
supabase/seed.sql         # sample data
```

---

## Local setup

> **Pre-requisites:** Node.js ≥ 18.18, a free Supabase project, a free Resend
> account. Paystack/MoMo are optional for first boot.

```bash
# 1) Install dependencies
npm install

# 2) Copy environment template
cp .env.example .env.local
# → fill in NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY,
#   SUPABASE_SERVICE_ROLE_KEY, RESEND_API_KEY at minimum.

# 3) Apply migrations to your Supabase project
#    (Option A — Supabase CLI)
supabase link --project-ref <your-ref>
supabase db push

#    (Option B — paste manually)
#    Open the Supabase SQL editor and run each file in
#    `supabase/migrations/` in alphabetical order, then `supabase/seed.sql`.

# 4) (One-time) In Supabase Auth settings:
#    - Set Site URL: http://localhost:3000
#    - Allow redirect: http://localhost:3000/auth/callback
#    - Enable email confirmations (recommended)

# 5) Start the dev server
npm run dev
```

The first user whose email matches `INITIAL_ADMIN_EMAIL` is auto-promoted
to `admin`. Change roles later from `/admin/members`.

---

## Environment variables

See `.env.example` for the canonical list. Highlights:

| Var | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` / `..._ANON_KEY` | Public Supabase client |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-only writes that bypass RLS (signup, webhooks, cron) |
| `RESEND_API_KEY` + `RESEND_FROM_EMAIL` | Transactional email |
| `PAYSTACK_SECRET_KEY` | Paystack server SDK |
| `NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY` | Optional client-side checkout |
| `CALLMEBOT_API_KEY` | Per-recipient WhatsApp key (free tier) |
| `WHATSAPP_PHONE_NUMBER_ID` + `WHATSAPP_ACCESS_TOKEN` | WhatsApp Cloud API |
| `CRON_SECRET` | Bearer token to authenticate manual cron calls |
| `INITIAL_ADMIN_EMAIL` | Auto-promote on signup |

---

## Database

Run migrations in order:

```
supabase/migrations/20260527000001_init_schema.sql
supabase/migrations/20260527000002_rls_policies.sql
supabase/migrations/20260527000003_views_and_functions.sql
supabase/migrations/20260527000004_storage_buckets.sql
```

Tables: `members`, `contributions`, `welfare_requests`, `expenses`, `events`,
`event_rsvps`, `event_tasks`, `announcements`, `documents`, `notifications`,
`settings`, `audit_log`.

Views (used by reports + homepage): `v_monthly_contributions`,
`v_member_standing`, `v_treasury_summary`.

Helper functions: `members_owing_month(date)`, `members_birthday_today()`,
`is_admin()`, `current_member_id()`.

---

## Auth model & RLS

- Supabase Auth (email + password) backed by the `auth.users` table.
- A `members` profile row is created **server-side with the service role**
  during signup so RLS never bites the user before the row exists.
- Two SQL helpers (`is_admin()` and `current_member_id()`) drive every policy.
- Members can read their own data and the directory. Admins can do anything.
- The middleware (`src/middleware.ts`) refreshes the session on each request
  and redirects:
  - `/dashboard/*` and `/admin/*` to `/login` when unauthenticated
  - `/login` and `/signup` to `/dashboard` when authenticated

---

## Payments (Paystack + MoMo)

- **Recommended:** Paystack hosted checkout. Supports MTN, Vodafone,
  AirtelTigo MoMo, cards, USSD, and bank transfer — out of the box.
- The flow:
  1. Member clicks "Pay now" → `POST /api/paystack/initialize`
  2. We pre-create a pending `contributions` row (idempotent on `member,month`)
  3. We redirect to the Paystack `authorization_url`
  4. Paystack redirects back to `/api/paystack/callback?reference=…`,
     which calls `verifyPaystack` and updates the row to `paid`
  5. In parallel, Paystack hits `/api/paystack/webhook` (HMAC-SHA512 verified)
     for defence-in-depth
  6. A receipt email is dispatched via Resend

Set the webhook URL in the Paystack dashboard to:
`https://<your-domain>/api/paystack/webhook`.

For direct MTN MoMo (rare), `src/lib/payments/momo.ts` has Collections API
helpers (`requestToPay`, `getStatus`).

---

## Email (Resend)

All templates live in `src/lib/email/templates.ts`. Each shares one branded
HTML shell and uses the dignity-first voice (no urgency, no guilt).
Templates: `welcome`, `contributionReminder`, `contributionReceipt`,
`welfareReceived`, `welfareUpdate`, `announcement`, `eventReminder`, `birthday`.

Every send is logged to the `notifications` table with `sent` / `failed` /
`skipped` status, so admins can audit delivery.

---

## WhatsApp (CallMeBot / Cloud API)

- **Launch path:** CallMeBot (`src/lib/whatsapp/callmebot.ts`). Each member
  must DM the CallMeBot WhatsApp number once to mint their personal API key.
  Store it on the member row (extend the schema if needed) and pass it to
  `sendWhatsAppViaCallMeBot`.
- **Scale path:** Meta WhatsApp Cloud API. Set `WHATSAPP_PHONE_NUMBER_ID` and
  `WHATSAPP_ACCESS_TOKEN`; the unified `sendWhatsApp` helper will prefer it
  automatically.

---

## Cron jobs

Configured in `vercel.json`:

| Job | Schedule (UTC) | Endpoint |
| --- | --- | --- |
| Monthly contribution reminders | Daily 09:00 (only fires on days in `reminder_days` setting) | `/api/cron/monthly-reminders` |
| Birthday notifications | Daily 08:00 | `/api/cron/birthday-notifications` |
| Event reminders (T-7 & T-1) | Daily 09:00 | `/api/cron/event-reminders` |
| Leadership monthly summary | 07:00 on day 1 of each month | `/api/cron/financial-summary` |

All cron endpoints are protected by `isAuthorisedCron` which accepts either
Vercel's `x-vercel-cron` header or `Authorization: Bearer $CRON_SECRET`.

---

## Deployment (Vercel)

1. Push to GitHub and import the repo into Vercel.
2. Add every variable from `.env.example` (use the real Supabase URL & keys).
3. Set the deployment region close to your members (e.g. `fra1` for West Africa).
4. After the first deploy, set the Paystack webhook to
   `https://<domain>/api/paystack/webhook`.
5. Set Supabase Auth → Redirect URLs:
   - `https://<domain>/auth/callback`
   - `https://<domain>/reset-password`
6. (Optional) Add a custom domain like `portal.oldskull.org`.

Lighthouse targets to hit before announcing to members:
- Performance ≥ 95
- Accessibility = 100
- Best Practices = 100
- SEO ≥ 95

---

## White-labelling for other associations

This codebase is intentionally rebrandable:

1. Update `src/lib/config.ts` (`appName`, `associationMotto`, `yearGroup`,
   `schoolName`, social links, brand colours).
2. Update `tailwind.config.ts` (`brand.*` and `accent.*` palettes).
3. Replace the `OSA` initials in `src/components/layout/Logo.tsx`.
4. Re-run the migrations against a fresh Supabase project.
5. Adjust `settings.monthly_contribution_amount` from the admin panel.

A typical alumni group can be onboarded in under 2 hours. Suggested SaaS
pricing: GHS 500–1,000 / month per association (Vercel Pro + Supabase Pro
covers ~50 such tenants comfortably).

---

## Roadmap

- 🗳️ Voting module for annual elections
- 💬 Member-to-member direct messaging
- 📸 Event photo gallery with auto thumbnails
- 🧾 PDF receipt generation
- 📊 Excel export from `/admin/reports`
- 🌍 `next-intl` translations (Twi, Fante, Ga, Ewe)

---

## Authorship

Designed and built by **[Innocent Golden](https://buildwithinnocent.com)** for
the Old Skull Association — and for every alumni family that follows.

If this portal lives up to its promise, the highest compliment you can give
is to refer the next association to the builder.
