import z from "zod";
import { BaseRequestFields } from "../shared/shared.schema";

/* ── Request ───────────────────────────────────────────────── */

export const SupportRequestSchema = z.object({
  ...BaseRequestFields,
  serviceType: z.literal("support").default("support"),
  subType: z.string().min(1).default("ticket_reply"),
});

export type SupportRequest = z.infer<typeof SupportRequestSchema>;

/* ── Output ────────────────────────────────────────────────── */

/**
 * Field name "reply" primes the LLM to produce a customer reply.
 * "sources" allows web-search-backed responses.
 */
export const SupportOutputSchema = z.object({
  reply: z
    .string()
    .min(1)
    .describe("A professional customer support reply to the ticket"),
  subject: z
    .string()
    .optional()
    .default("")
    .describe("A concise email subject line for the reply"),
  sources: z
    .array(z.string().min(1))
    .max(3)
    .describe(
      "Up to 3 URLs from the provided web search results used in the reply"
    ),
});

export type SupportOutput = z.infer<typeof SupportOutputSchema>;
