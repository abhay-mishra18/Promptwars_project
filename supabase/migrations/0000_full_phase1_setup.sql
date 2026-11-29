-- ============================================================================
-- OfferTrust Phase 1 — Complete Ready-to-Run Database Setup
-- Idempotent: Safe to run on a fresh or partially migrated Supabase database.
-- Run this entire script in: Supabase Dashboard -> SQL Editor -> New query
-- ============================================================================

-- 1. Custom Enum Types
DO $$ BEGIN
  CREATE TYPE public.user_role AS ENUM ('candidate', 'hr', 'admin');
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE public.offer_status AS ENUM (
    'PENDING_VERIFICATION',
    'VERIFIED',
    'REJECTED',
    'EXPIRED'
  );
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

-- 2. Profiles Table (1:1 with auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL UNIQUE,
  full_name TEXT NOT NULL CHECK (char_length(trim(full_name)) >= 2),
  role public.user_role NOT NULL DEFAULT 'candidate',
  phone TEXT,
  headline TEXT,
  company_name TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_profiles_role ON public.profiles(role);
CREATE INDEX IF NOT EXISTS idx_profiles_company_name ON public.profiles(LOWER(company_name));

-- 3. Offers Table
CREATE TABLE IF NOT EXISTS public.offers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  unique_offer_id TEXT NOT NULL UNIQUE,
  candidate_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  company_name TEXT NOT NULL CHECK (char_length(trim(company_name)) >= 2),
  hr_email TEXT,
  role_title TEXT NOT NULL CHECK (char_length(trim(role_title)) >= 2),
  location TEXT NOT NULL CHECK (char_length(trim(location)) >= 2),
  ctc_annual NUMERIC(14, 2) NOT NULL CHECK (ctc_annual > 0),
  joining_date DATE NOT NULL,
  status public.offer_status NOT NULL DEFAULT 'PENDING_VERIFICATION',
  verification_notes TEXT,
  reviewed_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  reviewed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_offers_candidate_id ON public.offers(candidate_id);
CREATE INDEX IF NOT EXISTS idx_offers_company_name ON public.offers(LOWER(company_name));
CREATE INDEX IF NOT EXISTS idx_offers_hr_email ON public.offers(LOWER(hr_email));
CREATE INDEX IF NOT EXISTS idx_offers_status ON public.offers(status);
CREATE INDEX IF NOT EXISTS idx_offers_created_at ON public.offers(created_at DESC);

-- 4. Audit Logs Table
CREATE TABLE IF NOT EXISTS public.audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id UUID NOT NULL,
  payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_audit_logs_entity ON public.audit_logs(entity_type, entity_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_actor ON public.audit_logs(actor_id);

-- 5. Updated-at Trigger Function
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_profiles_updated_at ON public.profiles;
CREATE TRIGGER trg_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_offers_updated_at ON public.offers;
CREATE TRIGGER trg_offers_updated_at
  BEFORE UPDATE ON public.offers
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- 6. Auto-create Profile on Auth Signup
-- Security: Self-signup only allows 'candidate' or 'hr'; never 'admin'.
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  raw_role TEXT;
  safe_role public.user_role;
  safe_name TEXT;
  safe_company TEXT;
BEGIN
  raw_role := COALESCE(NEW.raw_user_meta_data ->> 'role', 'candidate');
  IF raw_role = 'hr' THEN
    safe_role := 'hr';
  ELSE
    safe_role := 'candidate';
  END IF;

  safe_name := COALESCE(
    NULLIF(trim(NEW.raw_user_meta_data ->> 'full_name'), ''),
    split_part(COALESCE(NEW.email, 'User'), '@', 1)
  );

  safe_company := NULLIF(trim(NEW.raw_user_meta_data ->> 'company_name'), '');

  INSERT INTO public.profiles (id, email, full_name, role, company_name)
  VALUES (
    NEW.id,
    COALESCE(NEW.email, ''),
    safe_name,
    safe_role,
    safe_company
  )
  ON CONFLICT (id) DO NOTHING;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- 7. Helper Functions for RLS (SECURITY DEFINER to avoid infinite recursion)
CREATE OR REPLACE FUNCTION public.current_user_role()
RETURNS public.user_role
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT role FROM public.profiles WHERE id = auth.uid();
$$;

CREATE OR REPLACE FUNCTION public.current_user_company()
RETURNS TEXT
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT company_name FROM public.profiles WHERE id = auth.uid();
$$;

-- 8. Table & Function Privileges (Fixes "permission denied for table profiles")
GRANT USAGE ON SCHEMA public TO authenticated;

REVOKE ALL ON TABLE public.profiles FROM anon, PUBLIC;
REVOKE ALL ON TABLE public.offers FROM anon, PUBLIC;
REVOKE ALL ON TABLE public.audit_logs FROM anon, PUBLIC;

GRANT SELECT, INSERT, UPDATE ON TABLE public.profiles TO authenticated;
GRANT SELECT, INSERT, UPDATE ON TABLE public.offers TO authenticated;
GRANT SELECT, INSERT ON TABLE public.audit_logs TO authenticated;

REVOKE ALL ON FUNCTION public.current_user_role() FROM anon, PUBLIC;
REVOKE ALL ON FUNCTION public.current_user_company() FROM anon, PUBLIC;
GRANT EXECUTE ON FUNCTION public.current_user_role() TO authenticated;
GRANT EXECUTE ON FUNCTION public.current_user_company() TO authenticated;

-- 9. Enable Row Level Security (RLS) on ALL tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.offers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- 10. RLS Policies: profiles
DROP POLICY IF EXISTS "profiles_select_own" ON public.profiles;
CREATE POLICY "profiles_select_own"
  ON public.profiles FOR SELECT
  TO authenticated
  USING (id = auth.uid());

DROP POLICY IF EXISTS "profiles_select_admin" ON public.profiles;
CREATE POLICY "profiles_select_admin"
  ON public.profiles FOR SELECT
  TO authenticated
  USING (public.current_user_role() = 'admin');

DROP POLICY IF EXISTS "profiles_select_hr_for_company_offers" ON public.profiles;
CREATE POLICY "profiles_select_hr_for_company_offers"
  ON public.profiles FOR SELECT
  TO authenticated
  USING (
    public.current_user_role() = 'hr'
    AND EXISTS (
      SELECT 1 FROM public.offers o
      WHERE o.candidate_id = profiles.id
        AND (
          (public.current_user_company() IS NOT NULL AND LOWER(o.company_name) = LOWER(public.current_user_company()))
          OR (o.hr_email IS NOT NULL AND LOWER(o.hr_email) = LOWER(auth.jwt() ->> 'email'))
        )
    )
  );

DROP POLICY IF EXISTS "profiles_insert_own" ON public.profiles;
CREATE POLICY "profiles_insert_own"
  ON public.profiles FOR INSERT
  TO authenticated
  WITH CHECK (
    id = auth.uid()
    AND role IN ('candidate', 'hr')
  );

DROP POLICY IF EXISTS "profiles_update_own" ON public.profiles;
CREATE POLICY "profiles_update_own"
  ON public.profiles FOR UPDATE
  TO authenticated
  USING (id = auth.uid())
  WITH CHECK (
    id = auth.uid()
    AND role = public.current_user_role()
  );

-- 11. RLS Policies: offers
DROP POLICY IF EXISTS "offers_select_candidate_own" ON public.offers;
CREATE POLICY "offers_select_candidate_own"
  ON public.offers FOR SELECT
  TO authenticated
  USING (candidate_id = auth.uid());

DROP POLICY IF EXISTS "offers_select_hr_company" ON public.offers;
CREATE POLICY "offers_select_hr_company"
  ON public.offers FOR SELECT
  TO authenticated
  USING (
    public.current_user_role() = 'hr'
    AND (
      (public.current_user_company() IS NOT NULL AND LOWER(company_name) = LOWER(public.current_user_company()))
      OR (hr_email IS NOT NULL AND LOWER(hr_email) = LOWER(auth.jwt() ->> 'email'))
    )
  );

DROP POLICY IF EXISTS "offers_select_admin" ON public.offers;
CREATE POLICY "offers_select_admin"
  ON public.offers FOR SELECT
  TO authenticated
  USING (public.current_user_role() = 'admin');

DROP POLICY IF EXISTS "offers_insert_candidate" ON public.offers;
CREATE POLICY "offers_insert_candidate"
  ON public.offers FOR INSERT
  TO authenticated
  WITH CHECK (
    candidate_id = auth.uid()
    AND public.current_user_role() = 'candidate'
    AND status = 'PENDING_VERIFICATION'
    AND reviewed_by IS NULL
    AND reviewed_at IS NULL
  );

DROP POLICY IF EXISTS "offers_update_hr_company" ON public.offers;
CREATE POLICY "offers_update_hr_company"
  ON public.offers FOR UPDATE
  TO authenticated
  USING (
    public.current_user_role() = 'hr'
    AND (
      (public.current_user_company() IS NOT NULL AND LOWER(company_name) = LOWER(public.current_user_company()))
      OR (hr_email IS NOT NULL AND LOWER(hr_email) = LOWER(auth.jwt() ->> 'email'))
    )
  )
  WITH CHECK (
    public.current_user_role() = 'hr'
    AND (
      (public.current_user_company() IS NOT NULL AND LOWER(company_name) = LOWER(public.current_user_company()))
      OR (hr_email IS NOT NULL AND LOWER(hr_email) = LOWER(auth.jwt() ->> 'email'))
    )
  );

DROP POLICY IF EXISTS "offers_update_admin" ON public.offers;
CREATE POLICY "offers_update_admin"
  ON public.offers FOR UPDATE
  TO authenticated
  USING (public.current_user_role() = 'admin')
  WITH CHECK (public.current_user_role() = 'admin');

-- 12. RLS Policies: audit_logs
DROP POLICY IF EXISTS "audit_logs_insert_authenticated" ON public.audit_logs;
CREATE POLICY "audit_logs_insert_authenticated"
  ON public.audit_logs FOR INSERT
  TO authenticated
  WITH CHECK (actor_id = auth.uid());

DROP POLICY IF EXISTS "audit_logs_select_own_or_admin" ON public.audit_logs;
CREATE POLICY "audit_logs_select_own_or_admin"
  ON public.audit_logs FOR SELECT
  TO authenticated
  USING (
    actor_id = auth.uid()
    OR public.current_user_role() = 'admin'
  );

-- 13. Backfill profiles for any auth.users created before trigger existed
INSERT INTO public.profiles (id, email, full_name, role, company_name)
SELECT
  u.id,
  COALESCE(u.email, ''),
  COALESCE(
    NULLIF(trim(u.raw_user_meta_data ->> 'full_name'), ''),
    split_part(COALESCE(u.email, 'User'), '@', 1)
  ),
  CASE
    WHEN (u.raw_user_meta_data ->> 'role') = 'hr' THEN 'hr'::public.user_role
    ELSE 'candidate'::public.user_role
  END,
  NULLIF(trim(u.raw_user_meta_data ->> 'company_name'), '')
FROM auth.users u
ON CONFLICT (id) DO NOTHING;
