import Link from "next/link";
import { ArrowRight, HandCoins, AlertCircle } from "lucide-react";

import PageHeader from "@/components/shared/PageHeader";

// Mock calculated balances for roommates
const roommateBalances = [
  {
    name: "Alex Johnson",
    paid: 945.00,
    share: 450.00,
    net: 495.00,
    status: "owed", // positive net
    avatar: "AJ",
  },
  {
    name: "John Doe (You)",
    paid: 185.00,
    share: 300.00,
    net: -115.00,
    status: "owes", // negative net
    avatar: "JD",
  },
  {
    name: "Eva Smith",
    paid: 175.00,
    share: 555.00,
    net: -380.00,
    status: "owes", // negative net
    avatar: "ES",
  },
];

// Simplified Suggested Settlements
const suggestedSettlements = [
  { from: "Eva Smith", to: "Alex Johnson", amount: 380.00 },
  { from: "John Doe (You)", to: "Alex Johnson", amount: 115.00 },
];

export default function Balances() {
  return (
    <div className="space-y-8">
      {/* Page Header */}
      <PageHeader 
        title="Balances" 
        description="View net financial standings of each roommate and suggested debt settlements."
      />

      {/* Net Standings grid */}
      <div className="space-y-4">
        <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider">
          Individual Net Balances
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {roommateBalances.map((roommate, index) => {
            const isOwed = roommate.net > 0;
            const isZero = roommate.net === 0;

            return (
              <div 
                key={index}
                className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between"
              >
                <div className="flex items-center gap-3.5 mb-4">
                  <div className="h-10 w-10 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center font-bold text-sm text-slate-600 dark:text-slate-300">
                    {roommate.avatar}
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900 dark:text-white">{roommate.name}</h4>
                    <p className="text-xs text-slate-400 font-medium">
                      Paid: €{roommate.paid.toFixed(2)} • Share: €{roommate.share.toFixed(2)}
                    </p>
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-100 dark:border-slate-800/80">
                  <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Net Standing</p>
                  <div className="flex items-center justify-between">
                    <span className={`text-2xl font-extrabold ${
                      isOwed ? "text-emerald-500" : isZero ? "text-slate-500" : "text-rose-500"
                    }`}>
                      {isOwed ? "+" : ""}€{roommate.net.toFixed(2)}
                    </span>
                    
                    <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                      isOwed 
                        ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400" 
                        : isZero
                        ? "bg-slate-50 text-slate-600 dark:bg-slate-800 dark:text-slate-400"
                        : "bg-rose-50 text-rose-700 dark:bg-rose-500/10 dark:text-rose-400"
                    }`}>
                      {isOwed ? "Is Owed" : isZero ? "Settled" : "Owes Debt"}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Suggested Settlements Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left 2 columns: Settle suggestions list */}
        <div className="lg:col-span-2 space-y-4">
          <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider">
            Suggested Settlements
          </h3>
          
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-4">
            <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed font-medium">
              We have calculated the minimum number of transactions needed to clear all household balances. 
              Roommates can settle up manually using external apps, then log it here.
            </p>

            <div className="space-y-3 pt-2">
              {suggestedSettlements.map((settlement, index) => (
                <div 
                  key={index}
                  className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 p-4 rounded-xl bg-slate-50 dark:bg-slate-950/40 border border-slate-200 dark:border-slate-800/80 hover:bg-slate-100/50 dark:hover:bg-slate-950 transition-colors"
                >
                  <div className="flex items-center gap-3.5 text-sm font-semibold">
                    <div className="h-8 w-8 rounded-lg bg-rose-500/10 text-rose-500 flex items-center justify-center font-bold text-xs shrink-0">
                      DR
                    </div>
                    <span className="text-slate-800 dark:text-slate-200">{settlement.from}</span>
                    <ArrowRight className="h-4 w-4 text-slate-400 shrink-0" />
                    <div className="h-8 w-8 rounded-lg bg-emerald-500/10 text-emerald-500 flex items-center justify-center font-bold text-xs shrink-0">
                      CR
                    </div>
                    <span className="text-slate-800 dark:text-slate-200">{settlement.to}</span>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-4">
                    <span className="text-lg font-extrabold text-slate-900 dark:text-white">
                      €{settlement.amount.toFixed(2)}
                    </span>
                    
                    <Link
                      href={`/settlements?from=${encodeURIComponent(settlement.from)}&to=${encodeURIComponent(settlement.to)}&amount=${settlement.amount}`}
                      className="px-3.5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-sm shadow-indigo-600/10 flex items-center gap-1.5 transition-all"
                    >
                      <HandCoins className="h-3.5 w-3.5" />
                      <span>Log Settlement</span>
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right column: Info & Disclaimers */}
        <div className="space-y-4">
          <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider">
            Important Information
          </h3>
          
          <div className="p-6 bg-slate-900 border border-slate-800 rounded-2xl shadow-sm space-y-4 text-slate-300">
            <div className="flex gap-3 text-indigo-400">
              <AlertCircle className="h-5 w-5 shrink-0" />
              <h4 className="font-bold text-white text-sm">Manual Tracking Only</h4>
            </div>
            
            <p className="text-xs leading-relaxed">
              SplitShare does NOT process real money transactions, bank transfers, or card charges.
            </p>
            <p className="text-xs leading-relaxed">
              When a roommate pays you back in person (cash, Revolut, Venmo, bank app, etc.), click <strong>Log Settlement</strong> to record the transaction and update roommate balances on the dashboard.
            </p>
            
            <div className="p-3 bg-slate-800/60 rounded-xl border border-slate-800 text-[11px] leading-tight text-slate-500">
              Rule reminder: Real payment integrations like Stripe are strictly excluded from our product roadmap.
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
