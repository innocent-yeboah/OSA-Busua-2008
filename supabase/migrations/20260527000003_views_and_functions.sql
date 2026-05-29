-- =============================================================
--  Views & Helper Functions · Financial Transparency
-- =============================================================

-- ── Monthly contribution totals ────────────────────────────────
CREATE OR REPLACE VIEW public.v_monthly_contributions AS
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

-- ── Member contribution standing ───────────────────────────────
CREATE OR REPLACE VIEW public.v_member_standing AS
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

-- ── Treasury summary (public-safe totals) ──────────────────────
CREATE OR REPLACE VIEW public.v_treasury_summary AS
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

-- ── Members who haven't paid for a given month ─────────────────
CREATE OR REPLACE FUNCTION public.members_owing_month(p_month DATE)
RETURNS TABLE (
  member_id UUID,
  full_name TEXT,
  email TEXT,
  whatsapp_phone TEXT,
  notify_email BOOLEAN,
  notify_whatsapp BOOLEAN
)
LANGUAGE sql STABLE SECURITY DEFINER AS $$
  SELECT
    m.id,
    m.full_name,
    m.email,
    COALESCE(m.whatsapp_phone, m.phone),
    m.notify_email,
    m.notify_whatsapp
  FROM public.members m
  WHERE m.status = 'active'
    AND NOT EXISTS (
      SELECT 1 FROM public.contributions c
      WHERE c.member_id = m.id
        AND c.month = date_trunc('month', p_month)::DATE
        AND c.status = 'paid'
    );
$$;

-- ── Birthdays today ────────────────────────────────────────────
CREATE OR REPLACE FUNCTION public.members_birthday_today()
RETURNS TABLE (
  member_id UUID,
  full_name TEXT,
  email TEXT,
  whatsapp_phone TEXT
)
LANGUAGE sql STABLE SECURITY DEFINER AS $$
  SELECT
    id,
    full_name,
    email,
    COALESCE(whatsapp_phone, phone)
  FROM public.members
  WHERE status = 'active'
    AND date_of_birth IS NOT NULL
    AND EXTRACT(MONTH FROM date_of_birth) = EXTRACT(MONTH FROM CURRENT_DATE)
    AND EXTRACT(DAY   FROM date_of_birth) = EXTRACT(DAY   FROM CURRENT_DATE);
$$;
