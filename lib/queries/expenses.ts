import { createClient } from "@/lib/supabase/server";

function logQueryFailure(error: { code?: string } | null) {
  console.error("Expense history lookup failed.", {
    code: error?.code ?? "unknown",
  });
}

export async function getExpensesForHousehold(householdId: string) {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("expenses")
    .select(`
      id,
      title,
      category,
      amount,
      date,
      paid_by,
      profiles:paid_by (
        full_name
      ),
      expense_splits (
        user_id,
        amount,
        profiles:user_id (
          full_name
        )
      )
    `)
    .eq("household_id", householdId)
    .order("date", { ascending: false })
    .order("created_at", { ascending: false });

  if (error) {
    logQueryFailure(error);
    throw new Error("Unable to load expense history.");
  }

  if (!data) {
    throw new Error("Expense history lookup returned no result.");
  }

  return data.map((expense) => {
    const payerProfile = Array.isArray(expense.profiles) ? expense.profiles[0] : expense.profiles;
    const splits = expense.expense_splits || [];
    
    return {
      id: expense.id,
      title: expense.title,
      category: expense.category,
      amount: Number(expense.amount),
      date: expense.date,
      paid_by: expense.paid_by,
      payerName: payerProfile?.full_name || "Unknown",
      participants: splits.map((split) => {
        const pProfile = Array.isArray(split.profiles) ? split.profiles[0] : split.profiles;
        return {
          user_id: split.user_id,
          amount: Number(split.amount),
          full_name: pProfile?.full_name || "Unknown User",
        };
      }),
    };
  });
}
