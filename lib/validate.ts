import type { RepurposedOutput } from "@/types/repurpose";

export interface ValidationResult {
  output?: RepurposedOutput;
  /** Structural problems: the response can't be used. */
  hard: string[];
  /** Style-limit problems (length limits): usable, but worth one retry. */
  soft: string[];
}

const isStr = (v: unknown): v is string =>
  typeof v === "string" && v.trim().length > 0;
const isArr = (v: unknown): v is unknown[] => Array.isArray(v) && v.length > 0;
const words = (s: string) => s.trim().split(/\s+/).length;

export function parseJson(text: string): unknown {
  const clean = text.replace(/^```(?:json)?\s*/i, "").replace(/```\s*$/, "").trim();
  return JSON.parse(clean);
}

export function validateOutput(raw: unknown): ValidationResult {
  const hard: string[] = [];
  const soft: string[] = [];
  const o = raw as any;

  if (!o || typeof o !== "object") {
    return { hard: ["Response is not a JSON object"], soft };
  }

  const m = o.metadata;
  if (!m || !isStr(m.detected_tone) || !isStr(m.core_topic) || !isStr(m.target_audience))
    hard.push("metadata is missing or incomplete");

  if (!isArr(o.twitter_thread)) hard.push("twitter_thread is empty or missing");
  else
    o.twitter_thread.forEach((t: { content?: unknown }, i: number) => {
      if (!isStr(t?.content)) hard.push(`tweet ${i + 1} has no content`);
      else if (t.content.length > 280)
        soft.push(`tweet ${i + 1} is ${t.content.length} characters (max 280)`);
    });

  const l = o.linkedin_post;
  if (!l || !isStr(l.hook) || !isStr(l.body) || !isStr(l.cta))
    hard.push("linkedin_post is missing hook, body or cta");

  const n = o.newsletter_edition;
  if (
    !n ||
    !isArr(n.subject_lines) ||
    !isStr(n.preview_text) ||
    !isStr(n.body_markdown)
  )
    hard.push("newsletter_edition is incomplete");

  const v = o.short_video_script;
  if (!v || !isStr(v.title) || typeof v.estimated_duration_seconds !== "number" || !isArr(v.script_segments))
    hard.push("short_video_script is incomplete");
  else {
    v.script_segments.forEach(
      (s: { timestamp?: unknown; visual_cue?: unknown; spoken_audio?: unknown }, i: number) => {
        if (!isStr(s?.timestamp) || !isStr(s?.visual_cue) || !isStr(s?.spoken_audio))
          hard.push(`video segment ${i + 1} is incomplete`);
      }
    );
    if (v.estimated_duration_seconds < 45 || v.estimated_duration_seconds > 60)
      soft.push("video duration should be between 45 and 60 seconds");
  }

  if (!isArr(o.carousel_slides)) hard.push("carousel_slides is empty or missing");
  else
    o.carousel_slides.forEach((s: { headline?: unknown; subtext?: unknown }, i: number) => {
      if (!isStr(s?.headline) || !isStr(s?.subtext)) hard.push(`slide ${i + 1} is incomplete`);
      else {
        if (words(s.headline) > 6) soft.push(`slide ${i + 1} headline exceeds 6 words`);
        if (words(s.subtext) > 15) soft.push(`slide ${i + 1} subtext exceeds 15 words`);
      }
    });

  if (hard.length) return { hard, soft };

  const output: RepurposedOutput = {
    metadata: o.metadata,
    twitter_thread: o.twitter_thread.map((t: { content: string }, i: number) => ({
      tweet_number: i + 1,
      content: t.content,
    })),
    linkedin_post: o.linkedin_post,
    newsletter_edition: o.newsletter_edition,
    short_video_script: o.short_video_script,
    carousel_slides: o.carousel_slides.map(
      (s: { headline: string; subtext: string }, i: number) => ({
        slide_number: i + 1,
        headline: s.headline,
        subtext: s.subtext,
      })
    ),
  };
  return { output, hard, soft };
}
