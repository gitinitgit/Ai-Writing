import z from "zod";
import { BaseRequestFields } from "../shared/shared.schema";

/* ── Request ───────────────────────────────────────────────── */

export const LetterSubTypeSchema = z.enum([
  "leave_application",
  "complaint_letter",
  "resignation_letter",
  "recommendation_letter",
  "noc_letter",
  "permission_letter",
  "apology_letter",
  "thank_you_letter",
  "invitation_letter",
  "rti_application",
  "formal_letter",
]);

export type LetterSubType = z.infer<typeof LetterSubTypeSchema>;

export const LetterRequestSchema = z.object({
  ...BaseRequestFields,
  serviceType: z.literal("formal_letter").default("formal_letter"),
  subType: LetterSubTypeSchema.default("leave_application"),
});

export type LetterRequest = z.infer<typeof LetterRequestSchema>;

/* ── Output ────────────────────────────────────────────────── */

/**
 * Field name "document" primes the LLM to write a full formal letter.
 * "title" serves as the subject line or title.
 */
export const LetterOutputSchema = z.object({
  document: z
    .string()
    .min(1)
    .describe(
      "The complete text of the formal letter, written as the user. Include all formal elements: date, salutation, body paragraphs, and closing/signature."
    ),
  title: z
    .string()
    .min(1)
    .describe("A concise, descriptive subject line or title for the letter"),
});

export type LetterOutput = z.infer<typeof LetterOutputSchema>;
