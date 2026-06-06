import z from "zod";
import { BaseRequestFields } from "../shared/shared.schema";

/* ── Request ───────────────────────────────────────────────── */

export const ApplicationSubTypeSchema = z.enum([
  "cover_letter",
  "job_application",
  "internship_letter",
  "experience_letter",
]);

export type ApplicationSubType = z.infer<typeof ApplicationSubTypeSchema>;

export const ApplicationRequestSchema = z.object({
  ...BaseRequestFields,
  serviceType: z.literal("job_application").default("job_application"),
  subType: ApplicationSubTypeSchema.default("cover_letter"),
});

export type ApplicationRequest = z.infer<typeof ApplicationRequestSchema>;

/* ── Output ────────────────────────────────────────────────── */

/**
 * Field name "document" primes the LLM to write a full application.
 */
export const ApplicationOutputSchema = z.object({
  document: z
    .string()
    .min(1)
    .describe(
      "The complete text of the job/internship application, written as the user. Include greeting, qualifications, motivation, and professional sign-off."
    ),
  title: z
    .string()
    .min(1)
    .describe("A concise, descriptive subject line for the application"),
});

export type ApplicationOutput = z.infer<typeof ApplicationOutputSchema>;
