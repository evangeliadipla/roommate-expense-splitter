import { z } from "zod";
import { parseMoneyToCents } from "@/lib/money";

export const expenseCategorySchema = z.enum([
  "rent",
  "utilities",
  "groceries",
  "internet",
  "cleaning",
  "household_items",
  "other",
]);

function isValidCalendarDate(value: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);

  if (!match) {
    return false;
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const isLeapYear = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
  const daysInMonth = [
    31,
    isLeapYear ? 29 : 28,
    31,
    30,
    31,
    30,
    31,
    31,
    30,
    31,
    30,
    31,
  ];

  return year >= 1 && month >= 1 && month <= 12 && day >= 1 && day <= daysInMonth[month - 1];
}

const moneyInCentsSchema = z
  .string({ error: "Amount must be entered as a decimal value." })
  .trim()
  .refine((value) => parseMoneyToCents(value) !== null, {
    message:
      "Enter an amount from 0.01 to 1,000,000.00 with no more than two decimal places.",
  })
  .transform((value) => parseMoneyToCents(value) as number);

export const createExpenseSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(1, "Title is required.")
      .max(100, "Title must be 100 characters or fewer."),
    amount: moneyInCentsSchema,
    category: expenseCategorySchema,
    date: z
      .string()
      .refine(isValidCalendarDate, "Enter a valid expense date."),
    paid_by: z.uuid("Payer must be a valid user ID."),
    participants: z
      .array(z.uuid("Participant must be a valid user ID."))
      .min(1, "At least one participant must be selected.")
      .refine((participants) => new Set(participants).size === participants.length, {
        message: "Each participant can only be selected once.",
      }),
    notes: z
      .string()
      .trim()
      .max(500, "Notes must be 500 characters or fewer.")
      .optional()
      .transform((value) => value || null),
  })
  .strict()
  .superRefine((data, context) => {
    if (data.amount < data.participants.length) {
      context.addIssue({
        code: "custom",
        path: ["amount"],
        message: "The amount must provide at least one cent per participant.",
      });
    }
  });

export type CreateExpenseInput = z.infer<typeof createExpenseSchema>;
