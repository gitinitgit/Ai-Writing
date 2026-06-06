import { useCallback, useRef, useState } from "react";
import { apiPost } from "@/lib/api";
import { SERVICES } from "@/lib/services";
import { LANGUAGES } from "@/lib/languages";
import {
  ResponseSchema,
  type CallAgentPayload,
  type Provider,
  type ResultState,
} from "@/lib/support.types";

const SERVICE = SERVICES.auto;
const DRAFT_STORAGE_KEY = "smart-compose-draft";
const FEEDBACK_DURATION_MS = 2000;
const OUTLOOK_COMPOSE_URL = "https://outlook.office.com/mail/deeplink/compose";

type FeedbackState = { key: string; message: string } | null;

function extractSubject(reply: string, subject?: string): string {
  if (subject?.trim()) return subject.trim();
  const firstLine = reply
    .split("\n")
    .map((l) => l.trim())
    .find((l) => l.length > 0);
  if (!firstLine) return "AI Generated Document";
  const cleaned = firstLine
    .replace(/^(hi|hello|hey|dear)\b[^,]*,?\s*/i, "")
    .trim();
  if (!cleaned) return "AI Generated Document";
  return cleaned.length > 80 ? cleaned.slice(0, 77) + "…" : cleaned;
}

export default function SmartCompose() {
  const [provider, setProvider] = useState<Provider>("gemini");
  const [language, setLanguage] = useState("en");
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ResultState | null>(null);
  const [feedback, setFeedback] = useState<FeedbackState>(null);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [overrideServiceType, setOverrideServiceType] = useState("auto");
  const feedbackTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showFeedback = useCallback((key: string, message: string) => {
    if (feedbackTimer.current) clearTimeout(feedbackTimer.current);
    setFeedback({ key, message });
    feedbackTimer.current = setTimeout(() => {
      setFeedback(null);
      feedbackTimer.current = null;
    }, FEEDBACK_DURATION_MS);
  }, []);

  async function startAgentRun() {
    setResult(null);
    const trimmed = text.trim();
    if (!trimmed) return;

    const payload: CallAgentPayload = {
      provider,
      serviceType: overrideServiceType,
      subType: "auto",
      language,
      text: trimmed,
    };

    setLoading(true);
    const res = await apiPost("/api/compose/run", payload);
    setLoading(false);

    if (!res.ok) return;

    const parsed = ResponseSchema.safeParse(res.data);
    if (!parsed.success) return;

    setResult({
      reply: parsed.data.reply,
      subject: parsed.data.subject || "",
      sources: parsed.data.sources,
      detectedIntent: parsed.data.detectedIntent,
      confidence: parsed.data.confidence,
    });
  }

  /* ── Action Handlers ─────────────────────────────────────── */

  const handleCopy = useCallback(async () => {
    if (!result?.reply) return;
    try {
      await navigator.clipboard.writeText(result.reply);
      showFeedback("copy", "Copied");
    } catch {
      showFeedback("copy", "Copy failed");
    }
  }, [result, showFeedback]);

  const handleMailto = useCallback(() => {
    if (!result?.reply) return;
    const subject = encodeURIComponent(
      extractSubject(result.reply, result.subject)
    );
    const body = encodeURIComponent(result.reply);
    window.open(`mailto:?subject=${subject}&body=${body}`, "_self");
    showFeedback("mailto", "Opening mail client…");
  }, [result, showFeedback]);

  const handleOutlook = useCallback(() => {
    if (!result?.reply) return;
    const subject = encodeURIComponent(
      extractSubject(result.reply, result.subject)
    );
    const body = encodeURIComponent(result.reply);
    window.open(
      `${OUTLOOK_COMPOSE_URL}?subject=${subject}&body=${body}`,
      "_blank",
      "noopener"
    );
    showFeedback("outlook", "Opening Outlook…");
  }, [result, showFeedback]);

  const handleSaveDraft = useCallback(() => {
    if (!result?.reply) return;
    try {
      const draft = {
        reply: result.reply,
        subject: result.subject,
        sources: result.sources,
        service: "auto",
        savedAt: new Date().toISOString(),
      };
      localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(draft));
      showFeedback("draft", "Draft saved");
    } catch {
      showFeedback("draft", "Save failed");
    }
  }, [result, showFeedback]);

  const actions = [
    { key: "copy", label: "Copy", handler: handleCopy },
    { key: "mailto", label: "Send via Email", handler: handleMailto },
    { key: "outlook", label: "Open in Outlook", handler: handleOutlook },
    { key: "draft", label: "Save as Draft", handler: handleSaveDraft },
  ] as const;

  const selectedLang = LANGUAGES.find((l) => l.code === language);

  return (
    <div className="mx-auto max-w-[1200px] px-6 py-10 md:px-12 lg:px-20">
      {/* Header */}
      <div className="mb-10">
        <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-neutral-400">
          <span className="mr-2">✨</span>
          Smart Compose — Adaptive AI
        </p>
        <h1 className="font-serif-display mt-3 text-4xl font-normal tracking-tight text-neutral-900 md:text-5xl">
          Just tell me what you need
        </h1>
        <p className="mt-2 max-w-lg text-sm text-neutral-500">
          Type anything — a leave request, cover letter, support reply, or any
          formal document. The AI will figure out what you want and write it
          perfectly.
        </p>
      </div>

      <div className="grid gap-10 lg:grid-cols-5">
        {/* ── Left: Input Panel ── */}
        <div className="lg:col-span-2">
          <div className="space-y-5">
            {/* Provider + Language row */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-[11px] font-semibold uppercase tracking-[0.15em] text-neutral-500">
                  AI Model
                </label>
                <select
                  value={provider}
                  onChange={(e) =>
                    setProvider(e.target.value as Provider)
                  }
                  disabled={loading}
                  className="h-11 w-full border border-neutral-200 bg-white px-4 text-sm text-neutral-900 outline-none transition-colors focus:border-neutral-400"
                >
                  <option value="openai">OpenAI</option>
                  <option value="gemini">Gemini</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-[11px] font-semibold uppercase tracking-[0.15em] text-neutral-500">
                  Output Language
                </label>
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  disabled={loading}
                  className="h-11 w-full border border-neutral-200 bg-white px-4 text-sm text-neutral-900 outline-none transition-colors focus:border-neutral-400"
                >
                  {LANGUAGES.map((lang) => (
                    <option key={lang.code} value={lang.code}>
                      {lang.nativeName} — {lang.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Advanced: Service type override (collapsed) */}
            <div>
              <button
                type="button"
                onClick={() => setShowAdvanced(!showAdvanced)}
                className="flex cursor-pointer items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.15em] text-neutral-400 transition-colors hover:text-neutral-600"
              >
                <span
                  className={`inline-block transition-transform duration-200 ${showAdvanced ? "rotate-90" : ""}`}
                >
                  ▸
                </span>
                Advanced Options
              </button>
              {showAdvanced && (
                <div className="mt-3 space-y-2">
                  <label className="text-[11px] font-semibold uppercase tracking-[0.15em] text-neutral-500">
                    Force Document Type (optional)
                  </label>
                  <select
                    value={overrideServiceType}
                    onChange={(e) => setOverrideServiceType(e.target.value)}
                    disabled={loading}
                    className="h-11 w-full border border-neutral-200 bg-white px-4 text-sm text-neutral-900 outline-none transition-colors focus:border-neutral-400"
                  >
                    <option value="auto">🤖 Auto-Detect (Recommended)</option>
                    <option value="support">🎧 Support Reply</option>
                    <option value="job_application">💼 Job Application</option>
                    <option value="academic_application">
                      🎓 Academic Application
                    </option>
                    <option value="formal_letter">✉️ Formal Letter</option>
                  </select>
                </div>
              )}
            </div>

            {/* Main text */}
            <div className="space-y-2">
              <label className="text-[11px] font-semibold uppercase tracking-[0.15em] text-neutral-500">
                {SERVICE.textLabel}
              </label>
              <textarea
                value={text}
                disabled={loading}
                onChange={(e) => setText(e.target.value)}
                placeholder={SERVICE.textPlaceholder}
                className="min-h-[220px] w-full resize-y border border-neutral-200 bg-white px-4 py-3 text-sm leading-relaxed text-neutral-900 placeholder:text-neutral-300 outline-none transition-colors focus:border-neutral-400"
              />
            </div>

            {/* Language indicator */}
            {language !== "en" && selectedLang && (
              <div className="flex items-center gap-2 rounded border border-amber-200 bg-amber-50 px-3 py-2">
                <span className="text-amber-600 text-sm">🌐</span>
                <span className="text-xs text-amber-700">
                  Output will be generated in{" "}
                  <strong>
                    {selectedLang.nativeName} ({selectedLang.name})
                  </strong>
                </span>
              </div>
            )}

            {/* Run button */}
            <button
              onClick={startAgentRun}
              disabled={loading || !text.trim()}
              className="group flex w-full cursor-pointer items-center justify-center gap-2 bg-neutral-900 px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.15em] text-white transition-all duration-300 hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? (
                <>
                  <span className="inline-block h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                  Thinking…
                </>
              ) : (
                <>
                  Generate
                  <span className="inline-block transition-transform duration-300 group-hover:translate-x-0.5">
                    →
                  </span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* ── Right: Results Panel ── */}
        <div className="lg:col-span-3">
          <div className="border border-neutral-200 bg-neutral-50/50 p-6 md:p-8">
            <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-neutral-400">
              Generated Output
            </p>

            {!result ? (
              <div className="mt-8 flex flex-col items-center justify-center py-12 text-center">
                <div className="font-serif-display text-5xl text-neutral-200">
                  ✦
                </div>
                <p className="mt-4 max-w-xs text-sm leading-relaxed text-neutral-400">
                  Nothing yet. Just describe what you need and click "Generate"
                  — the AI will figure out the rest.
                </p>
                <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
                  {[
                    "Leave Application",
                    "Cover Letter",
                    "Support Reply",
                    "Resignation",
                    "Complaint",
                  ].map((example) => (
                    <span
                      key={example}
                      className="inline-block border border-neutral-200 bg-white px-2.5 py-1 text-[10px] font-medium uppercase tracking-wider text-neutral-400"
                    >
                      {example}
                    </span>
                  ))}
                </div>
              </div>
            ) : (
              <div className="mt-6 space-y-8">
                {/* Detected Intent Badge */}
                {result.detectedIntent && (
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-violet-200 bg-violet-50 px-3 py-1.5 text-[11px] font-semibold text-violet-700">
                      <span className="text-xs">🎯</span>
                      Detected: {result.detectedIntent}
                    </span>
                    {result.confidence !== undefined && result.confidence > 0 && (
                      <span className="text-[10px] text-neutral-400">
                        {Math.round(result.confidence * 100)}% confident
                      </span>
                    )}
                  </div>
                )}

                {/* Subject line */}
                {result.subject && (
                  <div>
                    <h3 className="text-[11px] font-semibold uppercase tracking-[0.15em] text-neutral-500">
                      Subject / Title
                    </h3>
                    <p className="mt-2 text-sm font-medium text-neutral-800">
                      {result.subject}
                    </p>
                  </div>
                )}

                {/* Sources */}
                {result.sources.length > 0 && (
                  <div>
                    <h3 className="text-[11px] font-semibold uppercase tracking-[0.15em] text-neutral-500">
                      Sources
                      <span className="ml-2 inline-flex h-5 w-5 items-center justify-center bg-neutral-900 text-[10px] font-bold text-white">
                        {result.sources.length}
                      </span>
                    </h3>
                    <ul className="mt-3 space-y-1.5">
                      {result.sources.map((source, i) => (
                        <li key={i} className="break-all text-sm">
                          <a
                            href={source}
                            target="_blank"
                            rel="noreferrer"
                            className="text-neutral-600 underline decoration-neutral-300 underline-offset-2 transition-colors hover:text-neutral-900 hover:decoration-neutral-900"
                          >
                            {source}
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Generated Content */}
                <div>
                  <h3 className="text-[11px] font-semibold uppercase tracking-[0.15em] text-neutral-500">
                    Generated Document
                  </h3>
                  <div className="mt-3 border-l-2 border-neutral-300 pl-5 text-sm leading-relaxed text-neutral-800">
                    <div className="whitespace-pre-wrap">{result.reply}</div>
                  </div>
                </div>

                {/* ── Action Bar ── */}
                <div
                  className="border-t border-neutral-200 pt-5"
                  role="toolbar"
                  aria-label="Document actions"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    {actions.map(({ key, label, handler }) => {
                      const isActive = feedback?.key === key;
                      return (
                        <button
                          key={key}
                          type="button"
                          onClick={handler}
                          aria-label={label}
                          className="relative cursor-pointer border border-neutral-200 bg-white px-3.5 py-2 text-[11px] font-medium uppercase tracking-[0.12em] text-neutral-500 transition-all duration-200 hover:border-neutral-400 hover:text-neutral-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-400 active:scale-[0.98]"
                        >
                          {isActive ? feedback.message : label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
