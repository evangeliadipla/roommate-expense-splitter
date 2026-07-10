-- Add optional expense notes. The application and database use the same limit.
ALTER TABLE public.expenses
  ADD COLUMN notes TEXT,
  ADD CONSTRAINT expenses_notes_max_length
    CHECK (notes IS NULL OR char_length(notes) <= 500);

-- Allow a household member to record an expense paid by any member of the
-- same household. RLS remains the final authorization boundary for inserts.
DROP POLICY IF EXISTS "Members can create expenses in their households"
  ON public.expenses;

CREATE POLICY "Members can create expenses in their households"
  ON public.expenses FOR INSERT
  TO authenticated
  WITH CHECK (
    public.is_household_member(household_id, auth.uid())
    AND public.is_household_member(household_id, paid_by)
  );

-- Create the expense and all equal splits in one PostgreSQL statement. As a
-- SECURITY INVOKER function, the authenticated caller's table privileges and
-- the expenses/expense_splits RLS policies continue to apply.
CREATE OR REPLACE FUNCTION public.create_expense_with_equal_splits(
  p_household_id UUID,
  p_paid_by UUID,
  p_title TEXT,
  p_category TEXT,
  p_amount_cents BIGINT,
  p_expense_date DATE,
  p_notes TEXT,
  p_participant_ids UUID[]
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = ''
AS $$
DECLARE
  v_expense_id UUID;
  v_participant_count INTEGER;
  v_distinct_participant_count INTEGER;
  v_inserted_split_count INTEGER;
  v_base_share_cents BIGINT;
  v_remainder_cents BIGINT;
  v_notes TEXT;
  v_split_total NUMERIC(10, 2);
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Authentication is required.' USING ERRCODE = '42501';
  END IF;

  IF p_household_id IS NULL OR p_paid_by IS NULL THEN
    RAISE EXCEPTION 'Household and payer are required.' USING ERRCODE = '22023';
  END IF;

  IF p_title IS NULL OR pg_catalog.btrim(p_title) = ''
     OR pg_catalog.char_length(pg_catalog.btrim(p_title)) > 100 THEN
    RAISE EXCEPTION 'Expense title is invalid.' USING ERRCODE = '22023';
  END IF;

  IF p_category IS NULL OR p_category NOT IN (
    'rent',
    'utilities',
    'groceries',
    'internet',
    'cleaning',
    'household_items',
    'other'
  ) THEN
    RAISE EXCEPTION 'Expense category is invalid.' USING ERRCODE = '22023';
  END IF;

  IF p_amount_cents IS NULL
     OR p_amount_cents <= 0
     OR p_amount_cents > 100000000 THEN
    RAISE EXCEPTION 'Expense amount is invalid.' USING ERRCODE = '22023';
  END IF;

  IF p_expense_date IS NULL THEN
    RAISE EXCEPTION 'Expense date is required.' USING ERRCODE = '22023';
  END IF;

  v_notes := NULLIF(pg_catalog.btrim(p_notes), '');

  IF pg_catalog.char_length(v_notes) > 500 THEN
    RAISE EXCEPTION 'Expense notes are too long.' USING ERRCODE = '22023';
  END IF;

  IF p_participant_ids IS NULL
     OR pg_catalog.cardinality(p_participant_ids) = 0 THEN
    RAISE EXCEPTION 'At least one participant is required.' USING ERRCODE = '22023';
  END IF;

  SELECT
    pg_catalog.count(*),
    pg_catalog.count(DISTINCT participant_id)
  INTO v_participant_count, v_distinct_participant_count
  FROM pg_catalog.unnest(p_participant_ids) AS participants(participant_id);

  IF v_participant_count <> v_distinct_participant_count
     OR EXISTS (
       SELECT 1
       FROM pg_catalog.unnest(p_participant_ids) AS participants(participant_id)
       WHERE participant_id IS NULL
     ) THEN
    RAISE EXCEPTION 'Expense participants must be unique.' USING ERRCODE = '22023';
  END IF;

  IF p_amount_cents < v_participant_count THEN
    RAISE EXCEPTION 'Each participant must receive at least one cent.'
      USING ERRCODE = '22023';
  END IF;

  IF NOT public.is_household_member(p_household_id, auth.uid()) THEN
    RAISE EXCEPTION 'Caller is not a household member.' USING ERRCODE = '42501';
  END IF;

  IF NOT public.is_household_member(p_household_id, p_paid_by) THEN
    RAISE EXCEPTION 'Payer is not a household member.' USING ERRCODE = '42501';
  END IF;

  IF EXISTS (
    SELECT 1
    FROM pg_catalog.unnest(p_participant_ids) AS participants(participant_id)
    WHERE NOT public.is_household_member(p_household_id, participant_id)
  ) THEN
    RAISE EXCEPTION 'Participant is not a household member.' USING ERRCODE = '42501';
  END IF;

  INSERT INTO public.expenses (
    household_id,
    paid_by,
    title,
    category,
    amount,
    date,
    notes
  )
  VALUES (
    p_household_id,
    p_paid_by,
    pg_catalog.btrim(p_title),
    p_category,
    p_amount_cents::NUMERIC / 100,
    p_expense_date,
    v_notes
  )
  RETURNING id INTO v_expense_id;

  v_base_share_cents := p_amount_cents / v_participant_count;
  v_remainder_cents := p_amount_cents % v_participant_count;

  INSERT INTO public.expense_splits (expense_id, user_id, amount)
  SELECT
    v_expense_id,
    ranked_participants.participant_id,
    (
      v_base_share_cents
      + CASE
          WHEN ranked_participants.position <= v_remainder_cents THEN 1
          ELSE 0
        END
    )::NUMERIC / 100
  FROM (
    SELECT
      participant_id,
      pg_catalog.row_number() OVER (ORDER BY participant_id) AS position
    FROM pg_catalog.unnest(p_participant_ids) AS participants(participant_id)
  ) AS ranked_participants;

  GET DIAGNOSTICS v_inserted_split_count = ROW_COUNT;

  IF v_inserted_split_count <> v_participant_count THEN
    RAISE EXCEPTION 'Not all expense splits were created.' USING ERRCODE = '23514';
  END IF;

  SELECT pg_catalog.sum(amount)
  INTO v_split_total
  FROM public.expense_splits
  WHERE expense_id = v_expense_id;

  IF v_split_total <> p_amount_cents::NUMERIC / 100 THEN
    RAISE EXCEPTION 'Expense splits do not equal the expense amount.'
      USING ERRCODE = '23514';
  END IF;

  RETURN v_expense_id;
END;
$$;

REVOKE ALL ON FUNCTION public.create_expense_with_equal_splits(
  UUID, UUID, TEXT, TEXT, BIGINT, DATE, TEXT, UUID[]
) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.create_expense_with_equal_splits(
  UUID, UUID, TEXT, TEXT, BIGINT, DATE, TEXT, UUID[]
) FROM anon;
REVOKE ALL ON FUNCTION public.create_expense_with_equal_splits(
  UUID, UUID, TEXT, TEXT, BIGINT, DATE, TEXT, UUID[]
) FROM authenticated;
GRANT EXECUTE ON FUNCTION public.create_expense_with_equal_splits(
  UUID, UUID, TEXT, TEXT, BIGINT, DATE, TEXT, UUID[]
) TO authenticated;
