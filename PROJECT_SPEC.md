# Roommate Expense Splitter — Project Specification

## Project Overview

Roommate Expense Splitter is a full-stack web application for managing shared household expenses between roommates.

The app helps users track rent, utilities, groceries, recurring expenses, random shared costs, and manual settlements. It does not process real payments. It only records who paid, who owes money, and whether a debt has been settled outside the platform.

## Core Rule

This project must not implement real money movement.

No Stripe payments, no card charges, no payouts, no bank transfers, no financial processing.

Settlements are manual records only.

Examples of manual settlement methods:

* Cash
* Bank transfer
* Revolut
* IRIS
* Venmo
* Other

These methods are only labels. The app does not execute any payment.

## Tech Stack

* Next.js App Router
* TypeScript
* Supabase Auth
* Supabase Postgres
* Supabase Row Level Security
* Tailwind CSS
* shadcn/ui
* React Hook Form
* Zod
* date-fns
* Recharts, optional for dashboard charts

## Main Features

### Authentication

Users can:

* Sign up
* Log in
* Log out
* Access protected pages only when authenticated

### Households

Users can:

* Create a household
* View current household
* Add or manage household members
* See household currency

MVP can support manually added members first. Invite links can be added later.

### Expenses

Users can:

* Create an expense
* Choose title
* Choose category
* Choose amount
* Choose date
* Choose payer
* Choose participants
* Split equally
* View expense history
* Edit or delete expenses later

Initial categories:

* Rent
* Utilities
* Groceries
* Internet
* Cleaning
* Household items
* Other

### Expense Splits

Each expense creates split records showing how much each participant owes.

Example:

George pays 90€ for groceries split between George, Maria, and Eva.

The system stores:

* George owes 30€
* Maria owes 30€
* Eva owes 30€

The balance engine then understands that George paid 90€, but his fair share is only 30€, so Maria and Eva each owe him 30€.

### Balance Tracking

The app calculates:

* Total paid by each user
* Total share owed by each user
* Net balance per user
* Who owes whom
* Suggested settlements

The balance engine is the most important part of the project.

### Manual Settlements

Users can record that a payment happened outside the app.

Example:

Maria paid Eva 25€ via Revolut.

The app stores this as a settlement record and updates the balance.

No actual payment happens inside the app.

### Recurring Expenses

Users can create recurring expense rules.

Examples:

* Rent every month on the 1st
* Internet every month on the 15th
* Electricity every two months
* Cleaning service every week

MVP can start with manual generation:

* Button: Generate this month's recurring expenses

Automatic generation can be added later using a cron route.

## Main Pages

* `/` — Landing page
* `/login` — Login page
* `/signup` — Signup page
* `/onboarding` — Create or join household
* `/dashboard` — Main overview
* `/expenses` — Expense list
* `/expenses/new` — Create expense
* `/balances` — Balance overview
* `/settlements` — Manual settlement history
* `/recurring` — Recurring expenses
* `/settings` — Household settings

## MVP Scope

The first working version must include:

* Supabase authentication
* Protected dashboard
* Household creation
* Household members
* Create expense
* Equal split
* Expense list
* Balance calculation
* Manual settlement
* Updated balances after settlement

## Not in MVP

Do not implement these in the first version:

* Stripe
* Real payments
* Bank integrations
* Automatic card charges
* Advanced permissions
* Multi-currency conversion
* Mobile app
* Notifications
* PDF exports

## Design Direction

The UI should feel clean, modern, friendly, and trustworthy.

Suggested style:

* Minimal dashboard
* Soft cards
* Clear amounts
* Green/red balance indicators
* Mobile responsive
* Simple empty states
* Clear call-to-action buttons

The app should look like a real SaaS dashboard, not a school exercise.

## Success Criteria

The project is successful when a user can:

1. Sign up
2. Create a household
3. Add roommates
4. Create a shared expense
5. See who owes whom
6. Record that a debt was paid manually
7. See balances update correctly
8. Use the app comfortably on desktop and mobile
