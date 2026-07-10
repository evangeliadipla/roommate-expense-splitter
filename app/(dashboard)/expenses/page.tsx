import { redirect } from "next/navigation";
import { getCurrentUserHousehold } from "@/lib/queries/households";
import { getExpensesForHousehold } from "@/lib/queries/expenses";
import ExpenseList from "@/components/expenses/ExpenseList";

export default async function ExpensesPage() {
  const household = await getCurrentUserHousehold();

  if (!household) {
    redirect("/onboarding");
  }

  const expenses = await getExpensesForHousehold(household.id);

  return (
    <ExpenseList
      initialExpenses={expenses}
      currency={household.currency}
    />
  );
}
