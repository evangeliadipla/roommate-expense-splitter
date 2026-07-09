<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# AGENTS.md

## Project Name

Roommate Expense Splitter

## Main Instruction

This is a full-stack roommate expense tracking app.

The app tracks shared expenses, balances, recurring expenses, and manual settlements.

The app must not process real payments.

## Non-Negotiable Rules

* Do not implement Stripe.
* Do not implement real card payments.
* Do not implement bank transfers.
* Do not implement payouts.
* Do not implement money movement.
* Do not create fake payment-processing code.
* Manual settlements are records only.
* Settlement methods such as Cash, Revolut, IRIS, Venmo, and Bank Transfer are labels only.
* Never expose Supabase service role keys to the client.
* Always keep authentication and authorization server-side.
* Always respect Supabase Row Level Security.
* Do not remove existing functionality unless explicitly requested.
* Do not rewrite the whole app when only a small change is needed.

## Tech Stack

Use:

* Next.js App Router
* TypeScript
* Tailwind CSS
* shadcn/ui
* Supabase Auth
* Supabase Postgres
* Supabase RLS
* React Hook Form
* Zod
* date-fns

## Coding Standards

* Use TypeScript everywhere.
* Prefer server components by default.
* Use client components only when interactivity is required.
* Keep business logic in `lib/`.
* Keep database actions in `actions/`.
* Keep reusable UI in `components/`.
* Use clear naming.
* Avoid unnecessary complexity.
* Keep files focused and readable.
* Validate form inputs with Zod.
* Handle loading and error states.
* Keep the UI mobile responsive.

## Folder Structure

Use this structure as the target:

```txt
app/
  (auth)/
    login/
    signup/
  (dashboard)/
    dashboard/
    expenses/
    balances/
    settlements/
    recurring/
    settings/
  api/
components/
  ui/
  dashboard/
  expenses/
  balances/
  shared/
lib/
  supabase/
  calculations/
  validations/
  utils.ts
actions/
  households.ts
  expenses.ts
  settlements.ts
  recurring.ts
types/
  database.ts
supabase/
  migrations/
```

## Database Tables

Expected Supabase tables:

* profiles
* households
* household_members
* expenses
* expense_splits
* settlements
* recurring_expenses

## Balance Logic

The balance engine must calculate balances from expenses and settlements.

For every expense:

* The payer receives credit for the full amount paid.
* Each participant receives debit for their share.
* The payer also owes their own share if included in the split.

For every completed settlement:

* The payer's debt decreases.
* The receiver's credit decreases.

The app should show:

* Net balance per household member
* Who owes whom
* Suggested settlements

## Testing Expectations

When implementing the balance engine, add tests for:

* Two roommates
* Three roommates
* Four roommates
* One expense
* Multiple expenses
* Settlements after expenses
* Payer included in split
* Payer excluded from split
* Uneven amounts, if custom split is added

## Development Workflow

After every meaningful change:

1. Run lint.
2. Run build.
3. Fix errors.
4. Keep changes small and reviewable.

Use:

```bash
npm run lint
npm run build
```

## Agent Responsibilities

### Antigravity

Use Antigravity for:

* Initial app structure
* UI pages
* Dashboard layout
* Large feature modules
* Form screens
* Component scaffolding

### Codex

Use Codex for:

* Reviewing code
* Fixing bugs
* Improving TypeScript types
* Adding tests
* Refactoring
* Checking balance calculation correctness
* Cleaning unused files
* Verifying build errors

## Important Product Scope

The goal is to build a polished MVP, not a huge unfinished app.

Prioritize:

1. Auth
2. Household creation
3. Expenses
4. Equal splits
5. Balance engine
6. Manual settlements
7. Recurring expenses
8. UI polish
9. README
10. Deploy

Do not add unrelated features.
