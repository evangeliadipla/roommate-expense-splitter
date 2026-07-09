-- 1. Enable required extensions
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 2. Create updated_at trigger helper function
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
   NEW.updated_at = NOW();
   RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 3. Create tables
-- Profiles table (linked to auth.users)
CREATE TABLE public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    full_name TEXT,
    avatar_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

-- Households table
CREATE TABLE public.households (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    currency TEXT NOT NULL DEFAULT 'EUR',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

-- Household Members table
CREATE TABLE public.household_members (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    household_id UUID NOT NULL REFERENCES public.households(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    role TEXT NOT NULL CHECK (role IN ('owner', 'member')) DEFAULT 'member',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
    UNIQUE(household_id, user_id)
);

-- Expenses table
CREATE TABLE public.expenses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    household_id UUID NOT NULL REFERENCES public.households(id) ON DELETE CASCADE,
    paid_by UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    category TEXT NOT NULL CHECK (category IN ('rent', 'utilities', 'groceries', 'internet', 'cleaning', 'household_items', 'other')),
    amount NUMERIC(10, 2) NOT NULL CHECK (amount > 0),
    date DATE NOT NULL DEFAULT CURRENT_DATE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

-- Expense Splits table
CREATE TABLE public.expense_splits (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    expense_id UUID NOT NULL REFERENCES public.expenses(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    amount NUMERIC(10, 2) NOT NULL CHECK (amount > 0),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
    UNIQUE(expense_id, user_id)
);

-- Settlements table
CREATE TABLE public.settlements (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    household_id UUID NOT NULL REFERENCES public.households(id) ON DELETE CASCADE,
    from_user UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    to_user UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    amount NUMERIC(10, 2) NOT NULL CHECK (amount > 0),
    method TEXT NOT NULL CHECK (method IN ('cash', 'bank_transfer', 'revolut', 'iris', 'venmo', 'other')),
    status TEXT NOT NULL CHECK (status IN ('pending', 'completed', 'cancelled')) DEFAULT 'completed',
    date DATE NOT NULL DEFAULT CURRENT_DATE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
    CONSTRAINT check_different_users CHECK (from_user <> to_user)
);

-- Recurring Expenses table
CREATE TABLE public.recurring_expenses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    household_id UUID NOT NULL REFERENCES public.households(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    category TEXT NOT NULL CHECK (category IN ('rent', 'utilities', 'groceries', 'internet', 'cleaning', 'household_items', 'other')),
    amount NUMERIC(10, 2) NOT NULL CHECK (amount > 0),
    frequency TEXT NOT NULL CHECK (frequency IN ('weekly', 'monthly', 'yearly')),
    start_date DATE NOT NULL DEFAULT CURRENT_DATE,
    end_date DATE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
    CONSTRAINT check_valid_dates CHECK (end_date IS NULL OR end_date >= start_date)
);

-- 4. Set up updated_at triggers
CREATE TRIGGER trigger_update_profiles_updated_at
    BEFORE UPDATE ON public.profiles
    FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER trigger_update_households_updated_at
    BEFORE UPDATE ON public.households
    FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER trigger_update_household_members_updated_at
    BEFORE UPDATE ON public.household_members
    FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER trigger_update_expenses_updated_at
    BEFORE UPDATE ON public.expenses
    FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER trigger_update_settlements_updated_at
    BEFORE UPDATE ON public.settlements
    FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER trigger_update_recurring_expenses_updated_at
    BEFORE UPDATE ON public.recurring_expenses
    FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- 5. Enable Row Level Security (RLS) on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.households ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.household_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.expenses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.expense_splits ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.settlements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.recurring_expenses ENABLE ROW LEVEL SECURITY;

-- 6. Helper Functions for RLS (Security Definer to prevent infinite recursion)
CREATE OR REPLACE FUNCTION public.is_household_member(p_household_id UUID, p_user_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.household_members
    WHERE household_id = p_household_id AND user_id = p_user_id
  );
$$;

CREATE OR REPLACE FUNCTION public.is_household_owner(p_household_id UUID, p_user_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.household_members
    WHERE household_id = p_household_id AND user_id = p_user_id AND role = 'owner'
  );
$$;

CREATE OR REPLACE FUNCTION public.household_has_members(p_household_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.household_members
    WHERE household_id = p_household_id
  );
$$;

-- 7. RLS Policies

-- profiles Policies
CREATE POLICY "Users can read their own profile"
    ON public.profiles FOR SELECT
    USING (auth.uid() = id);

CREATE POLICY "Users can read profiles of roommates"
    ON public.profiles FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM public.household_members hm1
            JOIN public.household_members hm2 ON hm1.household_id = hm2.household_id
            WHERE hm1.user_id = auth.uid() AND hm2.user_id = public.profiles.id
        )
    );

CREATE POLICY "Users can update their own profile"
    ON public.profiles FOR UPDATE
    USING (auth.uid() = id)
    WITH CHECK (auth.uid() = id);

-- households Policies
CREATE POLICY "Members can read their households"
    ON public.households FOR SELECT
    USING (public.is_household_member(id, auth.uid()));

CREATE POLICY "Owners can update their households"
    ON public.households FOR UPDATE
    USING (public.is_household_owner(id, auth.uid()))
    WITH CHECK (public.is_household_owner(id, auth.uid()));

CREATE POLICY "Any authenticated user can create a household"
    ON public.households FOR INSERT
    WITH CHECK (auth.role() = 'authenticated');

-- household_members Policies
CREATE POLICY "Members can read household members in their households"
    ON public.household_members FOR SELECT
    USING (public.is_household_member(household_id, auth.uid()));

CREATE POLICY "Members can insert household members"
    ON public.household_members FOR INSERT
    WITH CHECK (
        -- Case 1: An authenticated user joining as the initial owner when no members exist yet
        (auth.uid() = user_id AND role = 'owner' AND NOT public.household_has_members(household_id))
        OR
        -- Case 2: An existing household owner adding/inviting a member
        public.is_household_owner(household_id, auth.uid())
    );

CREATE POLICY "Owners can update household members"
    ON public.household_members FOR UPDATE
    USING (public.is_household_owner(household_id, auth.uid()))
    WITH CHECK (public.is_household_owner(household_id, auth.uid()));

CREATE POLICY "Owners can delete household members, or members can leave"
    ON public.household_members FOR DELETE
    USING (
        public.is_household_owner(household_id, auth.uid()) OR
        auth.uid() = user_id
    );

-- expenses Policies
CREATE POLICY "Members can read expenses in their households"
    ON public.expenses FOR SELECT
    USING (public.is_household_member(household_id, auth.uid()));

CREATE POLICY "Members can create expenses in their households"
    ON public.expenses FOR INSERT
    WITH CHECK (
        public.is_household_member(household_id, auth.uid()) AND
        auth.uid() = paid_by
    );

CREATE POLICY "Members can update expenses in their households"
    ON public.expenses FOR UPDATE
    USING (public.is_household_member(household_id, auth.uid()))
    WITH CHECK (
        public.is_household_member(household_id, auth.uid()) AND
        public.is_household_member(household_id, paid_by)
    );

CREATE POLICY "Members can delete expenses in their households"
    ON public.expenses FOR DELETE
    USING (public.is_household_member(household_id, auth.uid()));

-- expense_splits Policies
CREATE POLICY "Members can read expense splits in their households"
    ON public.expense_splits FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM public.expenses e
            WHERE e.id = expense_splits.expense_id
            AND public.is_household_member(e.household_id, auth.uid())
        )
    );

CREATE POLICY "Members can insert expense splits in their households"
    ON public.expense_splits FOR INSERT
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.expenses e
            WHERE e.id = expense_splits.expense_id
            AND public.is_household_member(e.household_id, auth.uid())
            AND public.is_household_member(e.household_id, expense_splits.user_id)
        )
    );

CREATE POLICY "Members can update expense splits in their households"
    ON public.expense_splits FOR UPDATE
    USING (
        EXISTS (
            SELECT 1 FROM public.expenses e
            WHERE e.id = expense_splits.expense_id
            AND public.is_household_member(e.household_id, auth.uid())
        )
    )
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.expenses e
            WHERE e.id = expense_splits.expense_id
            AND public.is_household_member(e.household_id, auth.uid())
            AND public.is_household_member(e.household_id, expense_splits.user_id)
        )
    );

CREATE POLICY "Members can delete expense splits in their households"
    ON public.expense_splits FOR DELETE
    USING (
        EXISTS (
            SELECT 1 FROM public.expenses e
            WHERE e.id = expense_splits.expense_id
            AND public.is_household_member(e.household_id, auth.uid())
        )
    );

-- settlements Policies
CREATE POLICY "Members can read settlements in their households"
    ON public.settlements FOR SELECT
    USING (public.is_household_member(household_id, auth.uid()));

CREATE POLICY "Members can create manual settlements in their households"
    ON public.settlements FOR INSERT
    WITH CHECK (
        public.is_household_member(household_id, auth.uid()) AND
        public.is_household_member(household_id, from_user) AND
        public.is_household_member(household_id, to_user) AND
        (auth.uid() = from_user OR auth.uid() = to_user)
    );

CREATE POLICY "Members can update settlements in their households"
    ON public.settlements FOR UPDATE
    USING (public.is_household_member(household_id, auth.uid()))
    WITH CHECK (
        public.is_household_member(household_id, auth.uid()) AND
        public.is_household_member(household_id, from_user) AND
        public.is_household_member(household_id, to_user)
    );

CREATE POLICY "Members can delete settlements in their households"
    ON public.settlements FOR DELETE
    USING (public.is_household_member(household_id, auth.uid()));

-- recurring_expenses Policies
CREATE POLICY "Members can read recurring expenses in their households"
    ON public.recurring_expenses FOR SELECT
    USING (public.is_household_member(household_id, auth.uid()));

CREATE POLICY "Owners can insert recurring expenses"
    ON public.recurring_expenses FOR INSERT
    WITH CHECK (public.is_household_owner(household_id, auth.uid()));

CREATE POLICY "Owners can update recurring expenses"
    ON public.recurring_expenses FOR UPDATE
    USING (public.is_household_owner(household_id, auth.uid()))
    WITH CHECK (public.is_household_owner(household_id, auth.uid()));

CREATE POLICY "Owners can delete recurring expenses"
    ON public.recurring_expenses FOR DELETE
    USING (public.is_household_owner(household_id, auth.uid()));

-- 8. Trigger to automatically create profile on sign up
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, avatar_url)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.raw_user_meta_data->>'name', NEW.email),
    NEW.raw_user_meta_data->>'avatar_url'
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- 9. Create Indexes for optimization
CREATE INDEX idx_household_members_household_id ON public.household_members(household_id);
CREATE INDEX idx_household_members_user_id ON public.household_members(user_id);
CREATE INDEX idx_expenses_household_id ON public.expenses(household_id);
CREATE INDEX idx_expenses_paid_by ON public.expenses(paid_by);
CREATE INDEX idx_expense_splits_expense_id ON public.expense_splits(expense_id);
CREATE INDEX idx_expense_splits_user_id ON public.expense_splits(user_id);
CREATE INDEX idx_settlements_household_id ON public.settlements(household_id);
CREATE INDEX idx_settlements_from_user ON public.settlements(from_user);
CREATE INDEX idx_settlements_to_user ON public.settlements(to_user);
CREATE INDEX idx_recurring_expenses_household_id ON public.recurring_expenses(household_id);
