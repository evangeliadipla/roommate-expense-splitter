"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { 
  LayoutDashboard, 
  Receipt, 
  Scale, 
  HandCoins, 
  Repeat, 
  Settings, 
  Home,
  ChevronDown,
  LogOut,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { createClient } from "@/lib/supabase/client";
import { signOutAction } from "@/actions/auth";

interface SidebarProps {
  className?: string;
  onClose?: () => void;
}

const navItems = [
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { name: "Expenses", href: "/expenses", icon: Receipt },
  { name: "Balances", href: "/balances", icon: Scale },
  { name: "Settlements", href: "/settlements", icon: HandCoins },
  { name: "Recurring", href: "/recurring", icon: Repeat },
  { name: "Settings", href: "/settings", icon: Settings },
];

export default function Sidebar({ className, onClose }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [email, setEmail] = useState<string>("");
  const [fullName, setFullName] = useState<string>("");
  const [initials, setInitials] = useState<string>("");
  const [householdName, setHouseholdName] = useState<string>("Loading...");

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (user) {
        setEmail(user.email || "");
        const name = user.user_metadata?.full_name || user.email?.split("@")[0] || "User";
        setFullName(name);
        
        const nameParts = name.split(" ");
        const init = nameParts
          .map((p: string) => p[0])
          .join("")
          .substring(0, 2)
          .toUpperCase() || "U";
        setInitials(init);

        // Fetch user's household name dynamically
        supabase
          .from("household_members")
          .select(`
            households (
              name
            )
          `)
          .eq("user_id", user.id)
          .limit(1)
          .then(({ data, error }) => {
            if (!error && data && data.length > 0) {
              const h = data[0].households;
              const hObj = Array.isArray(h) ? h[0] : h;
              if (hObj?.name) {
                setHouseholdName(hObj.name);
              } else {
                setHouseholdName("No Household");
              }
            } else {
              setHouseholdName("No Household");
            }
          });
      }
    });
  }, []);

  const handleLogout = async () => {
    const result = await signOutAction();
    if (result && result.error) {
      console.error("Error signing out:", result.error);
    } else {
      router.push("/login");
      router.refresh();
    }
  };

  return (
    <aside className={cn(
      "flex flex-col h-full w-64 bg-slate-900 border-r border-slate-800 text-slate-300",
      className
    )}>
      {/* Brand Header */}
      <div className="h-16 flex items-center px-6 border-b border-slate-800">
        <Link 
          href="/dashboard" 
          className="flex items-center gap-2.5 font-bold text-white text-xl tracking-tight group"
          onClick={onClose}
        >
          <div className="h-9 w-9 rounded-xl bg-gradient-to-tr from-indigo-500 to-emerald-400 flex items-center justify-center text-white shadow-md shadow-indigo-500/20 group-hover:scale-105 transition-transform duration-200">
            <span className="font-extrabold text-lg">÷</span>
          </div>
          <span>SplitShare</span>
        </Link>
      </div>

      {/* Household Selector / Info */}
      <div className="px-4 py-4 border-b border-slate-800/60">
        <div className="flex items-center justify-between p-2 rounded-lg bg-slate-800/40 border border-slate-800 hover:bg-slate-800/60 transition-colors cursor-pointer group">
          <div className="flex items-center gap-2 overflow-hidden">
            <div className="h-7 w-7 rounded bg-indigo-500/10 flex items-center justify-center text-indigo-400 shrink-0">
              <Home className="h-4 w-4" />
            </div>
            <div className="text-left overflow-hidden">
              <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider leading-none mb-0.5">Household</p>
              <p className="text-sm font-medium text-white truncate">{householdName}</p>
            </div>
          </div>
          <ChevronDown className="h-4 w-4 text-slate-500 group-hover:text-slate-400 transition-colors shrink-0" />
        </div>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);
          const Icon = item.icon;
          return (
            <Link
              key={item.name}
              href={item.href}
              onClick={onClose}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 group relative",
                isActive 
                  ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/10" 
                  : "hover:bg-slate-800 hover:text-slate-100"
              )}
            >
              <Icon className={cn(
                "h-5 w-5 shrink-0 transition-transform duration-200 group-hover:scale-105",
                isActive ? "text-white" : "text-slate-400 group-hover:text-slate-200"
              )} />
              <span>{item.name}</span>
              {isActive && (
                <span className="absolute right-3 h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
              )}
            </Link>
          );
        })}
      </nav>

      {/* User Footer Profile */}
      <div className="p-4 border-t border-slate-800 mt-auto">
        <div className="flex items-center gap-3 p-2 rounded-xl bg-slate-800/20 border border-transparent hover:border-slate-800 hover:bg-slate-800/40 transition-all">
          <div className="h-9 w-9 rounded-full bg-gradient-to-br from-emerald-500 to-indigo-600 flex items-center justify-center text-white font-semibold text-sm shadow-inner shrink-0">
            {initials || "U"}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-white truncate">{fullName || "Loading..."}</p>
            <p className="text-xs text-slate-500 truncate">{email}</p>
          </div>
          <button 
            onClick={handleLogout}
            className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition-all shrink-0"
            title="Log Out"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </aside>
  );
}
