"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Check, Info, Calendar, Euro, Save } from "lucide-react";
import PageHeader from "@/components/shared/PageHeader";

const roommatesList = ["John Doe", "Alex Johnson", "Eva Smith"];
const categories = ["Groceries", "Rent", "Utilities", "Internet", "Cleaning", "Household items", "Other"];

export default function NewExpense() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  // Form State
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("Groceries");
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [payer, setPayer] = useState("John Doe");
  const [splitMode, setSplitMode] = useState<"equal" | "custom">("equal");
  const [participants, setParticipants] = useState<string[]>(roommatesList);
  const [customShares, setCustomShares] = useState<Record<string, string>>({
    "John Doe": "",
    "Alex Johnson": "",
    "Eva Smith": "",
  });

  // Calculate equal share
  const numericAmount = parseFloat(amount) || 0;
  const equalShare = participants.length > 0 ? numericAmount / participants.length : 0;

  const handleToggleParticipant = (name: string) => {
    if (participants.includes(name)) {
      setParticipants(participants.filter((p) => p !== name));
    } else {
      setParticipants([...participants, name]);
    }
  };

  const handleCustomShareChange = (name: string, val: string) => {
    setCustomShares({
      ...customShares,
      [name]: val,
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !amount) return;

    setIsLoading(true);
    // Simulate save
    setTimeout(() => {
      setIsLoading(false);
      router.push("/expenses");
    }, 1000);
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

      {/* Page Header */}
      <PageHeader 
        title="Add New Expense" 
        description="Record a shared cost and allocate split details among household members."
      />

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 md:p-8 shadow-sm">
        <form onSubmit={handleSubmit} className="space-y-6">
          
          {/* Main Info Fields */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label htmlFor="title" className="block text-sm font-semibold text-slate-700 dark:text-slate-300">
                Expense Title
              </label>
              <input
                id="title"
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Weekly Groceries"
                className="mt-1.5 block w-full px-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all text-sm"
              />
            </div>

            <div>
              <label htmlFor="amount" className="block text-sm font-semibold text-slate-700 dark:text-slate-300">
                Total Amount (€)
              </label>
              <div className="mt-1.5 relative rounded-xl shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Euro className="h-4 w-4" />
                </div>
                <input
                  id="amount"
                  type="number"
                  step="0.01"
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
                Category
              </label>
              <select
                id="category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="mt-1.5 block w-full px-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all text-sm cursor-pointer"
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="date" className="block text-sm font-semibold text-slate-700 dark:text-slate-300">
                Date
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
                Paid By
              </label>
              <select
                id="payer"
                value={payer}
                onChange={(e) => setPayer(e.target.value)}
                className="mt-1.5 block w-full px-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all text-sm cursor-pointer"
              >
                {roommatesList.map((roommate) => (
                  <option key={roommate} value={roommate}>{roommate}</option>
                ))}
              </select>
            </div>

            <div className="flex flex-col justify-end">
              <div className="p-3 bg-slate-50 dark:bg-slate-950/40 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-500 dark:text-slate-400 flex items-start gap-2">
                <Info className="h-4.5 w-4.5 text-indigo-500 shrink-0 mt-0.5" />
                <span>The payer receives credit for the full expense. Roommates will owe their respective split shares to the payer.</span>
              </div>
            </div>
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
                  onClick={() => setSplitMode("equal")}
                  className={`px-3 py-1 text-xs font-semibold rounded-md transition-all ${
                    splitMode === "equal"
                      ? "bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm"
                      : "text-slate-500 hover:text-slate-800 dark:hover:text-slate-300"
                  }`}
                >
                  Split Equally
                </button>
                <button
                  type="button"
                  onClick={() => setSplitMode("custom")}
                  className={`px-3 py-1 text-xs font-semibold rounded-md transition-all ${
                    splitMode === "custom"
                      ? "bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm"
                      : "text-slate-500 hover:text-slate-800 dark:hover:text-slate-300"
                  }`}
                >
                  Custom Splits
                </button>
              </div>
            </div>

            {/* Split Equal checklist */}
            {splitMode === "equal" ? (
              <div className="space-y-3">
                <p className="text-xs text-slate-400 font-medium">Select roommates to include in this expense split:</p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {roommatesList.map((roommate) => {
                    const isChecked = participants.includes(roommate);
                    return (
                      <div
                        key={roommate}
                        onClick={() => handleToggleParticipant(roommate)}
                        className={`flex items-center justify-between p-3.5 rounded-xl border cursor-pointer select-none transition-all ${
                          isChecked
                            ? "bg-indigo-50/20 dark:bg-indigo-500/5 border-indigo-500/30 text-slate-900 dark:text-white"
                            : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-400"
                        }`}
                      >
                        <span className="text-sm font-semibold">{roommate}</span>
                        <div className={`h-5 w-5 rounded-md border flex items-center justify-center transition-all ${
                          isChecked 
                            ? "bg-indigo-600 border-indigo-600 text-white" 
                            : "border-slate-300 dark:border-slate-700"
                        }`}>
                          {isChecked && <Check className="h-3 w-3 stroke-[3]" />}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {participants.length > 0 && amount && (
                  <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950/40 border border-slate-200 dark:border-slate-800 text-sm font-medium flex justify-between items-center text-slate-600 dark:text-slate-300">
                    <span>Split calculation summary:</span>
                    <span className="font-extrabold text-indigo-600 dark:text-indigo-400">
                      {participants.length} shares of €{equalShare.toFixed(2)} each
                    </span>
                  </div>
                )}
              </div>
            ) : (
              // Custom Splits input
              <div className="space-y-3">
                <p className="text-xs text-slate-400 font-medium">Specify the exact custom share amount for each roommate:</p>
                <div className="space-y-3">
                  {roommatesList.map((roommate) => (
                    <div key={roommate} className="flex items-center justify-between gap-4 p-3 rounded-xl bg-slate-50 dark:bg-slate-950/40 border border-slate-200 dark:border-slate-800">
                      <span className="text-sm font-bold text-slate-700 dark:text-slate-200">{roommate}</span>
                      <div className="relative rounded-lg shadow-sm w-36">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400 text-xs">
                          €
                        </div>
                        <input
                          type="number"
                          step="0.01"
                          placeholder="0.00"
                          value={customShares[roommate]}
                          onChange={(e) => handleCustomShareChange(roommate, e.target.value)}
                          className="block w-full pl-7 pr-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all text-xs text-right"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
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
              disabled={isLoading || !title || !amount || (splitMode === "equal" && participants.length === 0)}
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
