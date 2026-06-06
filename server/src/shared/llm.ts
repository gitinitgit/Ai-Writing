import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { ChatOpenAI } from "@langchain/openai";
import type { Provider } from "./shared.schema";

/**
 * Shared LLM model factory — returns the right model instance
 * based on the provider enum. Used by all role route handlers.
 */
export function getModel(provider: Provider) {
  if (provider === "openai") {
    return new ChatOpenAI({
      model: "gpt-4o-mini",
    });
  } else {
    return new ChatGoogleGenerativeAI({
      model: "gemini-2.5-flash",
      apiKey: process.env.GOOGLE_API_KEY,
    });
  }
}
