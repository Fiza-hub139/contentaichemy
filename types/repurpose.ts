export type InputType = "youtube" | "text";

export type Tone = "auto" | "witty" | "professional" | "storytelling";

export interface RepurposeRequest {
  inputType: InputType;
  content: string;
  tone?: Tone;
  audience?: string;
}

export interface RepurposedOutput {
  metadata: {
    detected_tone: string;
    core_topic: string;
    target_audience: string;
  };
  twitter_thread: { tweet_number: number; content: string }[];
  linkedin_post: { hook: string; body: string; cta: string };
  newsletter_edition: {
    subject_lines: string[];
    preview_text: string;
    body_markdown: string;
  };
  short_video_script: {
    title: string;
    estimated_duration_seconds: number;
    script_segments: {
      timestamp: string;
      visual_cue: string;
      spoken_audio: string;
    }[];
  };
  carousel_slides: {
    slide_number: number;
    headline: string;
    subtext: string;
  }[];
}

/** Stable error codes so the UI can map each one to a specific toast. */
export type RepurposeErrorCode =
  | "INVALID_INPUT"
  | "INVALID_YOUTUBE_URL"
  | "TRANSCRIPT_UNAVAILABLE"
  | "RATE_LIMITED"
  | "LLM_INVALID_JSON"
  | "SERVER_ERROR";

export interface RepurposeErrorResponse {
  error: RepurposeErrorCode;
  message: string;
}

export type RepurposeResponse = RepurposedOutput | RepurposeErrorResponse;

/** Shape stored in localStorage (Phase 4). */
export interface HistoryItem {
  id: string;
  createdAt: number;
  title: string;
  inputType: InputType;
  output: RepurposedOutput;
}

export const isErrorResponse = (r: RepurposeResponse): r is RepurposeErrorResponse =>
  "error" in r;
