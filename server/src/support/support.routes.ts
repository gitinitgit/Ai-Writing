import { Router } from "express";
import { SupportRequestSchema } from "./support.schema";
import { UnifiedOutputSchema } from "../shared/shared.schema";
import { TavilyResult, tavilySearch } from "./tavily";
import { getModel } from "../shared/llm";
import { buildSupportPrompt, buildSupportSystemPrompt } from "./support.prompts";
import type { LanguageCode } from "../shared/languages";

const router = Router();

/* ── Helpers ───────────────────────────────────────────────── */

function shouldWebSearch(ticket: string) {
  const t = ticket.toLowerCase();
  if (/\b(non-?docs?|no\s+docs?)\b/.test(t)) return false;
  const technicalSignals =
    /\b(docs?|documentation|oauth|oidc|redirect_uri|callback|webhook|signature|hmac|idempotenc(y|e)|integration|sdk|api|sso|saml|okta|scim)\b/;
  return technicalSignals.test(t);
}

function uniq(arr: string[]) {
  return Array.from(new Set(arr));
}

function isHttpUrl(input: string) {
  try {
    const check = new URL(input);
    return check.protocol === "http:" || check.protocol === "https:";
  } catch {
    return false;
  }
}

/* ── Route ─────────────────────────────────────────────────── */

router.post("/run", async (req, res) => {
  const parsed = SupportRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: "Invalid input" });
  }

  const { provider, text, language } = parsed.data;
  const ticket = text.trim();

  console.log(`[Support] Provider: ${provider}`);

  // Web search
  const doWebSearch = shouldWebSearch(ticket);
  let searchResults: TavilyResult[] = [];
  try {
    if (doWebSearch) {
      searchResults = await tavilySearch({ query: ticket.slice(0, 200) });
    }
  } catch {
    searchResults = [];
  }

  try {
    const model = getModel(provider);
    const prompt = buildSupportPrompt({
      text: ticket,
      language: language as LanguageCode,
      searchResults,
    });
    const systemPrompt = buildSupportSystemPrompt();

    // Use UnifiedOutputSchema — same schema for ALL roles
    const structuredModel = model.withStructuredOutput(UnifiedOutputSchema);
    const out = await structuredModel.invoke([
      { role: "system", content: systemPrompt },
      { role: "user", content: prompt },
    ]);

    const draft = UnifiedOutputSchema.parse(out);

    let sources = uniq(draft.sources).filter(isHttpUrl).slice(0, 3);
    if (searchResults.length > 0) {
      const allowed = searchResults.map((r) => r.url).filter(isHttpUrl);
      sources = sources.filter((s) => allowed.includes(s));
    }

    return res.json({
      reply: draft.content,
      subject: draft.title || "",
      sources,
      language,
      detectedIntent: "Customer Support Reply",
      detectedServiceType: "support",
      detectedSubType: "ticket_reply",
      confidence: 1,
    });
  } catch (err) {
    console.error("Support agent failed:", err);
    return res.status(500).json({
      error: "Agent failed",
      details: err instanceof Error ? err.message : String(err),
    });
  }
});

export default router;
