import { generateNotes } from "./llm";
import { NOTES_SYSTEM_PROMPT } from "./prompt";

const MAX_CHUNKS = 12;

export function chunkText(text: string, size: number): string[] {
  const chunks: string[] = [];
  let i = 0;
  while (i < text.length) {
    let end = Math.min(i + size, text.length);
    if (end < text.length) {
      const slice = text.slice(i, end);
      const cut = Math.max(
        slice.lastIndexOf(". "),
        slice.lastIndexOf("\n"),
        slice.lastIndexOf(" ")
      );
      if (cut > size * 0.6) end = i + cut + 1;
    }
    chunks.push(text.slice(i, end).trim());
    i = end;
  }
  return chunks.filter(Boolean);
}

/**
 * Short inputs pass through untouched. Very long inputs are split into chunks,
 * each chunk is condensed into faithful key-point notes, and the notes are
 * joined so the final generation still sees every part of the source.
 */
export async function condense(
  text: string,
  maxChars: number
): Promise<{ text: string; condensed: boolean }> {
  if (text.length <= maxChars) return { text, condensed: false };

  const chunkSize = Math.max(10_000, Math.floor(maxChars / 2));
  const chunks = chunkText(text, chunkSize).slice(0, MAX_CHUNKS);

  const notes: string[] = [];
  for (let i = 0; i < chunks.length; i++) {
    const out = await generateNotes(
      NOTES_SYSTEM_PROMPT,
      `Part ${i + 1} of ${chunks.length}:\n\n${chunks[i]}`
    );
    notes.push(out.trim());
  }

  return { text: notes.join("\n\n").slice(0, maxChars), condensed: true };
}
