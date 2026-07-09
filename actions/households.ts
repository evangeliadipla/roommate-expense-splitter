"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createHouseholdSchema } from "@/lib/validations/households";

type CreateHouseholdResult =
  | { success: true; error?: never }
  | { success?: never; error: string };

export async function createHouseholdAction(
  formData: unknown
): Promise<CreateHouseholdResult> {
  const validatedFields = createHouseholdSchema.safeParse(formData);

  if (!validatedFields.success) {
    return {
      error:
        validatedFields.error.issues[0]?.message ??
        "Invalid household details.",
    };
  }

  const supabase = await createClient();

  // Get current user session
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return { error: "You must be logged in to create a household." };
  }

  const { name, currency } = validatedFields.data;

  // Insert household
  const { data: household, error: householdError } = await supabase
    .from("households")
    .insert({ name, currency, created_by: user.id })
    .select("id")
    .single();

  if (householdError || !household) {
    return { error: householdError?.message ?? "Failed to create household." };
  }

  // Insert household member as owner
  const { error: memberError } = await supabase
    .from("household_members")
    .insert({
      household_id: household.id,
      user_id: user.id,
      role: "owner",
    });

  if (memberError) {
    // Clean up created household since member creation failed
    await supabase.from("households").delete().eq("id", household.id);
    return { error: memberError.message ?? "Failed to add user to household." };
  }

  revalidatePath("/dashboard");
  revalidatePath("/onboarding");

  redirect("/dashboard");
}
