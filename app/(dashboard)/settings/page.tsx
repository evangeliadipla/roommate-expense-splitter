"use client";

import { useState } from "react";
import { Copy, Check, UserPlus, Home, Trash2, Save, Users, Key } from "lucide-react";
import PageHeader from "@/components/shared/PageHeader";

export default function Settings() {
  const [copied, setCopied] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Household settings state
  const [householdName, setHouseholdName] = useState("Greenwood Manor");
  const [currency, setCurrency] = useState("EUR");
  const [inviteCode] = useState("HB78D2");

  // Roommates list state
  const [roommates, setRoommates] = useState([
    { id: 1, name: "John Doe", role: "Admin / You" },
    { id: 2, name: "Alex Johnson", role: "Member" },
    { id: 3, name: "Eva Smith", role: "Member" },
  ]);
  const [newRoommateName, setNewRoommateName] = useState("");

  const handleCopyCode = () => {
    navigator.clipboard.writeText(inviteCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleAddRoommate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRoommateName.trim()) return;

    const newMember = {
      id: Date.now(),
      name: newRoommateName.trim(),
      role: "Member",
    };
    setRoommates([...roommates, newMember]);
    setNewRoommateName("");
  };

  const handleRemoveRoommate = (id: number) => {
    if (confirm("Are you sure you want to remove this roommate? This will modify active splits.")) {
      setRoommates(roommates.filter((r) => r.id !== id));
    }
  };

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setSaveSuccess(false);

    setTimeout(() => {
      setIsSaving(false);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    }, 1000);
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      {/* Page Header */}
      <PageHeader 
        title="Settings" 
        description="Configure your household rules, base currency, and roommate profiles."
      />

      {saveSuccess && (
        <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-sm font-bold">
          Household settings saved successfully!
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        
        {/* Left Column: Form Settings (2/3 width) */}
        <div className="md:col-span-2 space-y-6">
          
          {/* General Household Settings */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-6 flex items-center gap-2">
              <Home className="h-5 w-5 text-indigo-400" />
              <span>General Household Profile</span>
            </h3>

            <form onSubmit={handleSaveSettings} className="space-y-6">
              <div>
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300">
                  Household Name
                </label>
                <input
                  type="text"
                  required
                  value={householdName}
                  onChange={(e) => setHouseholdName(e.target.value)}
                  className="mt-1.5 block w-full px-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all text-slate-800 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300">
                  Base Currency
                </label>
                <select
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value)}
                  className="mt-1.5 block w-full px-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all cursor-pointer text-slate-800 dark:text-white"
                >
                  <option value="EUR">Euro (€)</option>
                  <option value="USD">US Dollar ($)</option>
                  <option value="GBP">British Pound (£)</option>
                  <option value="CAD">Canadian Dollar (C$)</option>
                </select>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-5 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-sm shadow-md shadow-indigo-600/10 flex items-center gap-2 transition-all hover:scale-[1.01]"
                >
                  <Save className="h-4 w-4" />
                  <span>{isSaving ? "Saving..." : "Save Profile"}</span>
                </button>
              </div>
            </form>
          </div>

          {/* Roommates Management Panel */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-6 flex items-center gap-2">
              <Users className="h-5 w-5 text-indigo-400" />
              <span>Roommates Group List</span>
            </h3>

            {/* Add Roommate Form */}
            <form onSubmit={handleAddRoommate} className="flex gap-2 mb-6">
              <input
                type="text"
                required
                placeholder="Enter roommate's name..."
                value={newRoommateName}
                onChange={(e) => setNewRoommateName(e.target.value)}
                className="flex-1 px-4 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all text-slate-800 dark:text-white"
              />
              <button
                type="submit"
                className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-sm shadow-md shadow-indigo-600/10 flex items-center gap-1.5 transition-all"
              >
                <UserPlus className="h-4.5 w-4.5" />
                <span className="hidden sm:inline">Add</span>
              </button>
            </form>

            {/* List */}
            <div className="divide-y divide-slate-100 dark:divide-slate-800/60 border border-slate-100 dark:border-slate-800 rounded-xl overflow-hidden">
              {roommates.map((member) => (
                <div key={member.id} className="p-4 flex items-center justify-between hover:bg-slate-50/50 dark:hover:bg-slate-950/20 transition-colors">
                  <div>
                    <p className="text-sm font-bold text-slate-800 dark:text-slate-100">{member.name}</p>
                    <p className="text-[10px] text-slate-400 uppercase font-semibold tracking-wider mt-0.5">{member.role}</p>
                  </div>
                  
                  {member.role !== "Admin / You" && (
                    <button
                      onClick={() => handleRemoveRoommate(member.id)}
                      className="p-2 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-500/10 transition-all"
                      title="Remove roommate"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* Right Column: Invite Panel (1/3 width) */}
        <div className="space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-sm text-slate-300 space-y-4">
            <div className="flex gap-2.5 text-indigo-400 items-center">
              <Key className="h-5 w-5" />
              <h4 className="font-bold text-white text-sm">Roommate Invite Code</h4>
            </div>

            <p className="text-xs leading-relaxed">
              Share this code with your roommates to have them join your household group.
            </p>

            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between gap-4 font-mono font-bold text-lg text-white">
              <span>{inviteCode}</span>
              
              <button
                onClick={handleCopyCode}
                className="p-2 rounded-lg hover:bg-slate-900 text-slate-400 hover:text-white border border-transparent hover:border-slate-800 transition-all"
                title="Copy code"
              >
                {copied ? <Check className="h-4.5 w-4.5 text-emerald-400" /> : <Copy className="h-4.5 w-4.5" />}
              </button>
            </div>

            {copied && (
              <p className="text-[11px] text-emerald-400 font-bold text-center">
                Invite code copied to clipboard!
              </p>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
