-- Fix household onboarding RLS so authenticated users can create a household
-- and insert themselves as the initial owner without disabling RLS.

ALTER TABLE public.households
  ADD COLUMN IF NOT EXISTS created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conrelid = 'public.households'::regclass
      AND conname = 'households_created_by_fkey'
  ) THEN
    ALTER TABLE public.households
      ADD CONSTRAINT households_created_by_fkey
      FOREIGN KEY (created_by)
      REFERENCES public.profiles(id)
      ON DELETE SET NULL;
  END IF;
END $$;

UPDATE public.households AS h
SET created_by = owner_members.user_id
FROM (
  SELECT DISTINCT ON (household_id)
    household_id,
    user_id
  FROM public.household_members
  WHERE role = 'owner'
  ORDER BY household_id, created_at ASC
) AS owner_members
WHERE h.id = owner_members.household_id
  AND h.created_by IS NULL;

CREATE INDEX IF NOT EXISTS idx_households_created_by
  ON public.households(created_by);

CREATE OR REPLACE FUNCTION public.is_household_creator(
  p_household_id UUID,
  p_user_id UUID
)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.households
    WHERE id = p_household_id
      AND created_by = p_user_id
  );
$$;

DROP POLICY IF EXISTS "Any authenticated user can create a household"
  ON public.households;
DROP POLICY IF EXISTS "Authenticated users can create owned households"
  ON public.households;

CREATE POLICY "Authenticated users can create owned households"
  ON public.households FOR INSERT
  TO authenticated
  WITH CHECK (created_by = auth.uid());

DROP POLICY IF EXISTS "Household creators can read households they created"
  ON public.households;

CREATE POLICY "Household creators can read households they created"
  ON public.households FOR SELECT
  TO authenticated
  USING (created_by = auth.uid());

DROP POLICY IF EXISTS "Members can insert household members"
  ON public.household_members;
DROP POLICY IF EXISTS "Creators and owners can insert household members"
  ON public.household_members;

CREATE POLICY "Creators and owners can insert household members"
  ON public.household_members FOR INSERT
  TO authenticated
  WITH CHECK (
    (
      auth.uid() = user_id
      AND role = 'owner'
      AND public.is_household_creator(household_id, auth.uid())
      AND NOT public.household_has_members(household_id)
    )
    OR public.is_household_owner(household_id, auth.uid())
  );
