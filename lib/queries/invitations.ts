import "server-only";

import { createClient } from "@/lib/supabase/server";
import { createHash } from "node:crypto";
import {
  invitationPreviewSchema,
  invitationTokenSchema,
} from "@/lib/validations/invitations";

export function hashToken(token: string): string {
  return createHash("sha256").update(token, "utf8").digest("hex");
}

function logQueryFailure(operation: string, error: { code?: string } | null) {
  console.error(`${operation} failed.`, { code: error?.code ?? "unknown" });
}

export interface InvitationRecord {
  id: string;
  invited_email: string;
  status: "pending" | "accepted" | "revoked";
  created_at: string;
  expires_at: string;
}

export async function getHouseholdInvitations(householdId: string): Promise<InvitationRecord[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("household_invitations")
    .select("id, invited_email, status, created_at, expires_at")
    .eq("household_id", householdId)
    .order("created_at", { ascending: false });

  if (error) {
    logQueryFailure("Household invitations lookup", error);
    throw new Error("Unable to load invitations history.");
  }

  return (data || []) as InvitationRecord[];
}

export type InvitationPreview =
  | { status: "pending"; household_name: string }
  | { status: "accepted" | "revoked" | "expired" | "invalid" | "email_mismatch" };

export async function getInvitationPreviewByToken(token: string): Promise<InvitationPreview> {
  if (!invitationTokenSchema.safeParse(token).success) {
    return { status: "invalid" };
  }

  const tokenHash = hashToken(token);
  const supabase = await createClient();

  const { data, error } = await supabase.rpc("get_invitation_preview", {
    p_token_hash: tokenHash,
  });

  if (error) {
    logQueryFailure("Invitation preview lookup", error);
    return { status: "invalid" };
  }

  const preview = invitationPreviewSchema.safeParse(data);

  if (!preview.success) {
    console.error("Invitation preview returned an invalid response shape.");
    return { status: "invalid" };
  }

  return preview.data;
}
