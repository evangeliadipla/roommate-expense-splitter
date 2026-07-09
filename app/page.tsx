import Link from "next/link";
import { 
  ArrowRight, 
  Users, 
  Receipt, 
  Scale, 
  Repeat, 
  HandCoins, 
  Sparkles,
  ShieldAlert
} from "lucide-react";

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-indigo-500 selection:text-white">
      {/* Background decoration */}
      <div className="absolute inset-0 bg-radial-top from-indigo-900/20 via-slate-950 to-slate-950 pointer-events-none z-0" />

      {/* Header navbar */}
      <header className="relative z-10 border-b border-slate-900 bg-slate-950/80 backdrop-blur-md sticky top-0">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5 font-bold text-white text-xl tracking-tight">
            <div className="h-9 w-9 rounded-xl bg-gradient-to-tr from-indigo-500 to-emerald-400 flex items-center justify-center text-white shadow-md shadow-indigo-500/20">
              <span className="font-extrabold text-lg">÷</span>
            </div>
            <span>SplitShare</span>
          </Link>
          
          <nav className="hidden sm:flex items-center gap-8 text-sm font-medium text-slate-400">
            <a href="#features" className="hover:text-white transition-colors">Features</a>
            <a href="#how-it-works" className="hover:text-white transition-colors">How It Works</a>
            <span className="h-4 w-px bg-slate-800" />
            <Link href="/login" className="hover:text-white transition-colors">Log In</Link>
          </nav>

          <div className="flex items-center gap-3">
            <Link 
              href="/login" 
              className="sm:hidden text-sm font-medium text-slate-400 hover:text-white transition-colors px-3 py-1.5"
            >
              Log In
            </Link>
            <Link 
              href="/signup" 
              className="px-4 py-2 rounded-xl bg-white hover:bg-slate-100 text-slate-950 text-sm font-semibold transition-all shadow-sm hover:shadow-indigo-500/10 hover:scale-[1.02] active:scale-[0.98]"
            >
              Sign Up Free
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative z-10 pt-20 pb-16 sm:pt-32 sm:pb-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-semibold mb-6 animate-pulse">
          <Sparkles className="h-3.5 w-3.5" />
          <span>Expense splitting made simple for roommates</span>
        </div>
        
        <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-white max-w-4xl mx-auto leading-[1.1] mb-6 bg-clip-text text-transparent bg-gradient-to-b from-white via-slate-100 to-slate-400">
          Split expenses. Track balances. <br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-emerald-400">
            No payment drama.
          </span>
        </h1>
        
        <p className="text-base sm:text-xl text-slate-400 max-w-2xl mx-auto leading-relaxed mb-10">
          The easiest way for roommates, couples, and friends to track shared expenses, recurring bills, and settlements. Keep records clean, and settle up easily.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-20">
          <Link 
            href="/signup" 
            className="w-full sm:w-auto px-8 py-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-base transition-all shadow-lg shadow-indigo-600/20 flex items-center justify-center gap-2 hover:translate-y-[-1px]"
          >
            <span>Get Started Free</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link 
            href="/dashboard" 
            className="w-full sm:w-auto px-8 py-4 rounded-xl bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-300 hover:text-white font-semibold text-base transition-all flex items-center justify-center gap-2"
          >
            <span>Explore Demo App</span>
          </Link>
        </div>

        {/* Dashboard Mockup Preview */}
        <div className="relative mx-auto max-w-5xl rounded-2xl border border-slate-800 bg-slate-900/60 p-2 sm:p-4 shadow-2xl shadow-indigo-500/5 backdrop-blur-xl">
          <div className="rounded-xl border border-slate-800/80 bg-slate-950 overflow-hidden">
            {/* Window bar */}
            <div className="flex items-center justify-between px-4 py-3 bg-slate-900/50 border-b border-slate-900">
              <div className="flex gap-1.5">
                <div className="h-3 w-3 rounded-full bg-rose-500/70" />
                <div className="h-3 w-3 rounded-full bg-amber-500/70" />
                <div className="h-3 w-3 rounded-full bg-emerald-500/70" />
              </div>
              <div className="text-xs text-slate-500 font-mono select-none">splitshare.com/dashboard</div>
              <div className="w-12" />
            </div>
            
            {/* Inner Content preview */}
            <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-slate-900 text-left p-6 gap-6">
              {/* Box 1: Balances */}
              <div className="space-y-4 pb-6 md:pb-0">
                <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
                  <Scale className="h-4 w-4 text-emerald-400" /> Roommate Balances
                </h3>
                <div className="space-y-3">
                  <div className="flex justify-between items-center p-3 rounded-xl bg-slate-900/50 border border-slate-800/60">
                    <div>
                      <p className="text-sm font-bold text-white">Alex Johnson</p>
                      <p className="text-xs text-slate-500">Paid €450.00 total</p>
                    </div>
                    <span className="text-sm font-extrabold text-emerald-400">+€150.00</span>
                  </div>
                  <div className="flex justify-between items-center p-3 rounded-xl bg-slate-900/50 border border-slate-800/60">
                    <div>
                      <p className="text-sm font-bold text-white">Eva Smith</p>
                      <p className="text-xs text-slate-500">Paid €150.00 total</p>
                    </div>
                    <span className="text-sm font-extrabold text-rose-400">-€150.00</span>
                  </div>
                </div>
              </div>
              
              {/* Box 2: Recent Expenses */}
              <div className="space-y-4 py-6 md:py-0 md:px-6">
                <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
                  <Receipt className="h-4 w-4 text-indigo-400" /> Recent Expenses
                </h3>
                <div className="space-y-2 text-xs">
                  <div className="p-2.5 rounded bg-slate-900/30 flex justify-between">
                    <div>
                      <p className="font-bold text-white">Electricity Bill</p>
                      <p className="text-slate-500">Paid by Alex • Split equally</p>
                    </div>
                    <p className="font-bold text-slate-300">€180.00</p>
                  </div>
                  <div className="p-2.5 rounded bg-slate-900/30 flex justify-between">
                    <div>
                      <p className="font-bold text-white">Weekly Groceries</p>
                      <p className="text-slate-500">Paid by Alex • Split equally</p>
                    </div>
                    <p className="font-bold text-slate-300">€120.00</p>
                  </div>
                </div>
              </div>

              {/* Box 3: Action Suggestions */}
              <div className="space-y-4 pt-6 md:pt-0 md:pl-6">
                <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
                  <HandCoins className="h-4 w-4 text-indigo-400" /> Settlement Suggestion
                </h3>
                <div className="p-4 rounded-xl bg-slate-900/70 border border-indigo-500/20 text-sm space-y-3">
                  <p className="text-slate-300 leading-relaxed">
                    To clear all household debts, we recommend the following transfer:
                  </p>
                  <div className="p-3 rounded bg-indigo-500/5 border border-indigo-500/10 text-indigo-300 font-semibold flex items-center justify-between">
                    <span>Eva pays Alex</span>
                    <span>€150.00</span>
                  </div>
                  <div className="text-[11px] text-slate-500 flex items-start gap-1">
                    <ShieldAlert className="h-3.5 w-3.5 shrink-0 text-slate-500 mt-0.5" />
                    <span>SplitShare lists records of settlements only. Money is paid outside SplitShare.</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section id="features" className="relative z-10 py-20 border-t border-slate-900 bg-slate-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white mb-4">
              Everything you need to manage shared expenses
            </h2>
            <p className="text-slate-400 text-lg">
              Say goodbye to messy spreadsheets, calculations, and awkward conversations. Keep track of household spendings in real-time.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {/* Feature 1 */}
            <div className="p-6 rounded-2xl border border-slate-900 bg-slate-900/30 hover:border-slate-800 transition-all">
              <div className="h-10 w-10 rounded-xl bg-indigo-500/10 flex items-center justify-center text-indigo-400 mb-5">
                <Users className="h-5 w-5" />
              </div>
              <h3 className="text-lg font-bold text-white mb-2">Household Groups</h3>
              <p className="text-sm text-slate-400 leading-relaxed">
                Create a digital household, choose a currency, and invite your roommates to join the split group.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="p-6 rounded-2xl border border-slate-900 bg-slate-900/30 hover:border-slate-800 transition-all">
              <div className="h-10 w-10 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-400 mb-5">
                <Receipt className="h-5 w-5" />
              </div>
              <h3 className="text-lg font-bold text-white mb-2">Flexible Splits</h3>
              <p className="text-sm text-slate-400 leading-relaxed">
                Quickly add expenses for utilities, groceries, and rent. Select who paid and distribute shares.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="p-6 rounded-2xl border border-slate-900 bg-slate-900/30 hover:border-slate-800 transition-all">
              <div className="h-10 w-10 rounded-xl bg-indigo-500/10 flex items-center justify-center text-indigo-400 mb-5">
                <Repeat className="h-5 w-5" />
              </div>
              <h3 className="text-lg font-bold text-white mb-2">Recurring Bills</h3>
              <p className="text-sm text-slate-400 leading-relaxed">
                Set up recurring patterns for monthly rent, internet plans, and weekly cleaning services.
              </p>
            </div>

            {/* Feature 4 */}
            <div className="p-6 rounded-2xl border border-slate-900 bg-slate-900/30 hover:border-slate-800 transition-all">
              <div className="h-10 w-10 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-400 mb-5">
                <HandCoins className="h-5 w-5" />
              </div>
              <h3 className="text-lg font-bold text-white mb-2">Record Settlements</h3>
              <p className="text-sm text-slate-400 leading-relaxed">
                Log external transfers (Cash, Revolut, Venmo) to settle debts. Balance logs update instantly.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* How it Works */}
      <section id="how-it-works" className="relative z-10 py-20 border-t border-slate-900 bg-slate-900/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white mb-4">
              How SplitShare Works
            </h2>
            <p className="text-slate-400 text-lg">
              Four easy steps to a stress-free shared apartment experience.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="relative text-center">
              <div className="h-12 w-12 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center text-white text-base font-extrabold mx-auto mb-4">
                1
              </div>
              <h3 className="text-md font-bold text-white mb-1.5">Sign Up & Setup</h3>
              <p className="text-xs text-slate-400 px-4">Create your account and start a new household space.</p>
            </div>

            <div className="relative text-center">
              <div className="h-12 w-12 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center text-white text-base font-extrabold mx-auto mb-4">
                2
              </div>
              <h3 className="text-md font-bold text-white mb-1.5">Add Roommates</h3>
              <p className="text-xs text-slate-400 px-4">Add your flatmates as group members to splitting lists.</p>
            </div>

            <div className="relative text-center">
              <div className="h-12 w-12 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center text-white text-base font-extrabold mx-auto mb-4">
                3
              </div>
              <h3 className="text-md font-bold text-white mb-1.5">Add Shared Bills</h3>
              <p className="text-xs text-slate-400 px-4">Input rent, cleaning, or groceries whenever they are paid.</p>
            </div>

            <div className="relative text-center">
              <div className="h-12 w-12 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center text-white text-base font-extrabold mx-auto mb-4">
                4
              </div>
              <h3 className="text-md font-bold text-white mb-1.5">Record Settlements</h3>
              <p className="text-xs text-slate-400 px-4">Log peer transfers to reset balances when someone settles.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 bg-slate-950 border-t border-slate-900 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center sm:flex sm:items-center sm:justify-between">
          <div className="flex items-center justify-center gap-2.5 font-bold text-white text-md tracking-tight mb-4 sm:mb-0">
            <div className="h-6 w-6 rounded-lg bg-gradient-to-tr from-indigo-500 to-emerald-400 flex items-center justify-center text-white text-[11px]">
              ÷
            </div>
            <span>SplitShare</span>
          </div>
          <p className="text-xs text-slate-500">
            © {new Date().getFullYear()} SplitShare. Developed for Roommate Expense splitting. 
            <span className="block mt-1 text-slate-600">No actual money is processed or stored on this platform.</span>
          </p>
        </div>
      </footer>
    </div>
  );
}
