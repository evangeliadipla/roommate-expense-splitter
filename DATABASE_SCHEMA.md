# Roommate Expense Splitter — Database Schema Documentation

This document describes the database schema, relationships, Row Level Security (RLS) policies, indexes, and triggers implemented in `supabase/migrations/001_initial_schema.sql` and follow-up migrations for the Roommate Expense Splitter app.

---

## Required Extensions

* `pgcrypto`: Enabled by the migration so `gen_random_uuid()` can be used for UUID primary key defaults in Supabase/PostgreSQL.

---

## Entity Relationship Diagram

The diagram below outlines the core relationships between tables in the schema.

```mermaid
erDiagram
    users ||--o| profiles : "has profile"
    profiles ||--o{ households : "creates"
    profiles ||--o{ household_members : "is member of"
    households ||--o{ household_members : "has members"
    households ||--o{ expenses : "contains"
    profiles ||--o{ expenses : "paid by"
    expenses ||--o{ expense_splits : "split into"
    profiles ||--o{ expense_splits : "owes share"
    households ||--o{ settlements : "contains"
    profiles ||--o{ settlements : "debtor (from)"
    profiles ||--o{ settlements : "creditor (to)"
    households ||--o{ recurring_expenses : "has recurring rules"
```

---

## Tables

### 1. `profiles`
Tracks user details. Each profile corresponds to a user in Supabase's built-in `auth.users` table.
* **id** (UUID, PK): References `auth.users.id` with `ON DELETE CASCADE`.
* **full_name** (TEXT): User's full or display name (falls back to email).
* **avatar_url** (TEXT): Profile photo/avatar URL.
* **created_at** (TIMESTAMP WITH TIME ZONE): Auto-initialized creation time.
* **updated_at** (TIMESTAMP WITH TIME ZONE): Automated update timestamp.

### 2. `households`
Represents a group of roommates sharing expenses.
* **id** (UUID, PK): Auto-generated unique identifier.
* **name** (TEXT): The name of the household (e.g., "Apartment 4B").
* **currency** (TEXT): Currency used for split calculations (defaults to `'EUR'`).
* **created_by** (UUID, FK): References `profiles.id`, identifying the authenticated user who created the household.
* **created_at** / **updated_at** (TIMESTAMP WITH TIME ZONE): Standard tracking columns.

### 3. `household_members`
A join table linking profiles to households.
* **id** (UUID, PK): Auto-generated unique identifier.
* **household_id** (UUID, FK): References `households.id` (`ON DELETE CASCADE`).
* **user_id** (UUID, FK): References `profiles.id` (`ON DELETE CASCADE`).
* **role** (TEXT): The member's permission role. Checked constraint: `role IN ('owner', 'member')`. Defaults to `'member'`.
* **created_at** / **updated_at** (TIMESTAMP WITH TIME ZONE).
* **Unique Constraint**: `(household_id, user_id)` ensures a user cannot join a household multiple times.

### 4. `expenses`
Stores shared expenses logged within a household.
* **id** (UUID, PK): Auto-generated unique identifier.
* **household_id** (UUID, FK): References `households.id` (`ON DELETE CASCADE`).
* **paid_by** (UUID, FK): References `profiles.id` (`ON DELETE CASCADE`) representing the roommate who paid the full amount.
* **title** (TEXT): The name or description of the expense (e.g., "Electricity Bill").
* **category** (TEXT): The expense category. Checked constraint: `category IN ('rent', 'utilities', 'groceries', 'internet', 'cleaning', 'household_items', 'other')`.
* **amount** (NUMERIC(10, 2)): The monetary value. Checked constraint: `amount > 0` (must be positive).
* **date** (DATE): The date the expense occurred (defaults to current date).
* **notes** (TEXT, nullable): Optional notes, limited to 500 characters.
* **created_at** / **updated_at** (TIMESTAMP WITH TIME ZONE).

### 5. `expense_splits`
Details the exact breakdown of who owes what for a particular expense.
* **id** (UUID, PK): Auto-generated unique identifier.
* **expense_id** (UUID, FK): References `expenses.id` (`ON DELETE CASCADE`).
* **user_id** (UUID, FK): References `profiles.id` (`ON DELETE CASCADE`).
* **amount** (NUMERIC(10, 2)): The amount the roommate owes. Checked constraint: `amount > 0` (must be positive).
* **created_at** (TIMESTAMP WITH TIME ZONE).
* **Unique Constraint**: `(expense_id, user_id)` ensures a roommate cannot have duplicate splits for the same expense.

### 6. `settlements`
Logs manual debt settlements paid outside the platform. Note that this app processes no real money movement.
* **id** (UUID, PK): Auto-generated unique identifier.
* **household_id** (UUID, FK): References `households.id` (`ON DELETE CASCADE`).
* **from_user** (UUID, FK): References `profiles.id` (`ON DELETE CASCADE`) indicating the debtor who paid.
* **to_user** (UUID, FK): References `profiles.id` (`ON DELETE CASCADE`) indicating the creditor who received the payment.
* **amount** (NUMERIC(10, 2)): The settlement amount. Checked constraint: `amount > 0`.
* **method** (TEXT): Label indicating the manual payment channel. Checked constraint: `method IN ('cash', 'bank_transfer', 'revolut', 'iris', 'venmo', 'other')`.
* **status** (TEXT): Status of the settlement. Checked constraint: `status IN ('pending', 'completed', 'cancelled')`. Defaults to `'completed'`.
* **date** (DATE): The date of payment.
* **created_at** / **updated_at** (TIMESTAMP WITH TIME ZONE).
* **Constraint**: `from_user <> to_user` ensures you cannot settle a payment to yourself.

### 7. `recurring_expenses`
Templates representing recurring bills.
* **id** (UUID, PK): Auto-generated unique identifier.
* **household_id** (UUID, FK): References `households.id` (`ON DELETE CASCADE`).
* **title** (TEXT): Description of the recurring charge (e.g., "Netflix").
* **category** (TEXT): Same categories as standard expenses.
* **amount** (NUMERIC(10, 2)): Cost of the recurring expense. Checked constraint: `amount > 0`.
* **frequency** (TEXT): How often the expense repeats. Checked constraint: `frequency IN ('weekly', 'monthly', 'yearly')`.
* **start_date** (DATE): The starting date for recurrence.
* **end_date** (DATE): Optional termination date. Checked constraint: `end_date IS NULL OR end_date >= start_date`.
* **created_at** / **updated_at** (TIMESTAMP WITH TIME ZONE).

### 8. `household_invitations`
Tracks secure, email-bound invitations created by household owners.
* **id** (UUID, PK): Auto-generated unique identifier.
* **household_id** (UUID, FK): References `households.id` (`ON DELETE CASCADE`).
* **created_by** (UUID, non-null FK): References `profiles.id` (`ON DELETE CASCADE`).
* **invited_email** (TEXT): Authoritatively normalized to lowercase and trimmed form, with database format and length constraints.
* **token_hash** (TEXT, Unique): Lowercase 64-character SHA-256 hash. The plaintext token is never stored.
* **status** (TEXT): Constraint `status IN ('pending', 'accepted', 'revoked')`. Defaults to `'pending'`.
* **created_at** / **expires_at** (TIMESTAMP WITH TIME ZONE): A constraint requires `expires_at` to be exactly seven days after `created_at`.
* **accepted_at** / **accepted_by** / **revoked_at** (TIMESTAMP WITH TIME ZONE / UUID): Status/timestamp constraints keep these lifecycle fields consistent.

Only `pending`, `accepted`, and `revoked` are stored. A pending invitation whose `expires_at` is in the past is derived as `expired` by queries and the application. An expired or revoked email can be invited again. Direct API writes are denied; lifecycle changes must use the invitation functions.

---

## Row Level Security (RLS) Policies

Row Level Security is enabled on **all tables**. Security Definer functions are utilized to safely query memberships without triggering circular reference / infinite recursion errors on policy evaluations.

### Security Definer Helper Functions
1. `public.is_household_member(p_household_id, p_user_id)`: Checks if the user is a member of the given household.
2. `public.is_household_owner(p_household_id, p_user_id)`: Checks if the user is the owner of the household.
3. `public.household_has_members(p_household_id)`: Checks whether a household already has any members. This is used by the initial-owner insert policy without relying on RLS-visible rows.
4. `public.is_household_creator(p_household_id, p_user_id)`: Checks whether the user created the household. This is used by onboarding RLS without querying `households` directly from `household_members` policies.

### Atomic Expense Function

`public.create_expense_with_equal_splits(...)` creates an expense and all equal split rows atomically. It accepts integer cents, validates household membership for the caller, payer, and every participant, rejects duplicates, and distributes remainder cents by participant UUID order. The function is `SECURITY INVOKER`, so authenticated-user table privileges and RLS remain active. Execute permission is revoked from `PUBLIC` and `anon` and granted only to `authenticated`.

### Secure Invitation Functions

The following `SECURITY DEFINER` functions use an empty `search_path`, fully qualified relations/functions, explicit `auth.uid()` validation, and server-side authorization:

1. `public.create_household_invitation(p_household_id, p_email)`: Authenticates the caller as owner, uses `auth.users.email` as the authoritative caller email, normalizes and validates the target email, rejects self/existing-member/duplicate-live invitations, locks the household row to serialize duplicate creation, generates a 256-bit URL-safe token from cryptographically random database values, persists only its SHA-256 hash, returns the plaintext token once, and sets trusted seven-day timestamps.
2. `public.get_invitation_preview(p_token_hash)`: Requires authentication, validates the hash, compares the authoritative authenticated email, and returns only a lifecycle status plus the household name for a live matching invitation. It never returns the target email or token hash.
3. `public.revoke_household_invitation(p_invitation_id)`: Locks the invitation row, verifies the caller is the household owner, and changes only a stored `pending` invitation to `revoked`.
4. `public.accept_household_invitation(p_token_hash)`: Locks the invitation row, verifies token/status/expiration/email, locks the authenticated user's profile row to serialize concurrent joins, rejects any existing household membership, inserts a `member` role, and marks the invitation accepted in the same transaction.

Execution is revoked from `PUBLIC` and `anon`; only `authenticated` receives `EXECUTE`. Authenticated clients have column-level `SELECT` access to the safe invitation history fields, subject to owner-only RLS. They have no direct invitation write access and cannot select `token_hash`.

### Policies List

| Table | Operation | Policy Name / Condition |
| :--- | :--- | :--- |
| `profiles` | SELECT | User's own profile OR shares a household with the profile owner |
| `profiles` | UPDATE | User's own profile (`id = auth.uid()`), and the updated row must remain their profile |
| `households` | SELECT | User is a member of the household or created it |
| `households` | UPDATE | User is the owner of the household, and the updated row must remain owner-accessible |
| `households` | INSERT | User is authenticated and `created_by = auth.uid()` |
| `household_members` | SELECT | User is a member of the household |
| `household_members` | INSERT | Household creator self-inserting as the first member with `role = 'owner'`; invited members are inserted only by the secure acceptance function |
| `household_members` | UPDATE | User is the owner of the household, and the updated row must remain owner-accessible |
| `household_members` | DELETE | User is the owner of the household OR deleting their own membership (leaving) |
| `expenses` | SELECT / DELETE | User is a member of the household |
| `expenses` | INSERT | User is a member of the household and `paid_by` is also a member of that household |
| `expenses` | UPDATE | User is a member of the household, and the updated payer must also be a household member |
| `expense_splits` | SELECT / DELETE | User is a member of the household associated with the expense |
| `expense_splits` | INSERT / UPDATE | User is a member of the household associated with the expense, and the split user must also belong to that household |
| `settlements` | SELECT / UPDATE / DELETE | User is a member of the household |
| `settlements` | INSERT | User is a member of the household, both settlement users are household members, and the user is the sender or recipient |
| `settlements` | UPDATE | User is a member of the household, and both settlement users must remain household members |
| `recurring_expenses` | SELECT | User is a member of the household |
| `recurring_expenses` | INSERT / UPDATE / DELETE | User is the owner of the household |
| `household_invitations` | SELECT | User is the owner of the household; grants expose only safe history columns and exclude `token_hash` |

---

## Triggers

1. **User Sign Up Trigger (`on_auth_user_created`)**:
   Automatically runs when a new row is added to Supabase's `auth.users` table. It inserts a corresponding row into `public.profiles` using the metadata (name, avatar URL) submitted during signup.
2. **Updated At Triggers (`trigger_update_*_updated_at`)**:
   Attached to all tables tracking updates. It fires `BEFORE UPDATE` to automatically set the `updated_at` timestamp to `NOW()`.

---

## Database Indexes

To keep queries fast and join tables efficient as the database scales, index fields are placed on the following columns:

* `household_members(household_id)`
* `household_members(user_id)`
* `households(created_by)`
* `expenses(household_id)`
* `expenses(paid_by)`
* `expense_splits(expense_id)`
* `expense_splits(user_id)`
* `settlements(household_id)`
* `settlements(from_user)`
* `settlements(to_user)`
* `recurring_expenses(household_id)`
* Unique constraint index on `household_invitations(token_hash)`
* `household_invitations(household_id, created_at DESC)`
* `household_invitations(household_id, invited_email, status, expires_at)`
