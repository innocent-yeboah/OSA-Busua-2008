-- =============================================================
--  Security Hardening · Old Skull Association
--  Addresses Supabase database linter advisories raised after the
--  initial 4 migrations. Apply on every environment.
-- =============================================================

-- 1) Switch reporting views to SECURITY INVOKER so they respect the
--    caller's RLS instead of running as the view creator.
CREATE OR REPLACE VIEW public.v_monthly_contributions
WITH (security_invoker = true) AS
SELECT
  date_trunc('month', month)::DATE AS month,
  COUNT(*) FILTER (WHERE status = 'paid') AS paid_count,
  COUNT(*) FILTER (WHERE status = 'pending') AS pending_count,
  COALESCE(SUM(amount) FILTER (WHERE status = 'paid'), 0) AS total_collected,
  COALESCE(SUM(amount) FILTER (WHERE status = 'pending'), 0) AS total_outstanding
FROM public.contributions
GROUP BY 1
ORDER BY 1 DESC;

GRANT SELECT ON public.v_monthly_contributions TO authenticated, anon;

CREATE OR REPLACE VIEW public.v_member_standing
WITH (security_invoker = true) AS
SELECT
  m.id AS member_id,
  m.full_name,
  m.email,
  m.status,
  COALESCE(SUM(c.amount) FILTER (WHERE c.status = 'paid'), 0) AS total_paid,
  COUNT(c.id) FILTER (WHERE c.status = 'paid') AS months_paid,
  COUNT(c.id) FILTER (WHERE c.status = 'pending') AS months_pending,
  MAX(c.paid_at) AS last_payment
FROM public.members m
LEFT JOIN public.contributions c ON c.member_id = m.id
GROUP BY m.id, m.full_name, m.email, m.status;

GRANT SELECT ON public.v_member_standing TO authenticated;

CREATE OR REPLACE VIEW public.v_treasury_summary
WITH (security_invoker = true) AS
SELECT
  (SELECT COALESCE(SUM(amount),0) FROM public.contributions WHERE status='paid')      AS total_collected,
  (SELECT COALESCE(SUM(amount),0) FROM public.expenses)                                AS total_spent,
  (SELECT COALESCE(SUM(amount),0) FROM public.contributions WHERE status='paid')
   - (SELECT COALESCE(SUM(amount),0) FROM public.expenses)                              AS balance,
  (SELECT COUNT(*) FROM public.members WHERE status='active')                          AS active_members,
  (SELECT COUNT(*) FROM public.welfare_requests WHERE status='disbursed')              AS welfare_disbursed_count,
  (SELECT COALESCE(SUM(amount_disbursed),0) FROM public.welfare_requests
    WHERE status='disbursed')                                                          AS welfare_disbursed_total;

GRANT SELECT ON public.v_treasury_summary TO authenticated, anon;

-- 2) Pin search_path on every function we own so a malicious schema
--    in the search path can't shadow built-in references.
ALTER FUNCTION public.set_updated_at()              SET search_path = '';
ALTER FUNCTION public.assign_membership_number()    SET search_path = '';
ALTER FUNCTION public.is_admin()                    SET search_path = '';
ALTER FUNCTION public.current_member_id()           SET search_path = '';
ALTER FUNCTION public.members_owing_month(date)     SET search_path = '';
ALTER FUNCTION public.members_birthday_today()      SET search_path = '';

-- 3) Drop redundant SELECT policies on public buckets. Object URLs still
--    work because the buckets are flagged public; this just prevents
--    clients from listing every file in the bucket.
DROP POLICY IF EXISTS "avatars_public_read" ON storage.objects;
DROP POLICY IF EXISTS "events_public_read"  ON storage.objects;

-- 4) Member-roster helpers expose every member's contact info, so they
--    must only be callable by service role (used by cron jobs).
REVOKE EXECUTE ON FUNCTION public.members_owing_month(date) FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.members_birthday_today()  FROM PUBLIC, anon, authenticated;
