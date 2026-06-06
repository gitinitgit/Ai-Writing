import { Router } from "express";
import { AcademicRequestSchema } from "./academics.schema";
import { UnifiedOutputSchema } from "../shared/shared.schema";
import { getModel } from "../shared/llm";
import {
  buildAcademicPrompt,
  buildAcademicSystemPrompt,
} from "./academics.prompts";
import type { LanguageCode } from "../shared/languages";

const router = Router();

router.post("/run", async (req, res) => {
  const parsed = AcademicRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    console.error("[Academics] Validation failed:", parsed.error.format());
    return res.status(400).json({ error: "Invalid input", details: parsed.error.format() });
  }

  const { provider, text, subType, language, metadata } = parsed.data;
  const content = text.trim();

  console.log(`[Academics] Provider: ${provider}, SubType: ${subType}`);

  try {
    const model = getModel(provider);
    const prompt = buildAcademicPrompt({
      subType,
      text: content,
      language: language as LanguageCode,
      metadata,
    });
    const systemPrompt = buildAcademicSystemPrompt(subType);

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
      detectedServiceType: "academic_application",
      detectedSubType: subType,
      confidence: 1,
    });
  } catch (err) {
    console.error("Academics agent failed:", err);
    return res.status(500).json({
      error: "Agent failed",
      details: err instanceof Error ? err.message : String(err),
    });
  }
});

export default router;
