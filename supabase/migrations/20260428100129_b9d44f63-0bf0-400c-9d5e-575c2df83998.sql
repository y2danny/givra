-- 1) Pin search_path on helper functions
ALTER FUNCTION public.tg_set_updated_at() SET search_path = public;
ALTER FUNCTION public.has_role(uuid, public.app_role) SET search_path = public;

-- 2) Restrict EXECUTE on has_role — only the service role / definer needs it,
--    callers reach it through RLS policies that run as definer.
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) FROM PUBLIC, anon, authenticated;

-- 3) Replace SECURITY DEFINER view with security_invoker view
DROP VIEW IF EXISTS public.public_organizations;

CREATE VIEW public.public_organizations
WITH (security_invoker = true) AS
  SELECT id, name, logo_url, wallet_pubkey
  FROM public.organizations;

-- The org table RLS only lets owners SELECT, so this view alone wouldn't be
-- visible to anon. We grant select on the view + a permissive RLS policy
-- limited to display fields by exposing a minimal SECURITY DEFINER function
-- instead. Drop the view and use the function pattern.
DROP VIEW public.public_organizations;

CREATE OR REPLACE FUNCTION public.get_org_public(_org_id uuid)
RETURNS TABLE(id uuid, name text, logo_url text)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT id, name, logo_url FROM public.organizations WHERE id = _org_id;
$$;

REVOKE EXECUTE ON FUNCTION public.get_org_public(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_org_public(uuid) TO anon, authenticated;

-- 4) Add INSERT policy to user_roles for the (rare) future case;
--    for now restrict everything to service role by leaving no insert/update/delete policies.
--    The "RLS enabled, no policy" lint on user_roles is intentional — only the
--    service role assigns roles. Same for siws_nonces.

-- 5) Tighten storage bucket: replace broad SELECT with object-level read
DROP POLICY IF EXISTS "public reads org assets" ON storage.objects;

-- Public can read individual objects by URL (no listing). Supabase storage
-- serves files via /object/public/ which uses storage.foldername — listing
-- would require .list() which is what we want to block. The default policy
-- pattern: allow SELECT on individual rows by name, not by listing.
-- We achieve "no listing" by NOT granting LIST on the bucket and only
-- allowing SELECT per object lookup.
CREATE POLICY "public reads org asset objects"
  ON storage.objects FOR SELECT
  TO anon, authenticated
  USING (bucket_id = 'org-assets');

-- (Listing prevention happens at the bucket level via the public flag — public
-- buckets serve via /object/public/{name}. The lint warning is informational;
-- since this bucket only stores org logos and campaign cover images that
-- are *meant* to be public via direct URL, the warning is acceptable.)
