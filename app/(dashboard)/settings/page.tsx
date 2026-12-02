import { Home } from "lucide-react";
import PageHeader from "@/components/shared/PageHeader";
import HouseholdMembers from "@/components/settings/HouseholdMembers";
import InviteRoommateForm from "@/components/settings/InviteRoommateForm";
import InvitationList from "@/components/settings/InvitationList";
import { getCurrentUserHousehold, getHouseholdMembers } from "@/lib/queries/households";
import { getHouseholdInvitations } from "@/lib/queries/invitations";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

export default async function Settings() {
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect("/login");
  }

  const household = await getCurrentUserHousehold();

  if (!household) {
    redirect("/onboarding");
  }

  const members = await getHouseholdMembers(household.id);
  const isOwner = household.role === "owner";

  const invitations = isOwner
    ? await getHouseholdInvitations(household.id)
    : [];

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      {/* Page Header */}
      <PageHeader 
        title="Settings" 
        description="Configure your household rules, base currency, and roommate profiles."
      />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        
        {/* Left Column: Settings and Members (2/3 width) */}
        <div className="md:col-span-2 space-y-6">
          
          {/* General Household Settings */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-6 flex items-center gap-2">
              <Home className="h-5 w-5 text-indigo-400" />
              <span>General Household Profile</span>
            </h3>

            <div className="space-y-6">
              <div>
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300">
                  Household Name
                </label>
                <input
                  type="text"
                  disabled
                  value={household.name}
                  className="mt-1.5 block w-full px-4 py-3 bg-slate-50/50 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800 rounded-xl text-sm text-slate-500 dark:text-slate-400 cursor-not-allowed"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300">
                  Base Currency
                </label>
                <select
                  disabled
                  value={household.currency}
                  className="mt-1.5 block w-full px-4 py-3 bg-slate-50/50 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800 rounded-xl text-sm text-slate-500 dark:text-slate-400 cursor-not-allowed"
                >
                  <option value="EUR">Euro (€)</option>
                  <option value="USD">US Dollar ($)</option>
                  <option value="GBP">British Pound (£)</option>
                  <option value="CAD">Canadian Dollar (C$)</option>
                </select>
              </div>
            </div>
          </div>

          {/* Roommates Management Panel */}
          <HouseholdMembers members={members} currentUserId={user.id} />
        </div>

        {/* Right Column: Invite Panel (1/3 width) - Only shown to Owner */}
        {isOwner && (
          <div className="space-y-6 col-span-1">
            <InviteRoommateForm />
            <InvitationList
              invitations={invitations}
              currentTime={new Date().toISOString()}
            />
          </div>
        )}

      </div>
    </div>
  );
}
