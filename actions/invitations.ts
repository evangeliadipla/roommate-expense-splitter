"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import {
  invitationIdSchema,
  invitationTokenSchema,
  inviteRoommateSchema,
} from "@/lib/validations/invitations";
import { getCurrentUserHousehold } from "@/lib/queries/households";
import { hashToken } from "@/lib/queries/invitations";

type ActionResponse<T = unknown> =
  | { success: true; data: T; error?: never }
  | { success?: never; data?: never; error: string };

type InvitationOperation = "create" | "revoke" | "accept";

const invitationErrorMessages: Record<string, string> = {
  invitation_self: "You cannot invite yourself.",
  invitation_existing_member:
    "This email belongs to an existing household member.",
  invitation_duplicate:
    "A live invitation already exists for this email address.",
  invitation_not_owner:
    "Only the household owner can manage invitations.",
  invitation_not_pending: "Only pending invitations can be revoked.",
  invitation_accepted:
    "This invitation has already been accepted and cannot be reused.",
  invitation_revoked: "This invitation has been revoked.",
  invitation_expired: "This invitation has expired.",
  invitation_email_mismatch:
    "This invitation is for a different account email.",
  invitation_already_household:
    "You already belong to a household and cannot join another one.",
  invitation_invalid: "This invitation is invalid or no longer available.",
};

function getInvitationError(
  operation: InvitationOperation,
  error: { message?: string }
): string {
  if (error.message && invitationErrorMessages[error.message]) {
    return invitationErrorMessages[error.message];
  }

  if (operation === "create") {
    return "Unable to create the invitation. Please try again.";
  }

  if (operation === "revoke") {
    return "Unable to revoke the invitation. Please refresh and try again.";
  }

  return "Unable to accept the invitation. Please refresh and try again.";
}

export async function createInvitationAction(
  formData: unknown
): Promise<ActionResponse<{ token: string; email: string }>> {
  const validatedFields = inviteRoommateSchema.safeParse(formData);

  if (!validatedFields.success) {
    return {
      error:
        validatedFields.error.issues[0]?.message ??
        "Invalid email address.",
    };
  }

  const email = validatedFields.data.email;

  try {
    const household = await getCurrentUserHousehold();
    if (!household) {
      return { error: "You do not belong to any household." };
    }

    if (household.role !== "owner") {
      return { error: "Only the household owner can invite roommates." };
    }

    const supabase = await createClient();
    const { data: token, error } = await supabase.rpc(
      "create_household_invitation",
      {
        p_household_id: household.id,
        p_email: email,
      }
    );

    if (error) {
      return { error: getInvitationError("create", error) };
    }

    const validatedToken = invitationTokenSchema.safeParse(token);

    if (!validatedToken.success) {
      return { error: "Unable to create the invitation. Please try again." };
    }

    revalidatePath("/settings");

    return {
      success: true,
      data: {
        token: validatedToken.data,
        email,
      },
    };
  } catch {
    return { error: "Unable to create the invitation. Please try again." };
  }
}

export async function revokeInvitationAction(
  invitationId: string
): Promise<ActionResponse<boolean>> {
  const validatedId = invitationIdSchema.safeParse(invitationId);

  if (!validatedId.success) {
    return { error: "Invalid invitation." };
  }

  try {
    const supabase = await createClient();
    const { error } = await supabase.rpc("revoke_household_invitation", {
      p_invitation_id: validatedId.data,
    });

    if (error) {
      return { error: getInvitationError("revoke", error) };
    }

    revalidatePath("/settings");

    return {
      success: true,
      data: true,
    };
  } catch {
    return {
      error: "Unable to revoke the invitation. Please refresh and try again.",
    };
  }
}

export async function acceptInvitationAction(
  token: string
): Promise<ActionResponse<boolean>> {
  const validatedToken = invitationTokenSchema.safeParse(token);

  if (!validatedToken.success) {
    return { error: "This invitation is invalid or no longer available." };
  }

  try {
    const tokenHash = hashToken(validatedToken.data);
    const supabase = await createClient();

    const { error } = await supabase.rpc("accept_household_invitation", {
      p_token_hash: tokenHash,
    });

    if (error) {
      return { error: getInvitationError("accept", error) };
    }
  } catch {
    return {
      error: "Unable to accept the invitation. Please refresh and try again.",
    };
  }

  revalidatePath("/dashboard");
  revalidatePath("/settings");
  revalidatePath("/onboarding");
  redirect("/dashboard");
}
