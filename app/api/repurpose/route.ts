import { NextResponse } from "next/server";
import { getEnv } from "@/lib/env";
import { extractVideoId, fetchTranscript, TranscriptError } from "@/lib/youtube";
import { condense } from "@/lib/condense";
import { SYSTEM_PROMPT, buildUserPrompt } from "@/lib/prompt";
import { generateStructured, isRateLimitError } from "@/lib/llm";
import { parseJson, validateOutput } from "@/lib/validate";
import type {
  RepurposeErrorCode,
  RepurposeErrorResponse,
  RepurposeRequest,
  RepurposedOutput,
  Tone,
} from "@/types/repurpose";

export const runtime = "nodejs";
export const maxDuration = 60;

const MIN_CHARS = 100;
const MAX_RAW_CHARS = 600_000;
const TONES: Tone[] = ["auto", "witty", "professional", "storytelling"];

function fail(error: RepurposeErrorCode, message: string, status: number) {
  const body: RepurposeErrorResponse = { error: error, message };
  return NextResponse.json(body, { status });
}

export async function POST(req: Request) {
  // 1. Parse + validate request body
  let body: Partial<RepurposeRequest>;
  try {
    body = await req.json();
  } catch {
    return fail("INVALID_INPUT", "Request body must be valid JSON.", 400);
  }

  const { inputType, content, tone, audience } = body;

  if (inputType !== "youtube" && inputType !== "text") {
    return fail("INVALID_INPUT", "inputType must be 'youtube' or 'text'.", 400);
  }
  if (typeof content !== "string" || !content.trim()) {
    return fail("INVALID_INPUT", "Please provide some content.", 400);
  }
  if (tone !== undefined && !TONES.includes(tone)) {
    return fail("INVALID_INPUT", "Unknown tone.", 400);
  }

  // 2. Make sure the server is configured
  let env: ReturnType<typeof getEnv>;
  try {
    env = getEnv();
  } catch (e) {
    return fail("SERVER_ERROR", (e as Error).message, 500);
  }

  // 3. Get the source text
  let source = content.trim();

  if (inputType === "youtube") {
    const videoId = extractVideoId(source);
    if (!videoId) {
      return fail("INVALID_YOUTUBE_URL", "That doesn't look like a valid YouTube link.", 400);
    }
    try {
      source = await fetchTranscript(videoId);
    } catch (e) {
      if (e instanceof TranscriptError) {
        return fail(e.code, e.message, e.code === "RATE_LIMITED" ? 429 : 422);
      }
      return fail("TRANSCRIPT_UNAVAILABLE", "Couldn't fetch the transcript.", 422);
    }
  }

  if (source.length < MIN_CHARS) {
    return fail(
      "INVALID_INPUT",
      `Content is too short. Please provide at least ${MIN_CHARS} characters.`,
      400
    );
  }
  if (source.length > MAX_RAW_CHARS) {
    return fail("INVALID_INPUT", "Content is too long (over 600,000 characters).", 400);
  }

  // 4. Generate (condense very long input first, then one retry if the output is off-spec)
  try {
    const { text: prepared } = await condense(source, env.MAX_INPUT_CHARS);
    const userPrompt = buildUserPrompt(prepared, tone, audience);

    let output: RepurposedOutput | undefined;
    let feedback = "";

    for (let attempt = 0; attempt < 2; attempt++) {
      const prompt = feedback
        ? `${userPrompt}\n\nYour previous answer had these problems. Fix them: ${feedback}`
        : userPrompt;

      const raw = await generateStructured(SYSTEM_PROMPT, prompt);

      let parsed: unknown;
      try {
        parsed = parseJson(raw);
      } catch {
        feedback = "The response was not valid JSON.";
        continue;
      }

      const result = validateOutput(parsed);
      if (result.hard.length) {
        feedback = result.hard.join("; ");
        continue;
      }
      output = result.output;
      if (!result.soft.length) break; // perfect
      feedback = result.soft.join("; "); // usable, but try once more for a cleaner result
    }

    if (!output) {
      return fail(
        "LLM_INVALID_JSON",
        "The AI returned an unusable response. Please try again.",
        502
      );
    }
    return NextResponse.json(output);
  } catch (err) {
    if (isRateLimitError(err)) {
      return fail("RATE_LIMITED", "Rate limit reached. Please wait a moment and try again.", 429);
    }
    console.error("[repurpose] error:", err);
    return fail("SERVER_ERROR", "Something went wrong while generating content.", 500);
  }
}
