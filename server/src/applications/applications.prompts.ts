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
  "- NEVER refuse to write. ALWAYS produce a complete application regardless of input quality.",
  "- If the user's text is vague, infer reasonable defaults from context clues.",
  "- Use placeholders like [Your Name], [Company Name] ONLY when truly impossible to infer.",
  "- If the user provides just a few words like 'cover letter google swe', expand that into a full, professional application.",
  "- Write in a persuasive, professional tone appropriate for job applications.",
  "- DO NOT ask questions, request clarifications, or explain what information is missing. Just write.",
].join("\n");

/* ── System Prompt ─────────────────────────────────────────── */

export function buildApplicationSystemPrompt(subType: string): string {
  const label = subType.replace(/_/g, " ");
  return [
    `You are a professional ${label} writer.`,
    `Your task is to generate the complete text of a ${label} based on the user's qualifications and context.`,
    "Write as the user in first person. Never introduce yourself. Never explain what you can do.",
    "Never ask for clarifications or say information is missing — just produce the application.",
    "If the user's input is vague or informal, infer the intent and write a compelling, professional application.",
    "Only output the application content — no meta-commentary, no preamble, no explanations.",
  ].join(" ");
}

/* ── User Prompt ───────────────────────────────────────────── */

export function buildApplicationPrompt(args: {
  subType: string;
  text: string;
  language: LanguageCode;
  metadata?: Record<string, string>;
}): string {
  const subTypeLabel = args.subType.replace(/_/g, " ");

  return [
    `You are a professional ${subTypeLabel} writer.`,
    `Write a complete, compelling ${subTypeLabel} based on the user's qualifications and context below.`,
    "",
    "CRITICAL RULES:",
    "- You are writing this application AS the user (first person). You are NOT replying to anyone.",
    "- DO NOT say 'Thank you for reaching out', 'We received your application', or anything similar.",
    "- DO NOT acknowledge the instructions — just write the application directly.",
    "- Write in a professional, persuasive tone appropriate for the application type.",
    "- Highlight relevant qualifications, skills, and motivation based on the context provided.",
    "- Keep it well-structured with clear paragraphs.",
    "- Include a proper greeting (e.g. 'Dear Hiring Manager,') and sign-off (e.g. 'Sincerely, [Your Name]').",
    "- If personal details are missing, use placeholders like [Your Name], [Your Address], etc.",
    "",
    VAGUE_INPUT_RULES,
    "",
    getLangInstruction(args.language),
    metaBlock(args.metadata),
    "",
    "User's qualifications and context (base the application content on this):",
    args.text,
  ].join("\n");
}
