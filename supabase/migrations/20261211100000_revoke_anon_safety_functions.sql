-- Supabase grants EXECUTE on new public functions to anon directly, so
-- "REVOKE ... FROM PUBLIC" in 20261211090000 left anon able to call them.
-- They do nothing useful without a signed-in user, but members only need them.
REVOKE EXECUTE ON FUNCTION public.is_blocked_between(uuid) FROM anon;
REVOKE EXECUTE ON FUNCTION public.my_storage_objects() FROM anon;
REVOKE EXECUTE ON FUNCTION public.delete_my_account() FROM anon;
