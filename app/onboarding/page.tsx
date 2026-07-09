"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2, Home, Key, ArrowRight, Loader2 } from "lucide-react";

export default function Onboarding() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<"create" | "join">("create");
  const [isLoading, setIsLoading] = useState(false);

  // Create Household Form State
  const [householdName, setHouseholdName] = useState("");
  const [currency, setCurrency] = useState("EUR");
  const [roommates, setRoommates] = useState<string[]>(["Alex", "Eva"]);

  // Join Household Form State
  const [inviteCode, setInviteCode] = useState("");

  const handleAddRoommate = () => {
    setRoommates([...roommates, ""]);
  };

  const handleRemoveRoommate = (index: number) => {
    const newRoommates = roommates.filter((_, i) => i !== index);
    setRoommates(newRoommates);
  };

  const handleRoommateChange = (index: number, value: string) => {
    const newRoommates = [...roommates];
    newRoommates[index] = value;
    setRoommates(newRoommates);
  };

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!householdName) return;

    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      router.push("/dashboard");
    }, 1200);
  };

  const handleJoinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteCode) return;

    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      router.push("/dashboard");
    }, 1200);
  };

  return (
    <div className="flex-1 flex flex-col justify-center min-h-screen bg-slate-900 text-slate-100 px-4 py-12 sm:px-6 lg:px-8 relative font-sans">
      {/* Background gradients */}
      <div className="absolute inset-0 bg-radial-center from-indigo-900/10 via-slate-950 to-slate-950 pointer-events-none z-0" />

      <div className="sm:mx-auto sm:w-full sm:max-w-lg relative z-10 text-center">
        <h2 className="text-3xl font-extrabold tracking-tight text-white mb-2">
          Setup Your Household Space
        </h2>
        <p className="text-slate-400 text-sm mb-8">
          Create a new sharing group or join your roommates&apos; existing one.
        </p>

        {/* Tab Switcher */}
        <div className="flex p-1 bg-slate-950 border border-slate-800 rounded-xl mb-6 max-w-sm mx-auto">
          <button
            onClick={() => setActiveTab("create")}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 text-sm font-semibold rounded-lg transition-all ${
              activeTab === "create"
                ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/10"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <Home className="h-4 w-4" />
            <span>Create New</span>
          </button>
          <button
            onClick={() => setActiveTab("join")}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 text-sm font-semibold rounded-lg transition-all ${
              activeTab === "join"
                ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/10"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <Key className="h-4 w-4" />
            <span>Join Existing</span>
          </button>
        </div>

        {/* Form Container */}
        <div className="bg-slate-950/80 border border-slate-800/80 py-8 px-6 shadow-xl rounded-2xl sm:px-10 backdrop-blur-xl text-left">
          {activeTab === "create" ? (
            <form onSubmit={handleCreateSubmit} className="space-y-6">
              <div>
                <label className="block text-sm font-semibold text-slate-300">
                  Household Name
                </label>
                <input
                  type="text"
                  required
                  value={householdName}
                  onChange={(e) => setHouseholdName(e.target.value)}
                  className="mt-1 block w-full px-4 py-3 bg-slate-900/60 border border-slate-800 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all text-sm"
                  placeholder="e.g. Greenwood Manor"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-300">
                    Base Currency
                  </label>
                  <select
                    value={currency}
                    onChange={(e) => setCurrency(e.target.value)}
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

              {/* Roommate Management List */}
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <label className="block text-sm font-semibold text-slate-300">
                    Add Roommate Names
                  </label>
                  <button
                    type="button"
                    onClick={handleAddRoommate}
                    className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 flex items-center gap-1 px-2 py-1 rounded hover:bg-indigo-500/5 transition-all"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Add Roommate</span>
                  </button>
                </div>

                <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                  {roommates.map((roommate, index) => (
                    <div key={index} className="flex gap-2 items-center">
                      <div className="relative flex-1 rounded-xl shadow-sm">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500 text-xs font-semibold">
                          #{index + 1}
                        </div>
                        <input
                          type="text"
                          required
                          value={roommate}
                          onChange={(e) => handleRoommateChange(index, e.target.value)}
                          className="block w-full pl-8 pr-4 py-2.5 bg-slate-900/60 border border-slate-800 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all text-sm"
                          placeholder="e.g. Alex"
                        />
                      </div>
                      
                      {roommates.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveRoommate(index)}
                          className="p-2 rounded-xl text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 border border-transparent hover:border-rose-500/20 transition-all"
                          title="Remove roommate"
                        >
                          <Trash2 className="h-4.5 w-4.5" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <button
                  type="submit"
                  disabled={isLoading || !householdName}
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
          ) : (
            <form onSubmit={handleJoinSubmit} className="space-y-6">
              <div>
                <label className="block text-sm font-semibold text-slate-300">
                  Invite Code
                </label>
                <input
                  type="text"
                  required
                  value={inviteCode}
                  onChange={(e) => setInviteCode(e.target.value)}
                  className="mt-1 block w-full px-4 py-3 bg-slate-900/60 border border-slate-800 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all text-sm font-mono tracking-widest text-center"
                  placeholder="e.g. HB78D2"
                />
              </div>

              <p className="text-xs text-slate-400 leading-relaxed text-center">
                Enter the unique code shared by one of your roommates to link with their active household dashboard.
              </p>

              <div>
                <button
                  type="submit"
                  disabled={isLoading || !inviteCode}
                  className="w-full flex justify-center items-center py-3.5 px-4 rounded-xl border border-transparent text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-55 disabled:cursor-not-allowed transition-all shadow-md shadow-indigo-600/10"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="animate-spin h-5 w-5 mr-2" />
                      <span>Joining household...</span>
                    </>
                  ) : (
                    <>
                      <span>Join Household</span>
                      <ArrowRight className="h-4 w-4 ml-2" />
                    </>
                  )}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
