-- =============================================================
--  Old Skull Association — Member Portal · Initial Schema
--  Migration: 2026-05-27 · v1.0
-- =============================================================

-- ── Extensions ─────────────────────────────────────────────────
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ── Helper: auto-update `updated_at` ───────────────────────────
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

-- =============================================================
--  MEMBERS  (extends auth.users)
-- =============================================================
CREATE TABLE IF NOT EXISTS public.members (
  id                    UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id               UUID UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  membership_number     TEXT UNIQUE,
  full_name             TEXT NOT NULL,
  email                 TEXT NOT NULL UNIQUE,
  phone                 TEXT NOT NULL,
  alternative_phone     TEXT,
  whatsapp_phone        TEXT,
  date_of_birth         DATE,
  business_name         TEXT,
  business_type         TEXT,
  business_phone        TEXT,
  business_website      TEXT,
  residential_address   TEXT,
  hometown              TEXT,
  profile_photo         TEXT,
  bio                   TEXT,
  join_date             DATE DEFAULT CURRENT_DATE,
  status                TEXT DEFAULT 'active'
                        CHECK (status IN ('active','inactive','suspended')),
  is_admin              BOOLEAN DEFAULT FALSE,
  role                  TEXT DEFAULT 'member'
                        CHECK (role IN ('member','chairperson','secretary','treasurer','organizer','admin')),
  privacy_show_phone    BOOLEAN DEFAULT TRUE,
  privacy_show_email    BOOLEAN DEFAULT TRUE,
  privacy_show_business BOOLEAN DEFAULT TRUE,
  privacy_show_address  BOOLEAN DEFAULT FALSE,
  notify_email          BOOLEAN DEFAULT TRUE,
  notify_whatsapp       BOOLEAN DEFAULT TRUE,
  referral_code         TEXT UNIQUE DEFAULT substr(encode(gen_random_bytes(6),'hex'),1,8),
  referred_by           UUID REFERENCES public.members(id) ON DELETE SET NULL,
  created_at            TIMESTAMPTZ DEFAULT NOW(),
  updated_at            TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_members_user_id ON public.members(user_id);
CREATE INDEX IF NOT EXISTS idx_members_email ON public.members(email);
CREATE INDEX IF NOT EXISTS idx_members_status ON public.members(status);

DROP TRIGGER IF EXISTS trg_members_updated_at ON public.members;
CREATE TRIGGER trg_members_updated_at
  BEFORE UPDATE ON public.members
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ── Auto-generate membership_number on first insert ────────────
CREATE OR REPLACE FUNCTION public.assign_membership_number()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
DECLARE
  yr TEXT := to_char(NOW(), 'YYYY');
  seq INT;
BEGIN
  IF NEW.membership_number IS NULL THEN
    SELECT COALESCE(MAX(SUBSTRING(membership_number FROM '\d+$')::INT), 0) + 1
      INTO seq
      FROM public.members
      WHERE membership_number LIKE 'OSA-' || yr || '-%';
    NEW.membership_number := 'OSA-' || yr || '-' || lpad(seq::TEXT, 4, '0');
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_members_membership_number ON public.members;
CREATE TRIGGER trg_members_membership_number
  BEFORE INSERT ON public.members
  FOR EACH ROW EXECUTE FUNCTION public.assign_membership_number();

-- =============================================================
--  CONTRIBUTIONS
-- =============================================================
CREATE TABLE IF NOT EXISTS public.contributions (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  member_id       UUID NOT NULL REFERENCES public.members(id) ON DELETE CASCADE,
  amount          DECIMAL(10,2) NOT NULL CHECK (amount > 0),
  month           DATE NOT NULL,
  payment_method  TEXT CHECK (payment_method IN ('mobile_money','card','cash','bank_transfer')),
  transaction_id  TEXT,
  reference       TEXT UNIQUE,
  status          TEXT DEFAULT 'pending'
                  CHECK (status IN ('pending','paid','failed','refunded')),
  paid_at         TIMESTAMPTZ,
  recorded_by     UUID REFERENCES public.members(id) ON DELETE SET NULL,
  notes           TEXT,
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  updated_at      TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (member_id, month)
);

CREATE INDEX IF NOT EXISTS idx_contributions_member ON public.contributions(member_id);
CREATE INDEX IF NOT EXISTS idx_contributions_month ON public.contributions(month);
CREATE INDEX IF NOT EXISTS idx_contributions_status ON public.contributions(status);

DROP TRIGGER IF EXISTS trg_contributions_updated_at ON public.contributions;
CREATE TRIGGER trg_contributions_updated_at
  BEFORE UPDATE ON public.contributions
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- =============================================================
--  WELFARE REQUESTS
-- =============================================================
CREATE TABLE IF NOT EXISTS public.welfare_requests (
  id                 UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  member_id          UUID NOT NULL REFERENCES public.members(id) ON DELETE CASCADE,
  request_type       TEXT NOT NULL
                     CHECK (request_type IN ('childbirth','naming','wedding','funeral','illness','accident','emergency','other')),
  title              TEXT NOT NULL,
  description        TEXT NOT NULL,
  amount_requested   DECIMAL(10,2),
  amount_approved    DECIMAL(10,2),
  amount_disbursed   DECIMAL(10,2),
  beneficiary_name   TEXT,
  event_date         DATE,
  status             TEXT DEFAULT 'pending'
                     CHECK (status IN ('pending','approved','rejected','disbursed','cancelled')),
  admin_notes        TEXT,
  supporting_docs    JSONB DEFAULT '[]'::JSONB,
  request_date       TIMESTAMPTZ DEFAULT NOW(),
  reviewed_at        TIMESTAMPTZ,
  reviewed_by        UUID REFERENCES public.members(id) ON DELETE SET NULL,
  disbursed_at       TIMESTAMPTZ,
  disbursed_by       UUID REFERENCES public.members(id) ON DELETE SET NULL,
  created_at         TIMESTAMPTZ DEFAULT NOW(),
  updated_at         TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_welfare_member ON public.welfare_requests(member_id);
CREATE INDEX IF NOT EXISTS idx_welfare_status ON public.welfare_requests(status);

DROP TRIGGER IF EXISTS trg_welfare_updated_at ON public.welfare_requests;
CREATE TRIGGER trg_welfare_updated_at
  BEFORE UPDATE ON public.welfare_requests
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- =============================================================
--  EXPENSES
-- =============================================================
CREATE TABLE IF NOT EXISTS public.expenses (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  description     TEXT NOT NULL,
  amount          DECIMAL(10,2) NOT NULL CHECK (amount > 0),
  category        TEXT NOT NULL
                  CHECK (category IN ('welfare','event','administration','communication','other')),
  reference_type  TEXT CHECK (reference_type IN ('welfare_request','event','manual')),
  reference_id    UUID,
  receipt_url     TEXT,
  paid_to         TEXT,
  approved_by     UUID REFERENCES public.members(id) ON DELETE SET NULL,
  recorded_by     UUID REFERENCES public.members(id) ON DELETE SET NULL,
  expense_date    DATE DEFAULT CURRENT_DATE,
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  updated_at      TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_expenses_category ON public.expenses(category);
CREATE INDEX IF NOT EXISTS idx_expenses_date ON public.expenses(expense_date);

DROP TRIGGER IF EXISTS trg_expenses_updated_at ON public.expenses;
CREATE TRIGGER trg_expenses_updated_at
  BEFORE UPDATE ON public.expenses
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- =============================================================
--  EVENTS
-- =============================================================
CREATE TABLE IF NOT EXISTS public.events (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title         TEXT NOT NULL,
  description   TEXT,
  event_type    TEXT NOT NULL
                CHECK (event_type IN ('annual_get_together','meeting','special','other')),
  event_date    DATE NOT NULL,
  event_time    TIME,
  location      TEXT,
  budget        DECIMAL(10,2),
  actual_cost   DECIMAL(10,2),
  cover_photo   TEXT,
  status        TEXT DEFAULT 'planned'
                CHECK (status IN ('planned','ongoing','completed','cancelled')),
  is_public     BOOLEAN DEFAULT TRUE,
  created_by    UUID REFERENCES public.members(id) ON DELETE SET NULL,
  created_at    TIMESTAMPTZ DEFAULT NOW(),
  updated_at    TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_events_date ON public.events(event_date);
CREATE INDEX IF NOT EXISTS idx_events_status ON public.events(status);

DROP TRIGGER IF EXISTS trg_events_updated_at ON public.events;
CREATE TRIGGER trg_events_updated_at
  BEFORE UPDATE ON public.events
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- =============================================================
--  EVENT RSVPs
-- =============================================================
CREATE TABLE IF NOT EXISTS public.event_rsvps (
  id                    UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  event_id              UUID NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
  member_id             UUID NOT NULL REFERENCES public.members(id) ON DELETE CASCADE,
  attending             BOOLEAN DEFAULT TRUE,
  guests_count          INTEGER DEFAULT 0 CHECK (guests_count >= 0),
  dietary_restrictions  TEXT,
  note                  TEXT,
  responded_at          TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (event_id, member_id)
);

CREATE INDEX IF NOT EXISTS idx_rsvps_event ON public.event_rsvps(event_id);

-- =============================================================
--  EVENT TASKS (sub-committees)
-- =============================================================
CREATE TABLE IF NOT EXISTS public.event_tasks (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  event_id    UUID NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
  title       TEXT NOT NULL,
  description TEXT,
  assignee_id UUID REFERENCES public.members(id) ON DELETE SET NULL,
  due_date    DATE,
  status      TEXT DEFAULT 'pending'
              CHECK (status IN ('pending','in_progress','done','blocked')),
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  updated_at  TIMESTAMPTZ DEFAULT NOW()
);

DROP TRIGGER IF EXISTS trg_event_tasks_updated_at ON public.event_tasks;
CREATE TRIGGER trg_event_tasks_updated_at
  BEFORE UPDATE ON public.event_tasks
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- =============================================================
--  ANNOUNCEMENTS
-- =============================================================
CREATE TABLE IF NOT EXISTS public.announcements (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title           TEXT NOT NULL,
  content         TEXT NOT NULL,
  author_id       UUID REFERENCES public.members(id) ON DELETE SET NULL,
  pinned          BOOLEAN DEFAULT FALSE,
  is_public       BOOLEAN DEFAULT FALSE,
  send_email      BOOLEAN DEFAULT FALSE,
  send_whatsapp   BOOLEAN DEFAULT FALSE,
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  updated_at      TIMESTAMPTZ DEFAULT NOW(),
  published_at    TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_announcements_published ON public.announcements(published_at DESC);

DROP TRIGGER IF EXISTS trg_announcements_updated_at ON public.announcements;
CREATE TRIGGER trg_announcements_updated_at
  BEFORE UPDATE ON public.announcements
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- =============================================================
--  DOCUMENTS
-- =============================================================
CREATE TABLE IF NOT EXISTS public.documents (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title           TEXT NOT NULL,
  description     TEXT,
  file_url        TEXT NOT NULL,
  file_size       BIGINT,
  mime_type       TEXT,
  document_type   TEXT NOT NULL
                  CHECK (document_type IN ('bylaw','minutes','financial_report','event','other')),
  is_public       BOOLEAN DEFAULT FALSE,
  uploaded_by     UUID REFERENCES public.members(id) ON DELETE SET NULL,
  uploaded_at     TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_documents_type ON public.documents(document_type);

-- =============================================================
--  NOTIFICATIONS LOG
-- =============================================================
CREATE TABLE IF NOT EXISTS public.notifications (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  member_id   UUID REFERENCES public.members(id) ON DELETE CASCADE,
  type        TEXT NOT NULL CHECK (type IN ('email','whatsapp','in_app')),
  template    TEXT,
  subject     TEXT,
  content     TEXT,
  metadata    JSONB DEFAULT '{}'::JSONB,
  status      TEXT DEFAULT 'pending'
              CHECK (status IN ('pending','sent','failed','skipped')),
  error       TEXT,
  sent_at     TIMESTAMPTZ,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_notifications_member ON public.notifications(member_id);
CREATE INDEX IF NOT EXISTS idx_notifications_created ON public.notifications(created_at DESC);

-- =============================================================
--  SETTINGS  (key-value for admin configuration)
-- =============================================================
CREATE TABLE IF NOT EXISTS public.settings (
  key         TEXT PRIMARY KEY,
  value       JSONB NOT NULL,
  description TEXT,
  updated_by  UUID REFERENCES public.members(id) ON DELETE SET NULL,
  updated_at  TIMESTAMPTZ DEFAULT NOW()
);

INSERT INTO public.settings (key, value, description) VALUES
  ('monthly_contribution_amount', '50'::jsonb, 'Monthly contribution amount in GHS'),
  ('association_name', '"Old Skull Association"'::jsonb, 'Display name of the association'),
  ('association_motto', '"United from Busua, building together"'::jsonb, 'Association motto'),
  ('reminder_days', '[1, 7, 14, 21]'::jsonb, 'Days from start of month to send reminders')
ON CONFLICT (key) DO NOTHING;

-- =============================================================
--  AUDIT LOG
-- =============================================================
CREATE TABLE IF NOT EXISTS public.audit_log (
  id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  actor_id     UUID REFERENCES public.members(id) ON DELETE SET NULL,
  action       TEXT NOT NULL,
  resource     TEXT NOT NULL,
  resource_id  UUID,
  details      JSONB DEFAULT '{}'::JSONB,
  ip_address   TEXT,
  user_agent   TEXT,
  created_at   TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_audit_actor ON public.audit_log(actor_id);
CREATE INDEX IF NOT EXISTS idx_audit_created ON public.audit_log(created_at DESC);
