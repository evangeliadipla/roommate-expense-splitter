"use client";

import { useState } from "react";
import Link from "next/link";
import { Plus, Search, Filter, Calendar, Edit3, Trash2 } from "lucide-react";

import PageHeader from "@/components/shared/PageHeader";

// Mock database expenses
const initialExpenses = [
  { id: 1, title: "Internet bill - June", category: "Internet", amount: 45.00, payer: "Alex Johnson", date: "2026-07-05", participants: ["Alex Johnson", "John Doe", "Eva Smith"] },
  { id: 2, title: "Supermarket Groceries", category: "Groceries", amount: 120.00, payer: "John Doe", date: "2026-07-04", participants: ["Alex Johnson", "John Doe", "Eva Smith"] },
  { id: 3, title: "Electricity Bill Q2", category: "Utilities", amount: 240.00, payer: "Eva Smith", date: "2026-07-01", participants: ["Alex Johnson", "John Doe", "Eva Smith"] },
  { id: 4, title: "Apartment Rent", category: "Rent", amount: 900.00, payer: "Alex Johnson", date: "2026-06-30", participants: ["Alex Johnson", "John Doe", "Eva Smith"] },
  { id: 5, title: "Dishwasher Pods & Sponge", category: "Household items", amount: 15.60, payer: "John Doe", date: "2026-06-25", participants: ["Alex Johnson", "John Doe"] },
  { id: 6, title: "Living Room Lamp", category: "Other", amount: 65.00, payer: "Eva Smith", date: "2026-06-18", participants: ["Alex Johnson", "John Doe", "Eva Smith"] },
];

export default function Expenses() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");

  const categories = ["All", "Rent", "Utilities", "Groceries", "Internet", "Household items", "Other"];

  const filteredExpenses = initialExpenses.filter((expense) => {
    const matchesSearch = expense.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          expense.payer.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === "All" || expense.category === selectedCategory;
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
              key={category}
              onClick={() => setSelectedCategory(category)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all shrink-0 ${
                selectedCategory === category
                  ? "bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-950 shadow-sm"
                  : "bg-slate-100 dark:bg-slate-800/40 text-slate-600 dark:text-slate-400 hover:bg-slate-200/60 dark:hover:bg-slate-800"
              }`}
            >
              {category}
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
                  <th className="py-4 px-4">Total</th>
                  <th className="py-4 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 text-sm font-medium">
                {filteredExpenses.map((expense) => (
                  <tr key={expense.id} className="group hover:bg-slate-50/50 dark:hover:bg-slate-900/40 transition-colors">
                    {/* Title, Category & Date */}
                    <td className="py-4 px-6">
                      <div>
                        <p className="font-bold text-slate-800 dark:text-slate-100 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                          {expense.title}
                        </p>
                        <div className="flex items-center gap-2 mt-1 text-xs text-slate-400 font-medium">
                          <span className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 font-semibold uppercase text-[10px]">
                            {expense.category}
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
                      {expense.payer}
                    </td>
                    {/* Participants */}
                    <td className="py-4 px-4 hidden md:table-cell">
                      <div className="flex flex-wrap gap-1 max-w-[240px]">
                        {expense.participants.map((person) => (
                          <span 
                            key={person} 
                            className="px-2 py-0.5 rounded-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700/60 text-[11px] text-slate-500 dark:text-slate-400 font-medium"
                          >
                            {person.split(" ")[0]}
                          </span>
                        ))}
                      </div>
                    </td>
                    {/* Amount */}
                    <td className="py-4 px-4 text-slate-900 dark:text-white font-extrabold text-base">
                      €{expense.amount.toFixed(2)}
                    </td>
                    {/* Actions */}
                    <td className="py-4 px-6 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button 
                          className="p-2 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all"
                          title="Edit expense"
                        >
                          <Edit3 className="h-4.5 w-4.5" />
                        </button>
                        <button 
                          className="p-2 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-500/10 transition-all"
                          title="Delete expense"
                        >
                          <Trash2 className="h-4.5 w-4.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-12 text-center text-slate-400 text-sm">
            No expenses found matching the filters.
          </div>
        )}
      </div>
    </div>
  );
}
