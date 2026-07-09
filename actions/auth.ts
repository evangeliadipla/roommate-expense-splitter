"use server";

import { createClient } from "@/lib/supabase/server";
import { signInSchema, signUpSchema } from "@/lib/validations/auth";

type AuthActionResult =
  | { success: true; error?: never }
  | { success?: never; error: string };

function getValidationError(error: { issues: { message: string }[] }) {
  return error.issues[0]?.message ?? "Please check your details and try again.";
}

export async function signUpAction(formData: unknown): Promise<AuthActionResult> {
  const validatedFields = signUpSchema.safeParse(formData);

  if (!validatedFields.success) {
    return { error: getValidationError(validatedFields.error) };
  }

  const supabase = await createClient();
  const { email, password, fullName } = validatedFields.data;

  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        full_name: fullName,
      },
    },
  });

  if (error) {
    return { error: error.message };
  }

  return { success: true };
}

export async function signInAction(formData: unknown): Promise<AuthActionResult> {
  const validatedFields = signInSchema.safeParse(formData);

  if (!validatedFields.success) {
    return { error: getValidationError(validatedFields.error) };
  }

  const supabase = await createClient();
  const { email, password } = validatedFields.data;

  const { error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    return { error: error.message };
  }

  return { success: true };
}

export async function signOutAction(): Promise<AuthActionResult> {
  const supabase = await createClient();
  const { error } = await supabase.auth.signOut();
  
  if (error) {
    return { error: error.message };
  }

  return { success: true };
}
