-- ============================================================================
-- Investraders — account deletion, blocking and member reports
-- ============================================================================
-- Google Play requires (1) apps that let people create an account to also let
-- them delete it, from inside the app and from a web page, and (2) apps with
-- direct messages or a public feed to let members block and report each other.
-- This adds:
--
--   public."UserBlock"           who has blocked whom. A blocked member cannot send
--                                messages or connection requests to the person who
--                                blocked them; the app also hides their content.
--   public."UserReport"          reports about a member (PostReport covers one post)
--   public.my_storage_objects()  names of the files the caller uploaded, so the app
--                                can remove them through the Storage API first
--   public.delete_my_account()   permanently deletes the caller's account and data
--
-- What is deleted: the profile and everything that belongs to it (posts, comments,
-- messages, notifications, connections, stories, circle answers, invitations,
-- introductions, reports, saved items), investment projects and investor listings
-- the member owns, the interest they expressed, event and training registrations.
-- What is kept: circles the member created that other people still use (handed to a
-- moderator when there is one) and an audit-log line recording that an account was
-- deleted (the account id only, no personal data).
--
-- Idempotent: safe to run more than once.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. Blocking
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public."UserBlock" (
  blocker_id   UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  blocked_id   UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  created_date TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT timezone('utc'::text, now()),
  PRIMARY KEY (blocker_id, blocked_id),
  CHECK (blocker_id <> blocked_id)
);
CREATE INDEX IF NOT EXISTS user_block_blocked_idx ON public."UserBlock" (blocked_id);

ALTER TABLE public."UserBlock" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "block_select_own" ON public."UserBlock";
DROP POLICY IF EXISTS "block_insert_own" ON public."UserBlock";
DROP POLICY IF EXISTS "block_delete_own" ON public."UserBlock";
-- Only the person who blocked can see the block: the blocked member is not told.
CREATE POLICY "block_select_own" ON public."UserBlock" FOR SELECT TO authenticated USING (blocker_id = auth.uid());
CREATE POLICY "block_insert_own" ON public."UserBlock" FOR INSERT TO authenticated WITH CHECK (blocker_id = auth.uid());
CREATE POLICY "block_delete_own" ON public."UserBlock" FOR DELETE TO authenticated USING (blocker_id = auth.uid());
GRANT SELECT, INSERT, DELETE ON public."UserBlock" TO authenticated;

-- Is there a block between the caller and another member, in either direction?
CREATE OR REPLACE FUNCTION public.is_blocked_between(p_other uuid)
RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public."UserBlock"
    WHERE (blocker_id = auth.uid() AND blocked_id = p_other)
       OR (blocker_id = p_other AND blocked_id = auth.uid())
  );
$$;
REVOKE ALL ON FUNCTION public.is_blocked_between(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_blocked_between(uuid) TO authenticated;

-- Messages and connection requests are refused between members who blocked each other.
DROP POLICY IF EXISTS "dm_insert_sender" ON public."DirectMessage";
CREATE POLICY "dm_insert_sender" ON public."DirectMessage"
  FOR INSERT TO authenticated
  WITH CHECK (sender_id = auth.uid() AND NOT public.is_blocked_between(recipient_id));

DROP POLICY IF EXISTS "connection_insert_requester" ON public."Connection";
CREATE POLICY "connection_insert_requester" ON public."Connection"
  FOR INSERT TO authenticated
  WITH CHECK (
    requester_id = auth.uid() AND recipient_id <> auth.uid()
    AND COALESCE(status, 'pending') = 'pending'
    AND NOT public.is_blocked_between(recipient_id)
  );

-- Blocking someone also ends any connection with them.
CREATE OR REPLACE FUNCTION public.end_connection_on_block()
RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  DELETE FROM public."Connection"
   WHERE (requester_id = NEW.blocker_id AND recipient_id = NEW.blocked_id)
      OR (requester_id = NEW.blocked_id AND recipient_id = NEW.blocker_id);
  RETURN NEW;
END;
$$;
DROP TRIGGER IF EXISTS trg_end_connection_on_block ON public."UserBlock";
CREATE TRIGGER trg_end_connection_on_block
  AFTER INSERT ON public."UserBlock"
  FOR EACH ROW EXECUTE FUNCTION public.end_connection_on_block();

-- ----------------------------------------------------------------------------
-- 2. Reports about a member
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public."UserReport" (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reported_id  UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  reporter_id  UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  reason       TEXT CHECK (length(reason) <= 500),
  status       TEXT NOT NULL DEFAULT 'NEW' CHECK (status IN ('NEW', 'REVIEWED', 'DISMISSED', 'ACTIONED')),
  created_date TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT timezone('utc'::text, now()),
  UNIQUE (reported_id, reporter_id),
  CHECK (reported_id <> reporter_id)
);

ALTER TABLE public."UserReport" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "user_report_select_own_or_admin" ON public."UserReport";
DROP POLICY IF EXISTS "user_report_insert_reporter" ON public."UserReport";
DROP POLICY IF EXISTS "user_report_update_admin" ON public."UserReport";
DROP POLICY IF EXISTS "user_report_delete_admin" ON public."UserReport";
CREATE POLICY "user_report_select_own_or_admin" ON public."UserReport"
  FOR SELECT TO authenticated USING (reporter_id = auth.uid() OR public.is_admin());
CREATE POLICY "user_report_insert_reporter" ON public."UserReport"
  FOR INSERT TO authenticated WITH CHECK (reporter_id = auth.uid() AND status = 'NEW');
CREATE POLICY "user_report_update_admin" ON public."UserReport"
  FOR UPDATE TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY "user_report_delete_admin" ON public."UserReport"
  FOR DELETE TO authenticated USING (public.is_admin());
GRANT SELECT, INSERT, UPDATE, DELETE ON public."UserReport" TO authenticated;

-- ----------------------------------------------------------------------------
-- 3. Account deletion
-- ----------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.my_storage_objects()
RETURNS TABLE (bucket_id text, name text)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  IF auth.uid() IS NULL OR to_regclass('storage.objects') IS NULL THEN
    RETURN;
  END IF;
  RETURN QUERY EXECUTE
    'SELECT o.bucket_id::text, o.name::text FROM storage.objects o WHERE o.owner = $1'
    USING auth.uid();
END;
$$;

REVOKE ALL ON FUNCTION public.my_storage_objects() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.my_storage_objects() TO authenticated;


CREATE OR REPLACE FUNCTION public.delete_my_account()
RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public
AS $$
DECLARE
  uid uuid := auth.uid();
  uid_text text;
  fk record;
  nullable boolean;
BEGIN
  IF uid IS NULL THEN
    RAISE EXCEPTION 'Sign in to delete your account' USING ERRCODE = '28000';
  END IF;
  uid_text := uid::text;

  -- Circles: leave every circle; hand circles the member created to a moderator,
  -- and remove the ones nobody else belongs to.
  PERFORM set_config('app.circle_guard_bypass', 'on', true);
  UPDATE public."Circle"
     SET member_ids = array_remove(member_ids, uid),
         moderator_ids = array_remove(moderator_ids, uid)
   WHERE uid = ANY(COALESCE(member_ids, '{}')) OR uid = ANY(COALESCE(moderator_ids, '{}'));
  UPDATE public."Circle"
     SET created_by_id = moderator_ids[1],
         moderator_ids = moderator_ids[2:]
   WHERE created_by_id = uid AND cardinality(COALESCE(moderator_ids, '{}')) > 0;
  DELETE FROM public."Circle"
   WHERE created_by_id = uid AND cardinality(COALESCE(member_ids, '{}')) = 0;
  PERFORM set_config('app.circle_guard_bypass', 'off', true);

  -- Likes, saves, votes and story views the member left on other people's content.
  UPDATE public."Post" SET liked_by = array_remove(liked_by, uid), saved_by = array_remove(saved_by, uid)
   WHERE uid = ANY(COALESCE(liked_by, '{}')) OR uid = ANY(COALESCE(saved_by, '{}'));
  UPDATE public."CircleResponse" SET upvoted_by = array_remove(upvoted_by, uid), downvoted_by = array_remove(downvoted_by, uid)
   WHERE uid = ANY(COALESCE(upvoted_by, '{}')) OR uid = ANY(COALESCE(downvoted_by, '{}'));
  UPDATE public."Story" SET viewed_by = array_remove(viewed_by, uid)
   WHERE uid = ANY(COALESCE(viewed_by, '{}'));

  -- Records linked to the member by a text id (no foreign key to cascade from).
  DELETE FROM public."InvestorInterest" WHERE investor_user_id = uid_text;
  DELETE FROM public."InvestmentProject" WHERE user_id = uid_text;
  DELETE FROM public."InvestmentOrganization" WHERE user_id = uid_text;  -- funds follow by cascade
  DELETE FROM public.event_registrations WHERE user_id = uid;
  IF to_regclass('public."TrainingRegistration"') IS NOT NULL THEN
    DELETE FROM public."TrainingRegistration" WHERE user_id = uid;
  END IF;

  -- Any foreign key to the member that would block the deletion (no cascade rule):
  -- clear the link when the column allows it, otherwise remove the row.
  FOR fk IN
    SELECT c.conrelid::regclass AS tbl, a.attname AS col, a.attnotnull AS not_null
      FROM pg_constraint c
      JOIN pg_attribute a ON a.attrelid = c.conrelid AND a.attnum = c.conkey[1]
      JOIN pg_namespace n ON n.oid = (SELECT relnamespace FROM pg_class WHERE oid = c.conrelid)
     WHERE c.contype = 'f'
       AND cardinality(c.conkey) = 1
       AND n.nspname = 'public'
       AND c.confdeltype IN ('a', 'r')
       AND c.confrelid IN ('public.profiles'::regclass, 'auth.users'::regclass)
  LOOP
    nullable := NOT fk.not_null;
    IF nullable THEN
      EXECUTE format('UPDATE %s SET %I = NULL WHERE %I = $1', fk.tbl, fk.col, fk.col) USING uid;
    ELSE
      EXECUTE format('DELETE FROM %s WHERE %I = $1', fk.tbl, fk.col) USING uid;
    END IF;
  END LOOP;

  -- The profile, then the sign-in account. Foreign keys cascade to the rest.
  DELETE FROM public.profiles WHERE id = uid;
  DELETE FROM auth.users WHERE id = uid;

  INSERT INTO public."AuditLog" (admin_id, admin_name, action, details)
  VALUES (NULL, 'system', 'account_deleted', 'Member ' || uid_text || ' deleted their account');
END;
$$;

REVOKE ALL ON FUNCTION public.delete_my_account() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.delete_my_account() TO authenticated;

NOTIFY pgrst, 'reload schema';
