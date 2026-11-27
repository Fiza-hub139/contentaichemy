import { YoutubeTranscript } from "youtube-transcript";
import { extractVideoId } from "./youtube-url";

export { extractVideoId };

export class TranscriptError extends Error {
  constructor(
    public code: "TRANSCRIPT_UNAVAILABLE" | "RATE_LIMITED",
    message: string
  ) {
    super(message);
    this.name = "TranscriptError";
  }
}

function decodeEntities(s: string): string {
  return s
    .replace(/&amp;/g, "&")
    .replace(/&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&#(\d+);/g, (_, n: string) => String.fromCharCode(Number(n)));
}

export async function fetchTranscript(videoId: string): Promise<string> {
  try {
    const items = await YoutubeTranscript.fetchTranscript(videoId);
    const text = items
      .map((i) => decodeEntities(i.text))
      .join(" ")
      .replace(/\s+/g, " ")
      .trim();

    if (!text) {
      throw new TranscriptError(
        "TRANSCRIPT_UNAVAILABLE",
        "This video returned an empty transcript. Try the 'Paste Raw Text' tab instead."
      );
    }
    return text;
  } catch (err) {
    if (err instanceof TranscriptError) throw err;
    const msg = err instanceof Error ? err.message : String(err);

    if (/too many requests|captcha|429/i.test(msg)) {
      throw new TranscriptError(
        "RATE_LIMITED",
        "YouTube is temporarily blocking transcript requests. Please wait a bit or paste the text manually."
      );
    }
    if (/disabled/i.test(msg)) {
      throw new TranscriptError(
        "TRANSCRIPT_UNAVAILABLE",
        "Couldn't read captions for this video (captions may be off, or YouTube is blocking the server). Paste the text manually instead."
      );
    }
    if (/no longer available|unavailable|private/i.test(msg)) {
      throw new TranscriptError(
        "TRANSCRIPT_UNAVAILABLE",
        "This video is unavailable or private."
      );
    }
    throw new TranscriptError(
      "TRANSCRIPT_UNAVAILABLE",
      "Couldn't fetch a transcript for this video. Try the 'Paste Raw Text' tab instead."
    );
  }
}
