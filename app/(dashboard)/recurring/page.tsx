"use client";

import { useState } from "react";
import { Plus, Repeat, Play, Trash2, Clock, CheckCircle2 } from "lucide-react";
import PageHeader from "@/components/shared/PageHeader";

const initialTemplates = [
  { id: 1, title: "Apartment Rent", amount: 900.00, period: "Monthly (1st)", payer: "Alex Johnson", category: "Rent" },
  { id: 2, title: "Fiber Internet Subscription", amount: 45.00, period: "Monthly (15th)", payer: "John Doe", category: "Internet" },
  { id: 3, title: "Netflix Premium Plan", amount: 17.99, period: "Monthly (10th)", payer: "John Doe", category: "Other" },
  { id: 4, title: "Bi-Weekly House Cleaning", amount: 60.00, period: "Every 2 weeks", payer: "Eva Smith", category: "Cleaning" },
];

export default function Recurring() {
  const [templates] = useState(initialTemplates);
  const [isGenerating, setIsGenerating] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");

  const handleGenerateBills = () => {
    setIsGenerating(true);
    setSuccessMsg("");
    setTimeout(() => {
      setIsGenerating(false);
      setSuccessMsg("Success! Generated 4 expenses from your active templates for the current month.");
    }, 1500);
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <PageHeader 
        title="Recurring Expenses" 
        description="Configure rules for automatically split monthly utilities, subscription, or rent templates."
        action={
          <button
            onClick={() => alert("Add recurring template form is a placeholder in this UI version.")}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-bold shadow-md shadow-indigo-600/10 transition-all hover:scale-[1.02]"
          >
            <Plus className="h-4 w-4" />
            <span>Add Template</span>
          </button>
        }
      />

      {/* Manual Generation Trigger Banner */}
      <div className="p-6 bg-slate-900 border border-slate-800 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm text-slate-300">
        <div className="space-y-1">
          <h4 className="font-bold text-white text-base flex items-center gap-2">
            <Clock className="h-5 w-5 text-indigo-400" />
            <span>Generate Pending Recurring Bills</span>
          </h4>
          <p className="text-xs text-slate-400 max-w-xl font-medium">
            Run the generator to instantly create standard split expenses for this month&apos;s active templates. In the next version, a cron job will run this automatically.
          </p>
        </div>

        <button
          onClick={handleGenerateBills}
          disabled={isGenerating}
          className="px-5 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-800 text-white text-sm font-bold shadow-md shadow-indigo-600/10 flex items-center justify-center gap-2 shrink-0 transition-all active:scale-98 disabled:cursor-not-allowed"
        >
          <Play className="h-4.5 w-4.5" />
          <span>{isGenerating ? "Generating..." : "Generate This Month's Bills"}</span>
        </button>
      </div>

      {successMsg && (
        <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-sm font-bold flex items-center gap-2.5">
          <CheckCircle2 className="h-5 w-5 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Templates List Table */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-100 dark:border-slate-800/80">
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">Active Recurring Templates</h3>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 dark:border-slate-800 text-xs font-semibold text-slate-400 uppercase bg-slate-50/55 dark:bg-slate-950/20">
                <th className="py-4 px-6">Bill Template</th>
                <th className="py-4 px-4">Billing Schedule</th>
                <th className="py-4 px-4">Paid By</th>
                <th className="py-4 px-4">Amount</th>
                <th className="py-4 px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 text-sm font-medium">
              {templates.map((tpl) => (
                <tr key={tpl.id} className="group hover:bg-slate-50/50 dark:hover:bg-slate-900/40 transition-colors">
                  <td className="py-4 px-6">
                    <div>
                      <p className="font-bold text-slate-900 dark:text-slate-100 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                        {tpl.title}
                      </p>
                      <span className="inline-block px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 font-semibold uppercase text-[10px] mt-1">
                        {tpl.category}
                      </span>
                    </div>
                  </td>
                  <td className="py-4 px-4 text-slate-600 dark:text-slate-300">
                    <span className="flex items-center gap-1.5 font-semibold text-slate-600 dark:text-slate-300">
                      <Repeat className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                      {tpl.period}
                    </span>
                  </td>
                  <td className="py-4 px-4 text-slate-500 dark:text-slate-400">
                    {tpl.payer}
                  </td>
                  <td className="py-4 px-4 text-slate-900 dark:text-white font-extrabold text-base">
                    €{tpl.amount.toFixed(2)}
                  </td>
                  <td className="py-4 px-6 text-right">
                    <button
                      onClick={() => alert("Deleting template is not functional in this placeholder UI.")}
                      className="p-2 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-500/10 transition-all"
                      title="Delete Template"
                    >
                      <Trash2 className="h-4.5 w-4.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
