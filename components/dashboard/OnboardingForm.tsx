"use client";

import { useState } from "react";
import { ArrowRight, Loader2, AlertCircle } from "lucide-react";
import { createHouseholdAction } from "@/actions/households";
import { createHouseholdSchema } from "@/lib/validations/households";

export default function OnboardingForm() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Create Household Form State
  const [householdName, setHouseholdName] = useState("");
  const [currency, setCurrency] = useState("EUR");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // Validate client-side first
    const validation = createHouseholdSchema.safeParse({
      name: householdName,
      currency,
    });

    if (!validation.success) {
      setError(validation.error.issues[0]?.message ?? "Invalid details.");
      return;
    }

    setIsLoading(true);

    try {
      const result = await createHouseholdAction({
        name: householdName,
        currency,
      });

      if (result && result.error) {
        setError(result.error);
        setIsLoading(false);
      }
    } catch (err) {
      // Check if it's a redirect error from Next.js server actions
      if (err instanceof Error && err.message.includes("NEXT_REDIRECT")) {
        throw err;
      }
      setError("An unexpected error occurred. Please try again.");
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-slate-950/80 border border-slate-800/80 py-8 px-6 shadow-xl rounded-2xl sm:px-10 backdrop-blur-xl text-left">
      <form onSubmit={handleSubmit} className="space-y-6">
        {error && (
          <div className="p-3 bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-xl text-sm flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div>
          <label htmlFor="householdName" className="block text-sm font-semibold text-slate-300">
            Household Name
          </label>
          <input
            id="householdName"
            type="text"
            required
            value={householdName}
            onChange={(e) => setHouseholdName(e.target.value)}
            disabled={isLoading}
            className="mt-1 block w-full px-4 py-3 bg-slate-900/60 border border-slate-800 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all text-sm"
            placeholder="e.g. Greenwood Manor"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="currency" className="block text-sm font-semibold text-slate-300">
              Base Currency
            </label>
            <select
              id="currency"
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
              disabled={isLoading}
              className="mt-1 block w-full px-4 py-3 bg-slate-900/60 border border-slate-800 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all text-sm cursor-pointer"
            >
              <option value="EUR">Euro (€)</option>
              <option value="USD">US Dollar ($)</option>
              <option value="GBP">British Pound (£)</option>
              <option value="CAD">Canadian Dollar (C$)</option>
            </select>
          </div>
          
          <div className="flex flex-col justify-end">
            <p className="text-xs text-slate-500 leading-tight">
              All expenses and split transactions inside this household will default to this currency.
            </p>
          </div>
        </div>

        <div className="pt-2">
          <p className="text-xs text-slate-400 leading-relaxed mb-4">
            A household acts as your private workspace. You&apos;ll be able to add expenses, track roommate balances, and log settlements in this shared group space.
          </p>

          <button
            type="submit"
            disabled={isLoading || !householdName.trim()}
            className="w-full flex justify-center items-center py-3.5 px-4 rounded-xl border border-transparent text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-55 disabled:cursor-not-allowed transition-all shadow-md shadow-indigo-600/10"
          >
            {isLoading ? (
              <>
                <Loader2 className="animate-spin h-5 w-5 mr-2" />
                <span>Creating household...</span>
              </>
            ) : (
              <>
                <span>Create Household & Start</span>
                <ArrowRight className="h-4 w-4 ml-2" />
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
