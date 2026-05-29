-- =============================================================
--  Row Level Security · Old Skull Association
-- =============================================================

-- ── Helper: is the caller an admin? ────────────────────────────
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN LANGUAGE sql SECURITY DEFINER STABLE AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.members
    WHERE user_id = auth.uid()
      AND (is_admin = TRUE OR role IN ('admin','chairperson','secretary','treasurer'))
  );
$$;

-- ── Helper: caller's member id ─────────────────────────────────
CREATE OR REPLACE FUNCTION public.current_member_id()
RETURNS UUID LANGUAGE sql SECURITY DEFINER STABLE AS $$
  SELECT id FROM public.members WHERE user_id = auth.uid() LIMIT 1;
$$;

-- ── Enable RLS on all tables ───────────────────────────────────
ALTER TABLE public.members           ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contributions     ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.welfare_requests  ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.expenses          ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.events            ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.event_rsvps       ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.event_tasks       ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.announcements     ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.documents         ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications     ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.settings          ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_log         ENABLE ROW LEVEL SECURITY;

-- =============================================================
--  MEMBERS
-- =============================================================
DROP POLICY IF EXISTS "members_select_self_or_directory" ON public.members;
CREATE POLICY "members_select_self_or_directory" ON public.members
  FOR SELECT TO authenticated
  USING (
    user_id = auth.uid()
    OR status = 'active'  -- members can see fellow active members (directory)
    OR public.is_admin()
  );

DROP POLICY IF EXISTS "members_insert_self" ON public.members;
CREATE POLICY "members_insert_self" ON public.members
  FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid() OR public.is_admin());

DROP POLICY IF EXISTS "members_update_self" ON public.members;
CREATE POLICY "members_update_self" ON public.members
  FOR UPDATE TO authenticated
  USING (user_id = auth.uid() OR public.is_admin())
  WITH CHECK (user_id = auth.uid() OR public.is_admin());

DROP POLICY IF EXISTS "members_delete_admin" ON public.members;
CREATE POLICY "members_delete_admin" ON public.members
  FOR DELETE TO authenticated
  USING (public.is_admin());

-- =============================================================
--  CONTRIBUTIONS
-- =============================================================
DROP POLICY IF EXISTS "contributions_select" ON public.contributions;
CREATE POLICY "contributions_select" ON public.contributions
  FOR SELECT TO authenticated
  USING (member_id = public.current_member_id() OR public.is_admin());

DROP POLICY IF EXISTS "contributions_insert_self" ON public.contributions;
CREATE POLICY "contributions_insert_self" ON public.contributions
  FOR INSERT TO authenticated
  WITH CHECK (member_id = public.current_member_id() OR public.is_admin());

DROP POLICY IF EXISTS "contributions_update_admin" ON public.contributions;
CREATE POLICY "contributions_update_admin" ON public.contributions
  FOR UPDATE TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "contributions_delete_admin" ON public.contributions;
CREATE POLICY "contributions_delete_admin" ON public.contributions
  FOR DELETE TO authenticated
  USING (public.is_admin());

-- =============================================================
--  WELFARE REQUESTS
-- =============================================================
DROP POLICY IF EXISTS "welfare_select" ON public.welfare_requests;
CREATE POLICY "welfare_select" ON public.welfare_requests
  FOR SELECT TO authenticated
  USING (member_id = public.current_member_id() OR public.is_admin());

DROP POLICY IF EXISTS "welfare_insert_self" ON public.welfare_requests;
CREATE POLICY "welfare_insert_self" ON public.welfare_requests
  FOR INSERT TO authenticated
  WITH CHECK (member_id = public.current_member_id());

DROP POLICY IF EXISTS "welfare_update" ON public.welfare_requests;
CREATE POLICY "welfare_update" ON public.welfare_requests
  FOR UPDATE TO authenticated
  USING (
    public.is_admin()
    OR (member_id = public.current_member_id() AND status = 'pending')
  )
  WITH CHECK (
    public.is_admin()
    OR (member_id = public.current_member_id() AND status = 'pending')
  );

DROP POLICY IF EXISTS "welfare_delete_admin" ON public.welfare_requests;
CREATE POLICY "welfare_delete_admin" ON public.welfare_requests
  FOR DELETE TO authenticated
  USING (public.is_admin());

-- =============================================================
--  EXPENSES  (members can read for transparency; admins write)
-- =============================================================
DROP POLICY IF EXISTS "expenses_select_authenticated" ON public.expenses;
CREATE POLICY "expenses_select_authenticated" ON public.expenses
  FOR SELECT TO authenticated USING (TRUE);

DROP POLICY IF EXISTS "expenses_write_admin" ON public.expenses;
CREATE POLICY "expenses_write_admin" ON public.expenses
  FOR ALL TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- =============================================================
--  EVENTS
-- =============================================================
DROP POLICY IF EXISTS "events_select_public" ON public.events;
CREATE POLICY "events_select_public" ON public.events
  FOR SELECT USING (is_public = TRUE OR public.current_member_id() IS NOT NULL);

DROP POLICY IF EXISTS "events_write_admin" ON public.events;
CREATE POLICY "events_write_admin" ON public.events
  FOR ALL TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- =============================================================
--  EVENT RSVPS
-- =============================================================
DROP POLICY IF EXISTS "rsvps_select_authenticated" ON public.event_rsvps;
CREATE POLICY "rsvps_select_authenticated" ON public.event_rsvps
  FOR SELECT TO authenticated USING (TRUE);

DROP POLICY IF EXISTS "rsvps_upsert_self" ON public.event_rsvps;
CREATE POLICY "rsvps_upsert_self" ON public.event_rsvps
  FOR INSERT TO authenticated
  WITH CHECK (member_id = public.current_member_id());

DROP POLICY IF EXISTS "rsvps_update_self" ON public.event_rsvps;
CREATE POLICY "rsvps_update_self" ON public.event_rsvps
  FOR UPDATE TO authenticated
  USING (member_id = public.current_member_id() OR public.is_admin())
  WITH CHECK (member_id = public.current_member_id() OR public.is_admin());

DROP POLICY IF EXISTS "rsvps_delete_self" ON public.event_rsvps;
CREATE POLICY "rsvps_delete_self" ON public.event_rsvps
  FOR DELETE TO authenticated
  USING (member_id = public.current_member_id() OR public.is_admin());

-- =============================================================
--  EVENT TASKS
-- =============================================================
DROP POLICY IF EXISTS "event_tasks_select_authenticated" ON public.event_tasks;
CREATE POLICY "event_tasks_select_authenticated" ON public.event_tasks
  FOR SELECT TO authenticated USING (TRUE);

DROP POLICY IF EXISTS "event_tasks_write_admin_or_assignee" ON public.event_tasks;
CREATE POLICY "event_tasks_write_admin_or_assignee" ON public.event_tasks
  FOR ALL TO authenticated
  USING (public.is_admin() OR assignee_id = public.current_member_id())
  WITH CHECK (public.is_admin() OR assignee_id = public.current_member_id());

-- =============================================================
--  ANNOUNCEMENTS
-- =============================================================
DROP POLICY IF EXISTS "announcements_select" ON public.announcements;
CREATE POLICY "announcements_select" ON public.announcements
  FOR SELECT USING (
    is_public = TRUE OR public.current_member_id() IS NOT NULL
  );

DROP POLICY IF EXISTS "announcements_write_admin" ON public.announcements;
CREATE POLICY "announcements_write_admin" ON public.announcements
  FOR ALL TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- =============================================================
--  DOCUMENTS
-- =============================================================
DROP POLICY IF EXISTS "documents_select" ON public.documents;
CREATE POLICY "documents_select" ON public.documents
  FOR SELECT USING (
    is_public = TRUE OR public.current_member_id() IS NOT NULL
  );

DROP POLICY IF EXISTS "documents_write_admin" ON public.documents;
CREATE POLICY "documents_write_admin" ON public.documents
  FOR ALL TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- =============================================================
--  NOTIFICATIONS
-- =============================================================
DROP POLICY IF EXISTS "notifications_select_own" ON public.notifications;
CREATE POLICY "notifications_select_own" ON public.notifications
  FOR SELECT TO authenticated
  USING (member_id = public.current_member_id() OR public.is_admin());

-- only service role (server) writes notifications

-- =============================================================
--  SETTINGS
-- =============================================================
DROP POLICY IF EXISTS "settings_select_authenticated" ON public.settings;
CREATE POLICY "settings_select_authenticated" ON public.settings
  FOR SELECT TO authenticated USING (TRUE);

DROP POLICY IF EXISTS "settings_write_admin" ON public.settings;
CREATE POLICY "settings_write_admin" ON public.settings
  FOR ALL TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- =============================================================
--  AUDIT LOG
-- =============================================================
DROP POLICY IF EXISTS "audit_select_admin" ON public.audit_log;
CREATE POLICY "audit_select_admin" ON public.audit_log
  FOR SELECT TO authenticated USING (public.is_admin());
