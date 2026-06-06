import { Router } from "express";
import { ApplicationRequestSchema } from "./applications.schema";
import { UnifiedOutputSchema } from "../shared/shared.schema";
import { getModel } from "../shared/llm";
import {
  buildApplicationPrompt,
  buildApplicationSystemPrompt,
} from "./applications.prompts";
import type { LanguageCode } from "../shared/languages";

const router = Router();

router.post("/run", async (req, res) => {
  const parsed = ApplicationRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    console.error("[Applications] Validation failed:", parsed.error.format());
    return res.status(400).json({ error: "Invalid input", details: parsed.error.format() });
  }

  const { provider, text, subType, language, metadata } = parsed.data;
  const content = text.trim();

  console.log(`[Applications] Provider: ${provider}, SubType: ${subType}`);

  try {
    const model = getModel(provider);
    const prompt = buildApplicationPrompt({
      subType,
      text: content,
      language: language as LanguageCode,
      metadata,
    });
    const systemPrompt = buildApplicationSystemPrompt(subType);

    // Use UnifiedOutputSchema — same schema for ALL roles
    const structuredModel = model.withStructuredOutput(UnifiedOutputSchema);
    const out = await structuredModel.invoke([
      { role: "system", content: systemPrompt },
      { role: "user", content: prompt },
    ]);

    const draft = UnifiedOutputSchema.parse(out);

    return res.json({
      reply: draft.content,
      subject: draft.title || "",
      sources: [],
      language,
      detectedIntent: subType
        .replace(/_/g, " ")
        .replace(/\b\w/g, (c) => c.toUpperCase()),
      detectedServiceType: "job_application",
      detectedSubType: subType,
      confidence: 1,
    });
  } catch (err) {
    console.error("Applications agent failed:", err);
    return res.status(500).json({
      error: "Agent failed",
      details: err instanceof Error ? err.message : String(err),
    });
  }
});

export default router;
