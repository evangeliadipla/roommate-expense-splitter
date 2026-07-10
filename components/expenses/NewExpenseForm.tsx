"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Check, Info, Calendar, Save } from "lucide-react";
import { createExpenseAction } from "@/actions/expenses";
import { parseMoneyToCents } from "@/lib/money";

interface Member {
  user_id: string;
  role: string;
  full_name: string;
  avatar_url: string | null;
}

interface NewExpenseFormProps {
  members: Member[];
  currentUserId: string;
  currency: string;
}

const categories = [
  { value: "groceries", label: "Groceries" },
  { value: "rent", label: "Rent" },
  { value: "utilities", label: "Utilities" },
  { value: "internet", label: "Internet" },
  { value: "cleaning", label: "Cleaning" },
  { value: "household_items", label: "Household Items" },
  { value: "other", label: "Other" },
];

function getLocalDateInputValue() {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

export default function NewExpenseForm({
  members,
  currentUserId,
  currency,
}: NewExpenseFormProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Form State
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("groceries");
  const [date, setDate] = useState(getLocalDateInputValue);
  const [paidBy, setPaidBy] = useState(
    members.some((m) => m.user_id === currentUserId)
      ? currentUserId
      : members[0]?.user_id || ""
  );
  const [participants, setParticipants] = useState<string[]>(
    members.map((m) => m.user_id)
  );
  const [notes, setNotes] = useState("");

  const currencySymbol = currency === "EUR" ? "€" : currency === "USD" ? "$" : currency;

  const amountCents = parseMoneyToCents(amount);
  const baseShareCents =
    amountCents !== null && participants.length > 0
      ? Math.floor(amountCents / participants.length)
      : 0;
  const remainderCents =
    amountCents !== null && participants.length > 0
      ? amountCents % participants.length
      : 0;

  const handleToggleParticipant = (userId: string) => {
    if (participants.includes(userId)) {
      setParticipants(participants.filter((id) => id !== userId));
    } else {
      setParticipants([...participants, userId]);
    }
  };

  const handleSelectAll = () => {
    setParticipants(members.map((m) => m.user_id));
  };

  const handleSelectNone = () => {
    setParticipants([]);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !amount || participants.length === 0) {
      setError("Please fill out all required fields.");
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const result = await createExpenseAction({
        title,
        amount,
        category,
        date,
        paid_by: paidBy,
        participants,
        notes,
      });

      if (result && result.error) {
        setError(result.error);
        setIsLoading(false);
      }
    } catch {
      setError("An unexpected error occurred. Please try again.");
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      {/* Back link */}
      <div>
        <Link
          href="/expenses"
          className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Expenses</span>
        </Link>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 md:p-8 shadow-sm">
        {error && (
          <div className="mb-6 p-4 bg-rose-500/10 border border-rose-500/25 rounded-xl text-sm font-semibold text-rose-500 dark:text-rose-400">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Main Info Fields */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label htmlFor="title" className="block text-sm font-semibold text-slate-700 dark:text-slate-300">
                Expense Title *
              </label>
              <input
                id="title"
                type="text"
                required
                maxLength={100}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Weekly Groceries"
                className="mt-1.5 block w-full px-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all text-sm"
              />
            </div>

            <div>
              <label htmlFor="amount" className="block text-sm font-semibold text-slate-700 dark:text-slate-300">
                Total Amount ({currencySymbol}) *
              </label>
              <div className="mt-1.5 relative rounded-xl shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 text-sm font-bold">
                  {currencySymbol}
                </div>
                <input
                  id="amount"
                  type="number"
                  step="0.01"
                  min="0.01"
                  max="1000000.00"
                  required
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="0.00"
                  className="block w-full pl-10 pr-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all text-sm"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label htmlFor="category" className="block text-sm font-semibold text-slate-700 dark:text-slate-300">
                Category *
              </label>
              <select
                id="category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="mt-1.5 block w-full px-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all text-sm cursor-pointer"
              >
                {categories.map((cat) => (
                  <option key={cat.value} value={cat.value}>
                    {cat.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="date" className="block text-sm font-semibold text-slate-700 dark:text-slate-300">
                Date *
              </label>
              <div className="mt-1.5 relative rounded-xl shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Calendar className="h-4 w-4" />
                </div>
                <input
                  id="date"
                  type="date"
                  required
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="block w-full pl-10 pr-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all text-sm"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label htmlFor="payer" className="block text-sm font-semibold text-slate-700 dark:text-slate-300">
                Paid By *
              </label>
              <select
                id="payer"
                value={paidBy}
                onChange={(e) => setPaidBy(e.target.value)}
                className="mt-1.5 block w-full px-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all text-sm cursor-pointer"
              >
                {members.map((member) => (
                  <option key={member.user_id} value={member.user_id}>
                    {member.full_name}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col justify-end">
              <div className="p-3 bg-slate-50 dark:bg-slate-950/40 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-500 dark:text-slate-400 flex items-start gap-2">
                <Info className="h-4.5 w-4.5 text-indigo-500 shrink-0 mt-0.5" />
                <span>
                  The payer receives credit for the full expense. Roommates will owe their respective split shares to the payer.
                </span>
              </div>
            </div>
          </div>

          {/* Optional Notes */}
          <div>
            <label htmlFor="notes" className="block text-sm font-semibold text-slate-700 dark:text-slate-300">
              Notes (Optional)
            </label>
            <textarea
              id="notes"
              rows={2}
              maxLength={500}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Purchased at Lidl, receipt attached"
              className="mt-1.5 block w-full px-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all text-sm resize-none"
            />
          </div>

          {/* Split Mode Section */}
          <div className="border-t border-slate-200 dark:border-slate-800 pt-6 space-y-4">
            <div className="flex items-center justify-between">
              <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                Split Settings
              </label>

              <div className="flex p-0.5 bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg">
                <button
                  type="button"
                  className="px-3 py-1 text-xs font-semibold rounded-md transition-all bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm"
                >
                  Split Equally
                </button>
                <button
                  type="button"
                  disabled
                  title="Custom splits coming soon"
                  className="px-3 py-1 text-xs font-semibold rounded-md transition-all text-slate-400 dark:text-slate-600 cursor-not-allowed"
                >
                  Custom Splits
                </button>
              </div>
            </div>

            {/* Split Equal checklist */}
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <p className="text-xs text-slate-400 font-medium">
                  Select roommates to include in this expense split:
                </p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={handleSelectAll}
                    className="text-[11px] font-bold text-indigo-500 hover:text-indigo-400 transition-colors"
                  >
                    Select All
                  </button>
                  <span className="text-slate-700 text-xs">•</span>
                  <button
                    type="button"
                    onClick={handleSelectNone}
                    className="text-[11px] font-bold text-slate-400 hover:text-slate-300 transition-colors"
                  >
                    Clear All
                  </button>
                </div>
              </div>
              
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {members.map((member) => {
                  const isChecked = participants.includes(member.user_id);
                  return (
                    <div
                      key={member.user_id}
                      onClick={() => handleToggleParticipant(member.user_id)}
                      className={`flex items-center justify-between p-3.5 rounded-xl border cursor-pointer select-none transition-all ${
                        isChecked
                          ? "bg-indigo-50/20 dark:bg-indigo-500/5 border-indigo-500/30 text-slate-900 dark:text-white"
                          : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-400"
                      }`}
                    >
                      <span className="text-sm font-semibold">{member.full_name}</span>
                      <div
                        className={`h-5 w-5 rounded-md border flex items-center justify-center transition-all ${
                          isChecked
                            ? "bg-indigo-600 border-indigo-600 text-white"
                            : "border-slate-300 dark:border-slate-700"
                        }`}
                      >
                        {isChecked && <Check className="h-3 w-3 stroke-[3]" />}
                      </div>
                    </div>
                  );
                })}
              </div>

              {participants.length > 0 && amountCents !== null && (
                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950/40 border border-slate-200 dark:border-slate-800 text-sm font-medium flex flex-col sm:flex-row sm:justify-between sm:items-center gap-1 text-slate-600 dark:text-slate-300">
                  <span>Split calculation preview:</span>
                  <span className="font-extrabold text-indigo-600 dark:text-indigo-400">
                    {remainderCents === 0
                      ? `${participants.length} shares of ${currencySymbol}${(
                          baseShareCents / 100
                        ).toFixed(2)} each`
                      : `${remainderCents} × ${currencySymbol}${(
                          (baseShareCents + 1) /
                          100
                        ).toFixed(2)} and ${
                          participants.length - remainderCents
                        } × ${currencySymbol}${(baseShareCents / 100).toFixed(2)}`}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Form Actions */}
          <div className="flex justify-end gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
            <Link
              href="/expenses"
              className="px-5 py-3 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-sm font-bold text-slate-500 dark:text-slate-300 transition-all"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={isLoading || !title || !amount || participants.length === 0}
              className="px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-sm shadow-md shadow-indigo-600/10 flex items-center gap-2 transition-all hover:scale-[1.01] active:scale-[0.99] disabled:opacity-55 disabled:cursor-not-allowed"
            >
              <Save className="h-4 w-4" />
              <span>{isLoading ? "Saving..." : "Create Expense"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
