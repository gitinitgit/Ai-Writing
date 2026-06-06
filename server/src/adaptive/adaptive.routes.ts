import { Router } from "express";
import { AdaptiveRequestSchema } from "./adaptive.schema";
import { UnifiedOutputSchema } from "../shared/shared.schema";
import { classifyIntent } from "./intent-classifier";
import { getModel } from "../shared/llm";
import type { LanguageCode } from "../shared/languages";

// Import prompt builders from all roles
import { buildSupportPrompt, buildSupportSystemPrompt } from "../support/support.prompts";
import { buildLetterPrompt, buildLetterSystemPrompt } from "../letters/letters.prompts";
import { buildApplicationPrompt, buildApplicationSystemPrompt } from "../applications/applications.prompts";
import { buildAcademicPrompt, buildAcademicSystemPrompt } from "../academics/academics.prompts";

// Web search (only for support mode)
import { TavilyResult, tavilySearch } from "../support/tavily";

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

/* ── Prompt Router ─────────────────────────────────────────── */

function buildPromptForIntent(args: {
  serviceType: string;
  subType: string;
  text: string;
  language: LanguageCode;
  metadata?: Record<string, string>;
  searchResults: TavilyResult[];
}): string {
  switch (args.serviceType) {
    case "support":
      return buildSupportPrompt({
        text: args.text,
        language: args.language,
        searchResults: args.searchResults,
      });
    case "formal_letter":
      return buildLetterPrompt({
        subType: args.subType,
        text: args.text,
        language: args.language,
        metadata: args.metadata,
      });
    case "job_application":
      return buildApplicationPrompt({
        subType: args.subType,
        text: args.text,
        language: args.language,
        metadata: args.metadata,
      });
    case "academic_application":
      return buildAcademicPrompt({
        subType: args.subType,
        text: args.text,
        language: args.language,
        metadata: args.metadata,
      });
    default:
      return buildLetterPrompt({
        subType: args.subType || "document",
        text: args.text,
        language: args.language,
        metadata: args.metadata,
      });
  }
}

function buildSystemPromptForIntent(serviceType: string, subType: string): string {
  switch (serviceType) {
    case "support":
      return buildSupportSystemPrompt();
    case "formal_letter":
      return buildLetterSystemPrompt(subType);
    case "job_application":
      return buildApplicationSystemPrompt(subType);
    case "academic_application":
      return buildAcademicSystemPrompt(subType);
    default:
      return buildLetterSystemPrompt(subType || "document");
  }
}

/* ── Route ─────────────────────────────────────────────────── */

router.post("/run", async (req, res) => {
  const parsed = AdaptiveRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: "Invalid input" });
  }

  const { provider, text, serviceType, subType, language, metadata } =
    parsed.data;
  const ticket = text.trim();

  /* ── Intent Classification ────────────────────────────────── */

  const needsClassification = serviceType === "auto" || subType === "auto";

  const intent = needsClassification
    ? classifyIntent(
        ticket,
        serviceType !== "auto" ? serviceType : undefined,
        subType !== "auto" ? subType : undefined
      )
    : {
        serviceType,
        subType,
        confidence: 1,
        label: subType
          .replace(/_/g, " ")
          .replace(/\b\w/g, (c) => c.toUpperCase()),
      };

  const resolvedServiceType =
    serviceType !== "auto" ? serviceType : intent.serviceType;
  const resolvedSubType =
    subType !== "auto" ? subType : intent.subType;
  const isSupport = resolvedServiceType === "support";

  console.log(
    `[Adaptive] Provider: ${provider}, Resolved: ${resolvedServiceType}/${resolvedSubType}, ` +
      `Intent: ${intent.label} (confidence: ${intent.confidence.toFixed(2)})`
  );

  /* ── Web Search (support mode only) ───────────────────────── */

  const doWebSearch = isSupport && shouldWebSearch(ticket);
  let searchResults: TavilyResult[] = [];
  try {
    if (doWebSearch) {
      searchResults = await tavilySearch({ query: ticket.slice(0, 200) });
    }
  } catch {
    searchResults = [];
  }

  /* ── LLM Call ─────────────────────────────────────────────── */

  try {
    const model = getModel(provider);

    const prompt = buildPromptForIntent({
      serviceType: resolvedServiceType,
      subType: resolvedSubType,
      text: ticket,
      language: language as LanguageCode,
      metadata,
      searchResults,
    });

    const systemPrompt = buildSystemPromptForIntent(
      resolvedServiceType,
      resolvedSubType
    );

    const structuredModel = model.withStructuredOutput(UnifiedOutputSchema);
    const out = await structuredModel.invoke([
      { role: "system", content: systemPrompt },
      { role: "user", content: prompt },
    ]);

    const draft = UnifiedOutputSchema.parse(out);

    // Process sources
    let sources = uniq(draft.sources).filter(isHttpUrl).slice(0, 3);
    if (isSupport && searchResults.length > 0) {
      const allowed = searchResults.map((r) => r.url).filter(isHttpUrl);
      sources = sources.filter((s) => allowed.includes(s));
    } else if (!isSupport) {
      sources = [];
    }

    return res.json({
      reply: draft.content,
      subject: draft.title || "",
      sources,
      language,
      detectedIntent: intent.label,
      detectedServiceType: resolvedServiceType,
      detectedSubType: resolvedSubType,
      confidence: intent.confidence,
    });
  } catch (err) {
    console.error("Adaptive agent failed:", err);
    return res.status(500).json({
      error: "Agent failed",
      details: err instanceof Error ? err.message : String(err),
    });
  }
});

export default router;
