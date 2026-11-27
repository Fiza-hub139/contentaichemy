import type { Tone } from "@/types/repurpose";

export const TONE_OPTIONS: { value: Tone; label: string }[] = [
  { value: "auto", label: "Auto-detect" },
  { value: "witty", label: "Witty" },
  { value: "professional", label: "Professional" },
  { value: "storytelling", label: "Storytelling" },
];

export const AUDIENCE_OPTIONS: { value: string; label: string }[] = [
  { value: "auto", label: "Auto-detect" },
  { value: "General audience", label: "General audience" },
  { value: "Founders and startup operators", label: "Founders & startups" },
  { value: "Marketers and growth teams", label: "Marketers" },
  { value: "Software developers", label: "Developers" },
  { value: "Creators and freelancers", label: "Creators" },
  { value: "Students and beginners", label: "Students & beginners" },
];
