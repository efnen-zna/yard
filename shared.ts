import { z } from "zod";

export const categories = [
  "AC maintenance",
  "Cleaning",
  "Moving",
  "Painting",
  "Plumbing",
  "Electrical",
] as const;
export type Category = (typeof categories)[number];
export const cities = [
  "Abu Dhabi",
  "Ajman",
  "Al Ain",
  "Dubai",
  "Fujairah",
  "Ras Al Khaimah",
  "Sharjah",
  "Umm Al Quwain",
];

// Keep the browser and Express validation rules identical. Accept JSON numbers
// too, but keep money as decimal strings between the form and PostgreSQL.
export const requestSchema = z.strictObject({
  title: z
    .string({ error: "Enter a title." })
    .trim()
    .min(3, "Use at least 3 characters.")
    .max(100, "Keep the title under 101 characters.")
    .regex(/[\p{L}\p{N}]/u, "Include a letter or number."),
  category: z.enum(categories, { error: "Choose a service category." }),
  city: z
    .string({ error: "Enter a city." })
    .trim()
    .min(2, "Enter a city name.")
    .max(60, "Use 60 characters or fewer.")
    .regex(
      /^[\p{L}][\p{L}\p{M} .’'-]*$/u,
      "Enter a city name without numbers or symbols.",
    ),
  budget: z
    .union([z.string(), z.number()], { error: "Enter your budget in AED." })
    .transform((v) => String(v).trim())
    .refine(
      (v) => /^\d{1,8}(\.\d{1,2})?$/.test(v) && Number(v) > 0,
      "Enter AED 0.01 to 99,999,999.99 with up to 2 decimals.",
    ),
});
export type NewRequest = z.output<typeof requestSchema>;
export type FieldErrors = Partial<Record<keyof NewRequest, string>>;
export function fieldErrors(error: z.ZodError): FieldErrors {
  const fields: FieldErrors = {};
  for (const issue of error.issues) {
    const key = issue.path[0] as keyof NewRequest;
    if (key) fields[key] ??= issue.message;
  }
  return fields;
}
export type Listing = NewRequest & {
  id: number;
  createdAt: string;
  quoteCount: number;
  amounts: string[];
};
