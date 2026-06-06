import { LANGUAGES, type LanguageCode } from "../shared/languages";
import type { TavilyResult } from "./tavily";

/* ── Helpers ───────────────────────────────────────────────── */

function formatSearchResults(results: TavilyResult[]) {
  if (!results.length) return "none";
  return results
    .map((res, index) => {
      const snip = res.snippet?.trim() ? res.snippet.trim() : "no snippet";
      return `#${index + 1} ${res.title}\n${res.url}\n${snip}`;
    })
    .join("\n\n");
}

function getLangInstruction(lang: LanguageCode): string {
  return LANGUAGES[lang]?.instruction ?? LANGUAGES.en.instruction;
}

/* ── System Prompt ─────────────────────────────────────────── */

export function buildSupportSystemPrompt(): string {
  return [
    "You are a professional B2B customer support representative.",
    "Help the user with their inquiry. Be polite, professional, and concise.",
    "Write a customer-ready reply to the ticket or inquiry.",
    "If web search results are provided, reference them where relevant and include source URLs.",
  ].join(" ");
}

/* ── User Prompt ───────────────────────────────────────────── */

export function buildSupportPrompt(args: {
  text: string;
  language: LanguageCode;
  searchResults: TavilyResult[];
}): string {
  const hasSearch = args.searchResults.length > 0;

  return [
    "You are a B2B support desk agent.",
    "Write a customer-ready reply to the ticket provided.",
    "",
    getLangInstruction(args.language),
    "",
    "Rules:",
    "- Be polite, clear, short paragraphs.",
    "- Ask for missing info if needed.",
    "- Do NOT make strong promises (no guarantees).",
    "- Generate a concise subject line.",
    hasSearch
      ? "- If you used any webSearch result, include 1–3 source URLs FROM the provided webSearch results."
      : "- Do not include any sources.",
    "",
    "webSearch results:",
    formatSearchResults(args.searchResults),
    "",
    "Ticket:",
    args.text,
  ].join("\n");
}
