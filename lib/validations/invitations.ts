import { z } from "zod";

const invitationTokenPattern = /^[a-f0-9]{64}$/;

export const inviteRoommateSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "Email is required.")
    .email("Please enter a valid email address.")
    .max(254, "Email must be 254 characters or fewer.")
    .transform((val) => val.toLowerCase()),
});

export const invitationIdSchema = z.string().uuid("Invalid invitation.");

export const invitationTokenSchema = z
  .string()
  .regex(invitationTokenPattern, "Invalid invitation token.");

export const invitationPreviewSchema = z.discriminatedUnion("status", [
  z.object({
    status: z.literal("pending"),
    household_name: z.string().min(1).max(100),
  }),
  z.object({ status: z.literal("accepted") }),
  z.object({ status: z.literal("revoked") }),
  z.object({ status: z.literal("expired") }),
  z.object({ status: z.literal("invalid") }),
  z.object({ status: z.literal("email_mismatch") }),
]);

export function getSafeInviteReturnPath(
  value: string | null | undefined
): string {
  if (!value) {
    return "/dashboard";
  }

  const token = value.startsWith("/invite/")
    ? value.slice("/invite/".length)
    : "";

  return invitationTokenSchema.safeParse(token).success
    ? `/invite/${token}`
    : "/dashboard";
}

export type InviteRoommateInput = z.infer<typeof inviteRoommateSchema>;
