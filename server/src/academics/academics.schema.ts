import z from "zod";
import { BaseRequestFields } from "../shared/shared.schema";

/* ── Request ───────────────────────────────────────────────── */

export const AcademicSubTypeSchema = z.enum([
  "college_admission",
  "scholarship_application",
  "transfer_application",
  "recommendation_request",
]);

export type AcademicSubType = z.infer<typeof AcademicSubTypeSchema>;

export const AcademicRequestSchema = z.object({
  ...BaseRequestFields,
  serviceType: z.literal("academic_application").default("academic_application"),
  subType: AcademicSubTypeSchema.default("college_admission"),
});

export type AcademicRequest = z.infer<typeof AcademicRequestSchema>;

/* ── Output ────────────────────────────────────────────────── */

/**
 * Field name "document" primes the LLM to write a full academic application.
 */
export const AcademicOutputSchema = z.object({
  document: z
    .string()
    .min(1)
    .describe(
      "The complete text of the academic application, written as the student. Include greeting, academic background, motivation, goals, and formal sign-off."
    ),
  title: z
    .string()
    .min(1)
    .describe("A concise, descriptive subject line for the application"),
});

export type AcademicOutput = z.infer<typeof AcademicOutputSchema>;
