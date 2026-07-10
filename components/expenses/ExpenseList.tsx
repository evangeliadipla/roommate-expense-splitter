"use client";

import { useState } from "react";
import Link from "next/link";
import { Plus, Search, Filter, Calendar, Receipt } from "lucide-react";
import PageHeader from "@/components/shared/PageHeader";
import EmptyState from "@/components/shared/EmptyState";

interface Participant {
  user_id: string;
  amount: number;
  full_name: string;
}

interface Expense {
  id: string;
  title: string;
  category: string;
  amount: number;
  date: string;
  paid_by: string;
  payerName: string;
  participants: Participant[];
}

interface ExpenseListProps {
  initialExpenses: Expense[];
  currency: string;
}

const categories = [
  { value: "All", label: "All" },
  { value: "rent", label: "Rent" },
  { value: "utilities", label: "Utilities" },
  { value: "groceries", label: "Groceries" },
  { value: "internet", label: "Internet" },
  { value: "cleaning", label: "Cleaning" },
  { value: "household_items", label: "Household Items" },
  { value: "other", label: "Other" },
];

const categoryLabels: Record<string, string> = {
  rent: "Rent",
  utilities: "Utilities",
  groceries: "Groceries",
  internet: "Internet",
  cleaning: "Cleaning",
  household_items: "Household Items",
  other: "Other",
};

export default function ExpenseList({
  initialExpenses,
  currency,
}: ExpenseListProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");

  const currencySymbol = currency === "EUR" ? "€" : currency === "USD" ? "$" : currency;

  const filteredExpenses = initialExpenses.filter((expense) => {
    const matchesSearch =
      expense.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      expense.payerName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory =
      selectedCategory === "All" || expense.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <PageHeader
        title="Expenses"
        description="Detailed log of all shared roommate bills, costs, and purchases."
        action={
          <Link
            href="/expenses/new"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-bold shadow-md shadow-indigo-600/10 transition-all hover:scale-[1.02]"
          >
            <Plus className="h-4 w-4" />
            <span>Add Expense</span>
          </Link>
        }
      />

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-center p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm">
        {/* Search */}
        <div className="relative w-full sm:max-w-xs rounded-xl shadow-sm">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
            <Search className="h-4 w-4" />
          </div>
          <input
            type="text"
            placeholder="Search by title or payer..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="block w-full pl-9 pr-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-800 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all text-xs"
          />
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto scrollbar-none py-1">
          <Filter className="h-3.5 w-3.5 text-slate-400 shrink-0 mr-1 hidden md:block" />
          {categories.map((category) => (
            <button
              key={category.value}
              onClick={() => setSelectedCategory(category.value)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all shrink-0 ${
                selectedCategory === category.value
                  ? "bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-950 shadow-sm"
                  : "bg-slate-100 dark:bg-slate-800/40 text-slate-600 dark:text-slate-400 hover:bg-slate-200/60 dark:hover:bg-slate-800"
              }`}
            >
              {category.label}
            </button>
          ))}
        </div>
      </div>

      {/* Expenses Table Card */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm overflow-hidden">
        {filteredExpenses.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-800 text-xs font-semibold text-slate-400 uppercase bg-slate-50/55 dark:bg-slate-950/20">
                  <th className="py-4 px-6">Expense Details</th>
                  <th className="py-4 px-4">Paid By</th>
                  <th className="py-4 px-4 hidden md:table-cell">Split Participants</th>
                  <th className="py-4 px-6 text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 text-sm font-medium">
                {filteredExpenses.map((expense) => (
                  <tr
                    key={expense.id}
                    className="group hover:bg-slate-50/50 dark:hover:bg-slate-900/40 transition-colors"
                  >
                    {/* Title, Category & Date */}
                    <td className="py-4 px-6">
                      <div>
                        <p className="font-bold text-slate-800 dark:text-slate-100 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                          {expense.title}
                        </p>
                        <div className="flex items-center gap-2 mt-1 text-xs text-slate-400 font-medium">
                          <span className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 font-semibold uppercase text-[10px]">
                            {categoryLabels[expense.category] || expense.category}
                          </span>
                          <span>•</span>
                          <span className="flex items-center gap-1">
                            <Calendar className="h-3 w-3 shrink-0" />
                            {expense.date}
                          </span>
                        </div>
                      </div>
                    </td>
                    {/* Payer */}
                    <td className="py-4 px-4 text-slate-600 dark:text-slate-300">
                      {expense.payerName}
                    </td>
                    {/* Participants */}
                    <td className="py-4 px-4 hidden md:table-cell">
                      <div className="flex flex-wrap gap-1 max-w-[240px]">
                        {expense.participants.map((participant) => (
                          <span
                            key={participant.user_id}
                            className="px-2 py-0.5 rounded-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700/60 text-[11px] text-slate-500 dark:text-slate-400 font-medium"
                            title={`${participant.full_name}: ${currencySymbol}${participant.amount.toFixed(2)}`}
                          >
                            {participant.full_name.split(" ")[0]}
                          </span>
                        ))}
                      </div>
                    </td>
                    {/* Amount */}
                    <td className="py-4 px-6 text-right text-slate-900 dark:text-white font-extrabold text-base">
                      {currencySymbol}
                      {expense.amount.toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-12 text-center text-slate-400 text-sm">
            {initialExpenses.length === 0 ? (
              <EmptyState
                icon={Receipt}
                title="No expenses logged"
                description="Keep track of house spending by adding your first expense."
                action={
                  <Link
                    href="/expenses/new"
                    className="mt-4 inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-bold shadow-md shadow-indigo-600/10 transition-all hover:scale-[1.02]"
                  >
                    <Plus className="h-4 w-4" />
                    <span>Add Expense</span>
                  </Link>
                }
              />
            ) : (
              "No expenses found matching the filters."
            )}
          </div>
        )}
      </div>
    </div>
  );
}
