import Link from "next/link";
import { 
  Plus, 
  ArrowUpRight, 
  ArrowDownLeft, 
  Receipt, 
  HandCoins, 
  ArrowRight
} from "lucide-react";
import PageHeader from "@/components/shared/PageHeader";
import StatCard from "@/components/shared/StatCard";

import { redirect } from "next/navigation";
import { getCurrentUserHousehold } from "@/lib/queries/households";

// Mock recent expenses
const recentExpenses = [
  { id: 1, title: "Internet bill - June", category: "Internet", amount: 45.00, payer: "Alex Johnson", date: "Jul 05, 2026", split: "Split equally" },
  { id: 2, title: "Supermarket Groceries", category: "Groceries", amount: 120.00, payer: "John Doe", date: "Jul 04, 2026", split: "Split equally" },
  { id: 3, title: "Electricity Bill Q2", category: "Utilities", amount: 240.00, payer: "Eva Smith", date: "Jul 01, 2026", split: "Split equally" },
  { id: 4, title: "Apartment Rent", category: "Rent", amount: 900.00, payer: "Alex Johnson", date: "Jun 30, 2026", split: "Split equally" },
];

// Mock roommate debt standing
const debts = [
  { name: "Alex Johnson", amount: 190.00, isOwed: true, avatar: "AJ" },
  { name: "Eva Smith", amount: 115.00, isOwed: false, avatar: "ES" },
];

export default async function Dashboard() {
  const household = await getCurrentUserHousehold();

  if (!household) {
    redirect("/onboarding");
  }

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <PageHeader 
        title={`Dashboard — ${household.name}`} 
        description={`Overview of expenses and roommate balances for ${household.name}.`}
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

      {/* Metrics Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard 
          title="Total Group Spending" 
          value="€1,305.00" 
          description="Total expenses this month"
          icon={Receipt} 
          iconColor="indigo"
          trend={{ value: "+12.5%", label: "vs last month", isPositive: true }}
        />
        
        <StatCard 
          title="You Are Owed" 
          value="€190.00" 
          description="Roommates owe you"
          icon={ArrowUpRight} 
          iconColor="emerald"
        />

        <StatCard 
          title="You Owe" 
          value="€115.00" 
          description="You owe roommates"
          icon={ArrowDownLeft} 
          iconColor="rose"
        />
      </div>

      {/* Main Grid Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left 2 Columns: Recent Expenses */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                Recent Household Expenses
              </h3>
              <Link 
                href="/expenses" 
                className="text-xs font-semibold text-indigo-600 hover:text-indigo-500 dark:text-indigo-400 flex items-center gap-1"
              >
                <span>View All</span>
                <ArrowRight className="h-3 w-3" />
              </Link>
            </div>

            {/* Expenses Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 dark:border-slate-800 text-xs font-semibold text-slate-400 uppercase">
                    <th className="py-3 pr-4">Expense Details</th>
                    <th className="py-3 px-4 hidden sm:table-cell">Paid By</th>
                    <th className="py-3 px-4">Total Amount</th>
                    <th className="py-3 pl-4 text-right">Your Share</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 text-sm font-medium">
                  {recentExpenses.map((expense) => {
                    // John Doe (You) split calculations simulation
                    const yourShare = expense.amount / 3;
                    const isYourExpense = expense.payer === "John Doe";
                    
                    return (
                      <tr key={expense.id} className="group hover:bg-slate-50/50 dark:hover:bg-slate-900/40 transition-colors">
                        <td className="py-4 pr-4">
                          <div>
                            <p className="font-bold text-slate-800 dark:text-slate-100 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                              {expense.title}
                            </p>
                            <div className="flex items-center gap-2 mt-1 text-xs text-slate-400 font-medium">
                              <span className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 font-semibold uppercase text-[10px]">
                                {expense.category}
                              </span>
                              <span>•</span>
                              <span>{expense.date}</span>
                            </div>
                          </div>
                        </td>
                        <td className="py-4 px-4 hidden sm:table-cell text-slate-500 dark:text-slate-400">
                          {expense.payer}
                        </td>
                        <td className="py-4 px-4 text-slate-700 dark:text-slate-300 font-bold">
                          €{expense.amount.toFixed(2)}
                        </td>
                        <td className="py-4 pl-4 text-right">
                          <span className={isYourExpense ? "text-emerald-500 font-bold" : "text-rose-500 font-bold"}>
                            {isYourExpense ? "+" : "-"}€{yourShare.toFixed(2)}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right Column: Suggested Settlements & Quick Actions */}
        <div className="space-y-6">
          {/* Settle Up card */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">
              Debt Standing
            </h3>
            
            <div className="space-y-4">
              {debts.map((debt, index) => (
                <div 
                  key={index} 
                  className="flex items-center justify-between p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-800"
                >
                  <div className="flex items-center gap-3">
                    <div className="h-9 w-9 rounded-full bg-slate-200 dark:bg-slate-800 flex items-center justify-center font-bold text-xs text-slate-600 dark:text-slate-300">
                      {debt.avatar}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-900 dark:text-white">{debt.name}</p>
                      <p className="text-xs text-slate-400 font-medium">
                        {debt.isOwed ? "Owes you money" : "You owe them"}
                      </p>
                    </div>
                  </div>
                  <span className={`text-sm font-extrabold ${debt.isOwed ? "text-emerald-500" : "text-rose-500"}`}>
                    {debt.isOwed ? "+" : "-"}€{debt.amount.toFixed(2)}
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800">
              <Link 
                href="/balances"
                className="w-full py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center justify-center gap-2 text-xs font-bold text-slate-600 dark:text-slate-300 transition-all"
              >
                <span>View Balance Details</span>
              </Link>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
            <h3 className="text-md font-bold text-slate-900 dark:text-white mb-4">
              Quick Actions
            </h3>
            <div className="space-y-3">
              <Link 
                href="/settlements"
                className="w-full p-3 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center gap-3 text-sm font-bold text-slate-700 dark:text-slate-300 transition-all"
              >
                <div className="h-8 w-8 rounded-lg bg-emerald-50 dark:bg-emerald-500/10 flex items-center justify-center text-emerald-600 dark:text-emerald-400 shrink-0">
                  <HandCoins className="h-4.5 w-4.5" />
                </div>
                <div className="text-left">
                  <p className="leading-tight">Record Settlement</p>
                  <p className="text-[10px] text-slate-400 font-medium leading-none mt-0.5">Log cash/online transfers</p>
                </div>
              </Link>

              <Link 
                href="/recurring"
                className="w-full p-3 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center gap-3 text-sm font-bold text-slate-700 dark:text-slate-300 transition-all"
              >
                <div className="h-8 w-8 rounded-lg bg-indigo-50 dark:bg-indigo-500/10 flex items-center justify-center text-indigo-600 dark:text-indigo-400 shrink-0">
                  <Receipt className="h-4.5 w-4.5" />
                </div>
                <div className="text-left">
                  <p className="leading-tight">Recurring Expenses</p>
                  <p className="text-[10px] text-slate-400 font-medium leading-none mt-0.5">Rent & subscription templates</p>
                </div>
              </Link>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
