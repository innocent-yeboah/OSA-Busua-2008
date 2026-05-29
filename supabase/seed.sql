-- =============================================================
--  Seed data · Old Skull Association
--  Run after migrations. Safe to re-run.
-- =============================================================

-- ── Sample public announcement ─────────────────────────────────
INSERT INTO public.announcements (title, content, is_public, pinned, published_at)
VALUES (
  'Welcome to the Old Skull Association portal',
  'We are excited to launch our official digital home. Over the coming weeks we will move all member contributions, welfare requests, and annual get-together planning into this single platform — built by a member, for our family.',
  TRUE,
  TRUE,
  NOW()
)
ON CONFLICT DO NOTHING;

-- ── Sample upcoming event ──────────────────────────────────────
INSERT INTO public.events (title, description, event_type, event_date, event_time, location, status, is_public)
VALUES (
  '2026 Annual Get-Together',
  'Our annual reunion brings the Year Group 2008 family back to Busua for a day of celebration, remembrance, and planning for the year ahead. All members and partners welcome.',
  'annual_get_together',
  '2026-12-27',
  '10:00',
  'Busua D/A JSS Compound',
  'planned',
  TRUE
)
ON CONFLICT DO NOTHING;
