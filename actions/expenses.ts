"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createExpenseSchema } from "@/lib/validations/expenses";
import { getCurrentUserHousehold } from "@/lib/queries/households";

type CreateExpenseResult =
  | { success: true; error?: never }
  | { success?: never; error: string };

export async function createExpenseAction(
  formData: unknown
): Promise<CreateExpenseResult> {
  const validatedFields = createExpenseSchema.safeParse(formData);

  if (!validatedFields.success) {
    return {
      error:
        validatedFields.error.issues[0]?.message ??
        "Invalid expense details.",
    };
  }

  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return { error: "You must be logged in to create an expense." };
  }

  let household;

  try {
    household = await getCurrentUserHousehold();
  } catch {
    return { error: "We couldn't verify your household. Please try again." };
  }

  if (!household) {
    return { error: "No active household found. Please create or join a household first." };
  }

  const {
    title,
    amount: amountCents,
    category,
    date,
    paid_by: paidBy,
    participants,
    notes,
  } = validatedFields.data;

  const { data: expenseId, error: createError } = await supabase.rpc(
    "create_expense_with_equal_splits",
    {
      p_household_id: household.id,
      p_paid_by: paidBy,
      p_title: title,
      p_category: category,
      p_amount_cents: amountCents,
      p_expense_date: date,
      p_notes: notes,
      p_participant_ids: participants,
    }
  );

  if (createError || !expenseId) {
    console.error("Expense creation failed.", {
      code: createError?.code ?? "missing_result",
    });
    return {
      error:
        "We couldn't create this expense. Check the selected roommates and try again.",
    };
  }

  revalidatePath("/expenses");
  revalidatePath("/dashboard");

  redirect("/expenses");
}
