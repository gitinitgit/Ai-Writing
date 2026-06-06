import { z } from "zod";

export const ResponseSchema = z.object({
  reply: z.string(),
  subject: z.string().optional().default(""),
  sources: z.array(z.string()).default([]),
  language: z.string().optional().default("en"),
  detectedIntent: z.string().optional().default(""),
  detectedServiceType: z.string().optional().default(""),
  detectedSubType: z.string().optional().default(""),
  confidence: z.number().optional().default(0),
});

export type SupportResponse = z.infer<typeof ResponseSchema>;

export type Provider = "openai" | "gemini";

export type ResultState = {
  reply: string;
  subject: string;
  sources: string[];
  detectedIntent?: string;
  confidence?: number;
};

export type CallAgentPayload = {
  provider: Provider;
  serviceType: string;
  subType: string;
  language: string;
  text: string;
  metadata?: Record<string, string>;
};
