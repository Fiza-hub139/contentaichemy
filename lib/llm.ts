import { GoogleGenerativeAI } from "@google/generative-ai";
import { getEnv } from "./env";
import { outputSchema } from "./prompt";

/**
 * All LLM calls live in this file. To switch to OpenAI later,
 * only these two functions need to change.
 */

function getModel(config: {
  systemInstruction: string;
  json: boolean;
  temperature: number;
}) {
  const env = getEnv();
  const genAI = new GoogleGenerativeAI(env.GEMINI_API_KEY);
  return genAI.getGenerativeModel({
    model: env.GEMINI_MODEL,
    systemInstruction: config.systemInstruction,
    generationConfig: {
      temperature: config.temperature,
      ...(config.json
        ? { responseMimeType: "application/json", responseSchema: outputSchema }
        : {}),
    },
  });
}

/** Returns the raw JSON string produced by the model. */
export async function generateStructured(
  systemPrompt: string,
  userPrompt: string
): Promise<string> {
  const model = getModel({ systemInstruction: systemPrompt, json: true, temperature: 0.7 });
  const res = await model.generateContent(userPrompt);
  return res.response.text();
}

/** Plain-text generation, used to condense long chunks. */
export async function generateNotes(
  systemPrompt: string,
  userPrompt: string
): Promise<string> {
  const model = getModel({ systemInstruction: systemPrompt, json: false, temperature: 0.2 });
  const res = await model.generateContent(userPrompt);
  return res.response.text();
}

export function isRateLimitError(err: unknown): boolean {
  const e = err as { status?: number; message?: string };
  return (
    e?.status === 429 ||
    /429|quota|rate limit|RESOURCE_EXHAUSTED/i.test(e?.message ?? "")
  );
}
