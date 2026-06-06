import { LANGUAGES, type LanguageCode } from "../shared/languages";

/* ── Helpers ───────────────────────────────────────────────── */

function getLangInstruction(lang: LanguageCode): string {
  return LANGUAGES[lang]?.instruction ?? LANGUAGES.en.instruction;
}

function metaBlock(metadata?: Record<string, string>): string {
  if (!metadata || Object.keys(metadata).length === 0) return "";
  const lines = Object.entries(metadata)
    .filter(([, v]) => v?.trim())
    .map(([k, v]) => `- ${k}: ${v.trim()}`);
  if (!lines.length) return "";
  return "\nAdditional Details:\n" + lines.join("\n");
}

const VAGUE_INPUT_RULES = [
  "- The user may have explained their request informally, incompletely, or with grammatical errors.",
  "- NEVER refuse to write. ALWAYS produce a complete letter regardless of input quality.",
  "- If the user's text is vague, infer reasonable defaults from context clues.",
  "- Use placeholders like [Your Name], [Date], [Recipient Name] ONLY when truly impossible to infer.",
  "- If the user provides just a few words like 'leave 3 days sick', expand that into a full, proper letter.",
  "- Match the tone and formality to the letter type — always formal and respectful.",
  "- DO NOT ask questions, request clarifications, or explain what information is missing. Just write.",
].join("\n");

/* ── System Prompt ─────────────────────────────────────────── */

export function buildLetterSystemPrompt(subType: string): string {
  const label = subType.replace(/_/g, " ");
  return [
    `You are a professional ${label} writer.`,
    `Your task is to generate the complete text of a ${label} based on the user's requirements.`,
    "Write as the user in first person. Never introduce yourself. Never explain what you can do.",
    "Never ask for clarifications or say information is missing — just produce the letter.",
    "If the user's input is vague or informal, infer the intent and write a complete, formal letter.",
    "Only output the letter content — no meta-commentary, no preamble, no explanations.",
  ].join(" ");
}

/* ── User Prompt ───────────────────────────────────────────── */

export function buildLetterPrompt(args: {
  subType: string;
  text: string;
  language: LanguageCode;
  metadata?: Record<string, string>;
}): string {
  const subTypeLabel = args.subType.replace(/_/g, " ");

  return [
    `You are a professional ${subTypeLabel} writer.`,
    `Write a complete, formal ${subTypeLabel} based on the user's requirements below.`,
    "",
    "CRITICAL RULES:",
    "- You are writing this document AS the user (first person). You are NOT replying to anyone.",
    "- DO NOT say 'Thank you for reaching out', 'We received your request', or anything similar.",
    "- DO NOT acknowledge the instructions — just write the document directly.",
    "- If the user wants a sick leave, write: 'Dear [Name], I am writing to request leave...' etc.",
    "- Include ALL formal letter elements: Date, To/From addresses, Salutation, Body, Closing, Signature.",
    "- If sender or recipient names are missing, use placeholders like [Your Name] or [Recipient Name].",
    "- Be respectful, professional, and concise.",
    "",
    VAGUE_INPUT_RULES,
    "",
    getLangInstruction(args.language),
    metaBlock(args.metadata),
    "",
    "User's requirements (base the document content on this):",
    args.text,
  ].join("\n");
}
