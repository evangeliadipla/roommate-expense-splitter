"use client";

import Link from "next/link";

export default function ExpensesError({ reset }: { reset: () => void }) {
  return (
    <div className="mx-auto max-w-xl rounded-2xl border border-rose-500/25 bg-white p-6 text-center shadow-sm dark:bg-slate-900">
      <h2 className="text-lg font-bold text-slate-900 dark:text-white">
        We couldn&apos;t load expenses
      </h2>
      <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
        Please try again. If the problem continues, return to the dashboard.
      </p>
      <div className="mt-5 flex justify-center gap-3">
        <button
          type="button"
          onClick={reset}
          className="rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-indigo-500"
        >
          Try Again
        </button>
        <Link
          href="/dashboard"
          className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-bold text-slate-600 transition-colors hover:bg-slate-50 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800"
        >
          Dashboard
        </Link>
      </div>
    </div>
  );
}
