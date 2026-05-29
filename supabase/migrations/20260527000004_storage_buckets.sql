-- =============================================================
--  Storage buckets · profile photos, documents, receipts
-- =============================================================
INSERT INTO storage.buckets (id, name, public)
VALUES
  ('avatars',  'avatars',  TRUE),
  ('documents','documents',FALSE),
  ('receipts', 'receipts', FALSE),
  ('events',   'events',   TRUE)
ON CONFLICT (id) DO NOTHING;

-- ── avatars (public) ───────────────────────────────────────────
DROP POLICY IF EXISTS "avatars_public_read"  ON storage.objects;
CREATE POLICY "avatars_public_read"  ON storage.objects
  FOR SELECT USING (bucket_id = 'avatars');

DROP POLICY IF EXISTS "avatars_user_write" ON storage.objects;
CREATE POLICY "avatars_user_write" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'avatars' AND (storage.foldername(name))[1] = auth.uid()::text);

DROP POLICY IF EXISTS "avatars_user_update" ON storage.objects;
CREATE POLICY "avatars_user_update" ON storage.objects
  FOR UPDATE TO authenticated
  USING (bucket_id = 'avatars' AND (storage.foldername(name))[1] = auth.uid()::text);

DROP POLICY IF EXISTS "avatars_user_delete" ON storage.objects;
CREATE POLICY "avatars_user_delete" ON storage.objects
  FOR DELETE TO authenticated
  USING (bucket_id = 'avatars' AND (storage.foldername(name))[1] = auth.uid()::text);

-- ── documents (private, admin upload) ──────────────────────────
DROP POLICY IF EXISTS "documents_member_read" ON storage.objects;
CREATE POLICY "documents_member_read" ON storage.objects
  FOR SELECT TO authenticated
  USING (bucket_id = 'documents');

DROP POLICY IF EXISTS "documents_admin_write" ON storage.objects;
CREATE POLICY "documents_admin_write" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'documents' AND public.is_admin());

DROP POLICY IF EXISTS "documents_admin_modify" ON storage.objects;
CREATE POLICY "documents_admin_modify" ON storage.objects
  FOR UPDATE TO authenticated
  USING (bucket_id = 'documents' AND public.is_admin());

DROP POLICY IF EXISTS "documents_admin_delete" ON storage.objects;
CREATE POLICY "documents_admin_delete" ON storage.objects
  FOR DELETE TO authenticated
  USING (bucket_id = 'documents' AND public.is_admin());

-- ── receipts (private; admin + owner read) ─────────────────────
DROP POLICY IF EXISTS "receipts_authenticated_read" ON storage.objects;
CREATE POLICY "receipts_authenticated_read" ON storage.objects
  FOR SELECT TO authenticated
  USING (bucket_id = 'receipts');

DROP POLICY IF EXISTS "receipts_admin_write" ON storage.objects;
CREATE POLICY "receipts_admin_write" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'receipts' AND public.is_admin());

-- ── events (public read, admin write) ──────────────────────────
DROP POLICY IF EXISTS "events_public_read" ON storage.objects;
CREATE POLICY "events_public_read" ON storage.objects
  FOR SELECT USING (bucket_id = 'events');

DROP POLICY IF EXISTS "events_admin_write" ON storage.objects;
CREATE POLICY "events_admin_write" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'events' AND public.is_admin());
