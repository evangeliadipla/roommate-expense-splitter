import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUserHousehold } from "@/lib/queries/households";
import OnboardingForm from "@/components/dashboard/OnboardingForm";

export default async function Onboarding() {
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect("/login");
  }

  // Fetch user's households
  const household = await getCurrentUserHousehold();

  // If the user already belongs to at least one household, redirect to /dashboard
  if (household) {
    redirect("/dashboard");
  }

  return (
    <div className="flex-1 flex flex-col justify-center min-h-screen bg-slate-900 text-slate-100 px-4 py-12 sm:px-6 lg:px-8 relative font-sans">
      {/* Background gradients */}
      <div className="absolute inset-0 bg-radial-center from-indigo-900/10 via-slate-950 to-slate-950 pointer-events-none z-0" />

      <div className="sm:mx-auto sm:w-full sm:max-w-lg relative z-10 text-center">
        <div className="flex justify-center mb-6">
          <div className="h-12 w-12 rounded-2xl bg-gradient-to-tr from-indigo-500 to-emerald-400 flex items-center justify-center text-white text-2xl font-black shadow-lg shadow-indigo-500/20">
            ÷
          </div>
        </div>

        <h2 className="text-3xl font-extrabold tracking-tight text-white mb-2">
          Setup Your Household Space
        </h2>
        <p className="text-slate-400 text-sm mb-8">
          Create a new sharing group to start tracking expenses with your roommates.
        </p>

        {/* Onboarding Form */}
        <OnboardingForm />
      </div>
    </div>
  );
}
