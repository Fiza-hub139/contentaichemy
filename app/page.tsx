"use client";

import { useCallback, useState } from "react";
import { FlaskConical, History } from "lucide-react";
import { toast } from "sonner";
import { InputPanel, DEFAULT_FORM, type FormState } from "@/components/input-panel/InputPanel";
import { OutputWorkspace } from "@/components/output/OutputWorkspace";
import { OutputSkeleton } from "@/components/output/OutputSkeleton";
import { EmptyState } from "@/components/output/EmptyState";
import { HistoryDrawer } from "@/components/history/HistoryDrawer";
import { useLocalStorage } from "@/hooks/use-local-storage";
import { extractVideoId } from "@/lib/youtube-url";
import { SAMPLE_TEXT } from "@/lib/sample";
import {
  isErrorResponse,
  type HistoryItem,
  type RepurposeErrorCode,
  type RepurposeResponse,
  type RepurposedOutput,
} from "@/types/repurpose";

const ERROR_TITLES: Record<RepurposeErrorCode, string> = {
  INVALID_INPUT: "Check your input",
  INVALID_YOUTUBE_URL: "Invalid YouTube link",
  TRANSCRIPT_UNAVAILABLE: "Transcript unavailable",
  RATE_LIMITED: "Rate limit reached",
  LLM_INVALID_JSON: "AI response error",
  SERVER_ERROR: "Something went wrong",
};

const HISTORY_LIMIT = 20;
const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

export default function Home() {
  const [form, setForm] = useState<FormState>(DEFAULT_FORM);
  const [output, setOutput] = useState<RepurposedOutput | null>(null);
  const [currentId, setCurrentId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [history, setHistory] = useLocalStorage<HistoryItem[]>("contentalchemy:history:v1", []);

  const patchForm = useCallback(
    (patch: Partial<FormState>) => setForm((prev) => ({ ...prev, ...patch })),
    []
  );

  const run = useCallback(
    async (override?: Partial<FormState>) => {
      if (loading) return;
      const f = { ...form, ...override };
      const content = (f.inputType === "youtube" ? f.url : f.text).trim();

      if (!content) {
        toast.error(f.inputType === "youtube" ? "Paste a YouTube link first" : "Paste some text first");
        return;
      }
      if (f.inputType === "youtube" && !extractVideoId(content)) {
        toast.error(ERROR_TITLES.INVALID_YOUTUBE_URL, {
          description: "Use a link like https://www.youtube.com/watch?v=...",
        });
        return;
      }

      setLoading(true);
      try {
        const res = await fetch("/api/repurpose", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            inputType: f.inputType,
            content,
            tone: f.tone,
            audience: f.audience === "auto" ? undefined : f.audience,
          }),
        });

        let data: RepurposeResponse;
        try {
          data = (await res.json()) as RepurposeResponse;
        } catch {
          toast.error(ERROR_TITLES.SERVER_ERROR, { description: "The server sent an unreadable response." });
          return;
        }

        if (isErrorResponse(data)) {
          toast.error(ERROR_TITLES[data.error] ?? "Error", { description: data.message });
          return;
        }

        const id = newId();
        setOutput(data);
        setCurrentId(id);
        setHistory((prev) =>
          [
            {
              id,
              createdAt: Date.now(),
              title: data.metadata.core_topic,
              inputType: f.inputType,
              output: data,
            },
            ...prev,
          ].slice(0, HISTORY_LIMIT)
        );
        toast.success("Content generated");
      } catch {
        toast.error("Network error", { description: "Check your connection and try again." });
      } finally {
        setLoading(false);
      }
    },
    [form, loading, setHistory]
  );

  const loadSample = () => {
    patchForm({ inputType: "text", text: SAMPLE_TEXT });
    run({ inputType: "text", text: SAMPLE_TEXT });
  };

  const handleOutputChange = useCallback(
    (next: RepurposedOutput) => {
      setOutput(next);
      if (currentId) {
        setHistory((prev) => prev.map((h) => (h.id === currentId ? { ...h, output: next } : h)));
      }
    },
    [currentId, setHistory]
  );

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-30 border-b border-zinc-200 bg-white/80 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-7 w-7 items-center justify-center rounded-md bg-accent text-white">
              <FlaskConical className="h-4 w-4" />
            </div>
            <span className="text-sm font-semibold tracking-tight">ContentAlchemy</span>
          </div>
          <button
            type="button"
            onClick={() => setHistoryOpen(true)}
            className="inline-flex h-8 items-center gap-2 rounded-md border border-zinc-200 bg-white px-3 text-xs font-medium text-zinc-700 transition hover:bg-zinc-50"
          >
            <History className="h-3.5 w-3.5" />
            History
            {history.length > 0 && (
              <span className="rounded-full bg-zinc-100 px-1.5 font-mono text-[10px] text-zinc-600">
                {history.length}
              </span>
            )}
          </button>
        </div>
      </header>

      <main className="mx-auto grid max-w-6xl gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[380px_minmax(0,1fr)]">
        <div className="lg:sticky lg:top-20 lg:self-start">
          <InputPanel form={form} onChange={patchForm} onSubmit={() => run()} loading={loading} />
        </div>

        <section className="min-w-0">
          {loading ? (
            <OutputSkeleton />
          ) : output ? (
            <OutputWorkspace output={output} onChange={handleOutputChange} />
          ) : (
            <EmptyState onLoadSample={loadSample} />
          )}
        </section>
      </main>

      <HistoryDrawer
        open={historyOpen}
        onClose={() => setHistoryOpen(false)}
        items={history}
        activeId={currentId}
        onSelect={(item) => {
          setOutput(item.output);
          setCurrentId(item.id);
          setHistoryOpen(false);
        }}
        onDelete={(id) => {
          setHistory((prev) => prev.filter((h) => h.id !== id));
          if (id === currentId) setCurrentId(null);
        }}
        onClear={() => {
          setHistory([]);
          setCurrentId(null);
          toast.success("History cleared");
        }}
      />
    </div>
  );
}
