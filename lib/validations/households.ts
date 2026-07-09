import { z } from "zod";

export const createHouseholdSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Household name is required.")
    .max(100, "Household name must be 100 characters or fewer."),
  currency: z
    .string()
    .trim()
    .min(1, "Currency is required.")
    .max(10, "Currency code is too long.")
    .default("EUR"),
});

export type CreateHouseholdInput = z.infer<typeof createHouseholdSchema>;
