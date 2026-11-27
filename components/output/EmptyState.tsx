"use client";

import { Sparkles } from "lucide-react";

export function EmptyState({ onLoadSample }: { onLoadSample: () => void }) {
  return (
    <div className="flex min-h-[420px] flex-col items-center justify-center rounded-xl border border-dashed border-zinc-300 bg-white/60 px-6 text-center">
      <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-accent-soft text-accent">
        <Sparkles className="h-5 w-5" />
      </div>
      <h2 className="text-base font-semibold tracking-tight">Your content pack will appear here</h2>
      <p className="mt-1.5 max-w-sm text-sm text-zinc-500">
        Add a YouTube link or paste text on the left. You&apos;ll get a Twitter/X thread, LinkedIn post,
        newsletter, short-video script and carousel cards.
      </p>
      <button
        type="button"
        onClick={onLoadSample}
        className="mt-5 inline-flex h-9 items-center gap-2 rounded-lg border border-zinc-200 bg-white px-4 text-sm font-medium text-zinc-800 shadow-card transition hover:bg-zinc-50 active:scale-[0.98]"
      >
        Load Sample Content
      </button>
    </div>
  );
}
