import WritingAgentUi from "@/components/writing/writing-agent-ui";
import { apiPost } from "@/lib/api";
import { SERVICES } from "@/lib/services";
import {
  ResponseSchema,
  type CallAgentPayload,
  type Provider,
  type ResultState,
} from "@/lib/support.types";
import { useState } from "react";

const SERVICE = SERVICES.formal_letter;

export default function Letters() {
  const [provider, setProvider] = useState<Provider>("gemini");
  const [subType, setSubType] = useState(SERVICE.subTypes[0].value);
  const [language, setLanguage] = useState("en");
  const [text, setText] = useState("");
  const [metadata, setMetadata] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ResultState | null>(null);

  function handleMetadataChange(key: string, val: string) {
    setMetadata((prev) => ({ ...prev, [key]: val }));
  }

  async function startAgentRun() {
    setResult(null);
    const trimmed = text.trim();
    if (!trimmed) return;

    const payload: CallAgentPayload = {
      provider,
      serviceType: SERVICE.key,
      subType,
      language,
      text: trimmed,
      metadata,
    };

    setLoading(true);
    const res = await apiPost("/api/letters/run", payload);
    setLoading(false);

    if (!res.ok) {
      console.error("API error:", res);
      return;
    }

    const parsed = ResponseSchema.safeParse(res.data);
    if (!parsed.success) {
      console.error("Zod parse error:", parsed.error);
      return;
    }

    setResult({
      reply: parsed.data.reply,
      subject: parsed.data.subject || "",
      sources: parsed.data.sources,
      detectedIntent: parsed.data.detectedIntent,
      confidence: parsed.data.confidence,
    });
  }

  return (
    <WritingAgentUi
      service={SERVICE}
      provider={provider}
      onProviderChange={setProvider}
      subType={subType}
      onSubTypeChange={setSubType}
      language={language}
      onLanguageChange={setLanguage}
      text={text}
      onTextChange={setText}
      metadata={metadata}
      onMetadataChange={handleMetadataChange}
      loading={loading}
      result={result}
      onAgentRun={startAgentRun}
    />
  );
}
