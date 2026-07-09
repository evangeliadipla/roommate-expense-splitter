"use client";

import { useState } from "react";
import { ArrowRight, CheckCircle2, History, Calendar, Send, Info } from "lucide-react";
import PageHeader from "@/components/shared/PageHeader";

const roommates = ["John Doe", "Alex Johnson", "Eva Smith"];
const methods = ["Revolut", "Cash", "Bank Transfer", "IRIS", "Venmo", "Other"];

// Mock initial settlement log
const initialSettlements = [
  { id: 1, from: "Eva Smith", to: "Alex Johnson", amount: 150.00, method: "Revolut", date: "2026-07-06", note: "June electric bill share" },
  { id: 2, from: "John Doe", to: "Alex Johnson", amount: 50.00, method: "Cash", date: "2026-06-29", note: "Grocery payback" },
  { id: 3, from: "Eva Smith", to: "John Doe", amount: 25.00, method: "Venmo", date: "2026-06-15", note: "Spoons & kitchen supplies" },
];

export default function Settlements() {
  const [history, setHistory] = useState(initialSettlements);
  const [isLoading, setIsLoading] = useState(false);

  // Form State
  const [from, setFrom] = useState("Eva Smith");
  const [to, setTo] = useState("Alex Johnson");
  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState("Revolut");
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [note, setNote] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || parseFloat(amount) <= 0 || from === to) return;

    setIsLoading(true);
    setTimeout(() => {
      const newSettlement = {
        id: Date.now(),
        from,
        to,
        amount: parseFloat(amount),
        method,
        date,
        note: note || "Manual settlement",
      };

      setHistory([newSettlement, ...history]);
      setAmount("");
      setNote("");
      setIsLoading(false);
    }, 800);
  };

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <PageHeader 
        title="Settlements" 
        description="Record peer-to-peer repayments made outside the app to re-balance household debt standings."
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column: Record Settlement Form */}
        <div className="lg:col-span-1">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm sticky top-6">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
              <Send className="h-5 w-5 text-indigo-500" />
              <span>Record a Settlement</span>
            </h3>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5">
                  Who Paid?
                </label>
                <select
                  value={from}
                  onChange={(e) => setFrom(e.target.value)}
                  className="block w-full px-3 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all cursor-pointer text-slate-800 dark:text-white"
                >
                  {roommates.map((name) => (
                    <option key={name} value={name}>{name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5">
                  Who Received?
                </label>
                <select
                  value={to}
                  onChange={(e) => setTo(e.target.value)}
                  className="block w-full px-3 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all cursor-pointer text-slate-800 dark:text-white"
                >
                  {roommates.map((name) => (
                    <option key={name} value={name}>{name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5">
                  Amount (€)
                </label>
                <input
                  type="number"
                  step="0.01"
                  required
                  placeholder="0.00"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="block w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5">
                    Method Label
                  </label>
                  <select
                    value={method}
                    onChange={(e) => setMethod(e.target.value)}
                    className="block w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all cursor-pointer text-slate-800 dark:text-white"
                  >
                    {methods.map((m) => (
                      <option key={m} value={m}>{m}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5">
                    Date
                  </label>
                  <input
                    type="date"
                    required
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="block w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all text-slate-800 dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5">
                  Private Note
                </label>
                <input
                  type="text"
                  placeholder="e.g. Sent via Revolut"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  className="block w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all text-slate-800 dark:text-white"
                />
              </div>

              {from === to && (
                <p className="text-xs text-rose-500 font-semibold">
                  * Payer and recipient must be different roommates.
                </p>
              )}

              <button
                type="submit"
                disabled={isLoading || !amount || from === to}
                className="w-full flex justify-center items-center py-3 px-4 rounded-xl border border-transparent text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-55 disabled:cursor-not-allowed transition-all shadow-md shadow-indigo-600/10"
              >
                {isLoading ? "Recording..." : "Record Settlement"}
              </button>
            </form>
          </div>
        </div>

        {/* Right Column: Settlement History */}
        <div className="lg:col-span-2 space-y-4">
          <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
            <History className="h-4.5 w-4.5" />
            <span>Settlement History Log</span>
          </h3>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm overflow-hidden">
            {history.length > 0 ? (
              <div className="divide-y divide-slate-100 dark:divide-slate-800/60">
                {history.map((settlement) => (
                  <div 
                    key={settlement.id}
                    className="p-5 flex items-start gap-4 hover:bg-slate-50/50 dark:hover:bg-slate-900/40 transition-colors"
                  >
                    <div className="h-10 w-10 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                      <CheckCircle2 className="h-5 w-5" />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
                        <div className="flex items-center gap-2 text-sm font-bold text-slate-800 dark:text-slate-100">
                          <span>{settlement.from}</span>
                          <ArrowRight className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                          <span>{settlement.to}</span>
                        </div>
                        <span className="text-lg font-extrabold text-slate-900 dark:text-white shrink-0">
                          €{settlement.amount.toFixed(2)}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-3 mt-1.5 text-xs text-slate-400 font-medium">
                        <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 text-[10px] font-bold uppercase tracking-wider">
                          {settlement.method}
                        </span>
                        <span>•</span>
                        <span className="flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5 text-slate-400" />
                          {settlement.date}
                        </span>
                        {settlement.note && (
                          <>
                            <span>•</span>
                            <span className="italic text-slate-500 truncate max-w-[200px]">&ldquo;{settlement.note}&rdquo;</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-12 text-center text-slate-400 text-sm">
                No settlements have been recorded yet.
              </div>
            )}
          </div>

          <div className="p-4 bg-indigo-50/20 dark:bg-slate-950/20 border border-slate-200 dark:border-slate-800 rounded-xl flex items-start gap-2.5 text-xs text-slate-500 dark:text-slate-400">
            <Info className="h-4.5 w-4.5 text-indigo-500 shrink-0 mt-0.5" />
            <span>
              Repayment methods listed (like Revolut, Cash, Bank Transfer) are tags indicating how roommates exchanged money in the real world. Recording them here subtracts from the debtor&apos;s balance.
            </span>
          </div>
        </div>

      </div>
    </div>
  );
}
