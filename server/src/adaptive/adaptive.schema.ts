import z from "zod";
import { BaseRequestFields } from "../shared/shared.schema";

/* ── Request ───────────────────────────────────────────────── */

export const AdaptiveServiceTypeSchema = z.enum([
  "auto",
  "support",
  "job_application",
  "academic_application",
  "formal_letter",
]);

export const AdaptiveRequestSchema = z.object({
  ...BaseRequestFields,
  serviceType: AdaptiveServiceTypeSchema.default("auto"),
  subType: z.string().min(1).default("auto"),
});

export type AdaptiveRequest = z.infer<typeof AdaptiveRequestSchema>;

/* ── Output ────────────────────────────────────────────────── */

/**
 * Unified adaptive output schema — works for ALL service types.
 * Field name "content" is neutral — the system prompt provides context.
 */
export const AdaptiveOutputSchema = z.object({
  content: z
    .string()
    .min(1)
    .describe(
      "The complete generated text. For support: a customer reply. For documents: the full formal document with all elements (date, salutation, body, closing, signature)."
    ),
  title: z
    .string()
    .min(1)
    .describe("A concise subject line or title for the generated content"),
  sources: z
    .array(z.string())
    .max(3)
    .default([])
    .describe(
      "Up to 3 relevant URLs from web search results, if any were used. Empty array if none."
    ),
});

export type AdaptiveOutput = z.infer<typeof AdaptiveOutputSchema>;
