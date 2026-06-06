import z from "zod";

/* ── Provider ──────────────────────────────────────────────── */

export const ProviderSchema = z.enum(["openai", "gemini"]);
export type Provider = z.infer<typeof ProviderSchema>;

/* ── Language ──────────────────────────────────────────────── */

export const LanguageSchema = z.enum([
  "en",
  "hi",
  "bn",
  "te",
  "mr",
  "ta",
  "gu",
  "kn",
  "ml",
  "pa",
  "od",
  "ur",
]);
export type Language = z.infer<typeof LanguageSchema>;

/* ── Base Request ──────────────────────────────────────────── */

/**
 * The base request fields shared by all role-specific request schemas.
 * Each role extends this with its own serviceType / subType defaults.
 */
export const BaseRequestFields = {
  provider: ProviderSchema,
  language: LanguageSchema.default("en"),
  text: z.string().min(1),
  metadata: z.record(z.string(), z.string()).optional(),
};

/* ── Unified API Response ──────────────────────────────────── */

/**
 * All role routes return this same shape to the client,
 * keeping the frontend response parsing identical everywhere.
 */
export const UnifiedResponseSchema = z.object({
  reply: z.string(),
  subject: z.string().default(""),
  sources: z.array(z.string()).default([]),
  language: z.string().default("en"),
  detectedIntent: z.string().default(""),
  detectedServiceType: z.string().default(""),
  detectedSubType: z.string().default(""),
  confidence: z.number().default(1),
});

export type UnifiedResponse = z.infer<typeof UnifiedResponseSchema>;

/* ── Unified LLM Output Schema ─────────────────────────────── */

/**
 * THE SINGLE OUTPUT SCHEMA for ALL LLM calls across ALL roles.
 *
 * CRITICAL: Field name "content" is intentionally NEUTRAL.
 * - "reply" would prime the LLM toward customer support responses
 * - "document" would prime the LLM toward generic formal letters
 * - "content" is neutral — the system prompt provides all context
 *
 * This was the core bug from the earlier conversation: using different
 * field names per role caused the LLM to generate wrong-tone output.
 */
export const UnifiedOutputSchema = z.object({
  content: z
    .string()
    .min(1)
    .describe(
      "The complete generated text. Write exactly what the user requested — a letter, application, reply, or any document. Include all formal elements appropriate to the document type."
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

export type UnifiedOutput = z.infer<typeof UnifiedOutputSchema>;

