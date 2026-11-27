export function getEnv() {
  const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
  if (!GEMINI_API_KEY) {
    throw new Error("Missing GEMINI_API_KEY. Copy .env.example to .env.local and set it.");
  }
  return {
    GEMINI_API_KEY,
    GEMINI_MODEL: process.env.GEMINI_MODEL ?? "gemini-2.5-flash",
    MAX_INPUT_CHARS: Number(process.env.MAX_INPUT_CHARS ?? 120000),
  };
}
