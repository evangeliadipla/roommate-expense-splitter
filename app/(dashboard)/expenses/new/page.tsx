import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUserHousehold, getHouseholdMembers } from "@/lib/queries/households";
import PageHeader from "@/components/shared/PageHeader";
import NewExpenseForm from "@/components/expenses/NewExpenseForm";

export default async function NewExpense() {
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

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      {/* Page Header */}
      <PageHeader
        title="Add New Expense"
        description="Record a shared cost and allocate split details among household members."
      />

      <NewExpenseForm
        members={members}
        currentUserId={user.id}
        currency={household.currency}
      />
    </div>
  );
}
