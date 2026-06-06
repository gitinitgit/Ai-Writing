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
  "- NEVER refuse to write. ALWAYS produce a complete academic application regardless of input quality.",
  "- If the user's text is vague, infer reasonable defaults from context clues.",
  "- Use placeholders like [Your Name], [Roll Number], [Institution] ONLY when truly impossible to infer.",
  "- If the user provides just a few words like 'admission IIT btech CS', expand that into a full, proper application.",
  "- Write in a formal, persuasive academic tone.",
  "- DO NOT ask questions, request clarifications, or explain what information is missing. Just write.",
].join("\n");

/* ── System Prompt ─────────────────────────────────────────── */

export function buildAcademicSystemPrompt(subType: string): string {
  const label = subType.replace(/_/g, " ");
  return [
    `You are a professional academic ${label} writer.`,
    `Your task is to generate the complete text of an academic ${label} based on the student's background.`,
    "Write as the student in first person. Never introduce yourself. Never explain what you can do.",
    "Never ask for clarifications or say information is missing — just produce the application.",
    "If the student's input is vague or informal, infer the intent and write a complete, formal academic application.",
    "Only output the application content — no meta-commentary, no preamble, no explanations.",
  ].join(" ");
}

/* ── User Prompt ───────────────────────────────────────────── */

export function buildAcademicPrompt(args: {
  subType: string;
  text: string;
  language: LanguageCode;
  metadata?: Record<string, string>;
}): string {
  const subTypeLabel = args.subType.replace(/_/g, " ");

  return [
    `You are a professional academic ${subTypeLabel} writer.`,
    `Write a complete, compelling ${subTypeLabel} based on the student's background and details below.`,
    "",
    "CRITICAL RULES:",
    "- You are writing this application AS the student (first person). You are NOT replying to anyone.",
    "- DO NOT say 'Thank you for your inquiry', 'We have reviewed your profile', or anything similar.",
    "- DO NOT acknowledge the instructions — just write the application directly.",
    "- Write in a formal, persuasive academic tone.",
    "- Highlight academic achievements, research interests, extracurriculars, and motivation.",
    "- Structure it with: Greeting, Introduction, Academic Background, Motivation/Goals, Conclusion, Sign-off.",
    "- Include proper greeting (e.g. 'Dear Admissions Committee,') and sign-off.",
    "- If personal details are missing, use placeholders like [Your Name], [Roll Number], etc.",
    "",
    VAGUE_INPUT_RULES,
    "",
    getLangInstruction(args.language),
    metaBlock(args.metadata),
    "",
    "Student's background and details (base the application content on this):",
    args.text,
  ].join("\n");
}
