"use client";

import { useState, useEffect } from "react";
import { Menu, X } from "lucide-react";
import Sidebar from "./Sidebar";
import { createClient } from "@/lib/supabase/client";

interface AppShellProps {
  children: React.ReactNode;
}

export default function AppShell({ children }: AppShellProps) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [initials, setInitials] = useState<string>("U");

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (user) {
        const name = user.user_metadata?.full_name || user.email?.split("@")[0] || "User";
        const nameParts = name.split(" ");
        const init = nameParts
          .map((p: string) => p[0])
          .join("")
          .substring(0, 2)
          .toUpperCase() || "U";
        setInitials(init);
      }
    });
  }, []);

  const toggleSidebar = () => setIsSidebarOpen(!isSidebarOpen);
  const closeSidebar = () => setIsSidebarOpen(false);

  return (
    <div className="flex min-h-screen bg-slate-50 dark:bg-slate-950 font-sans text-slate-900 dark:text-slate-100 transition-colors duration-200">
      {/* Desktop Sidebar (visible on md screens and up) */}
      <Sidebar className="hidden md:flex shrink-0 w-64 h-screen sticky top-0" />

      {/* Mobile Sidebar overlay & drawer */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-sm transition-opacity md:hidden"
          onClick={closeSidebar}
        />
      )}
      
      <div className={`
        fixed inset-y-0 left-0 z-50 w-64 transform transition-transform duration-300 ease-in-out md:hidden
        ${isSidebarOpen ? "translate-x-0" : "-translate-x-full"}
      `}>
        <Sidebar onClose={closeSidebar} />
        {/* Mobile close button inside sidebar container */}
        <button 
          onClick={closeSidebar}
          className="absolute top-4 right-[-48px] p-2 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 hover:text-white focus:outline-none"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Main Content Area */}
      <div className="flex flex-col flex-1 min-w-0 max-w-full">
        {/* Top bar for mobile menu button */}
        <header className="h-16 flex items-center justify-between px-4 bg-slate-900 border-b border-slate-800 text-white md:hidden shrink-0">
          <div className="flex items-center gap-3">
            <button
              onClick={toggleSidebar}
              className="p-2 rounded-lg hover:bg-slate-800 focus:outline-none transition-colors"
              aria-label="Toggle navigation menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-2 font-bold text-lg tracking-tight">
              <div className="h-7 w-7 rounded-lg bg-gradient-to-tr from-indigo-500 to-emerald-400 flex items-center justify-center text-white text-sm">
                ÷
              </div>
              <span>SplitShare</span>
            </div>
          </div>
          
          <div className="h-8 w-8 rounded-full bg-gradient-to-br from-emerald-500 to-indigo-600 flex items-center justify-center text-white font-semibold text-xs">
            {initials}
          </div>
        </header>

        {/* Main page content wrapper */}
        <main className="flex-1 overflow-y-auto px-4 py-6 md:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
