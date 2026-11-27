"use client";

import { useRef, useState } from "react";
import { Download, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Card, EditButton, ghostBtnCls, fieldCls } from "@/components/ui/primitives";
import { CarouselCard, type CarouselTheme } from "./CarouselCard";
import { exportNodeToPng, slugify } from "@/lib/export";
import { cn } from "@/lib/utils";
import type { RepurposedOutput } from "@/types/repurpose";

type Slides = RepurposedOutput["carousel_slides"];

const THEME_OPTIONS: { id: CarouselTheme; label: string }[] = [
  { id: "light", label: "Light" },
  { id: "dark", label: "Dark" },
  { id: "accent", label: "Accent" },
];

export function CarouselPreview({
  slides,
  topic,
  onChange,
}: {
  slides: Slides;
  topic: string;
  onChange: (s: Slides) => void;
}) {
  const [theme, setTheme] = useState<CarouselTheme>("light");
  const [handle, setHandle] = useState("");
  const [editingIdx, setEditingIdx] = useState<number | null>(null);
  const [busy, setBusy] = useState<number | "all" | null>(null);
  const refs = useRef<Record<number, HTMLDivElement | null>>({});

  const update = (i: number, patch: Partial<Slides[number]>) =>
    onChange(slides.map((s, idx) => (idx === i ? { ...s, ...patch } : s)));

  const name = (i: number) => `${slugify(topic)}-slide-${String(i + 1).padStart(2, "0")}.png`;

  const downloadOne = async (i: number) => {
    const node = refs.current[i];
    if (!node) return;
    setBusy(i);
    try {
      await exportNodeToPng(node, name(i));
    } catch {
      toast.error("Couldn't export PNG", { description: "Please try again." });
    } finally {
      setBusy(null);
    }
  };

  const downloadAll = async () => {
    setBusy("all");
    try {
      for (let i = 0; i < slides.length; i++) {
        const node = refs.current[i];
        if (node) await exportNodeToPng(node, name(i));
        await new Promise((r) => setTimeout(r, 350));
      }
      toast.success(`Exported ${slides.length} slides`, {
        description: "If only one file arrived, allow multiple downloads in your browser.",
      });
    } catch {
      toast.error("Couldn't export all slides");
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="space-y-4">
      {/* Controls */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex flex-wrap items-end gap-3">
          <div>
            <span className="mb-1.5 block text-xs font-medium text-zinc-500">Theme</span>
            <div className="flex rounded-lg bg-zinc-100 p-1">
              {THEME_OPTIONS.map((o) => (
                <button
                  key={o.id}
                  type="button"
                  onClick={() => setTheme(o.id)}
                  className={cn(
                    "h-7 rounded-md px-3 text-xs font-medium transition",
                    theme === o.id ? "bg-white text-zinc-900 shadow-card" : "text-zinc-500 hover:text-zinc-700"
                  )}
                >
                  {o.label}
                </button>
              ))}
            </div>
          </div>
          <label className="block">
            <span className="mb-1.5 block text-xs font-medium text-zinc-500">Handle (optional)</span>
            <input
              value={handle}
              onChange={(e) => setHandle(e.target.value)}
              placeholder="@yourname"
              className={cn(fieldCls, "h-9 w-40")}
            />
          </label>
        </div>

        <button
          type="button"
          onClick={downloadAll}
          disabled={busy !== null}
          className="inline-flex h-9 items-center gap-2 rounded-lg bg-accent px-4 text-sm font-medium text-white transition hover:bg-accent-ink active:scale-[0.98] disabled:opacity-60"
        >
          {busy === "all" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
          Download all PNGs
        </button>
      </div>

      {/* Cards */}
      <div className="flex flex-wrap gap-5">
        {slides.map((s, i) => (
          <div key={s.slide_number} className="w-[324px] max-w-full space-y-2">
            <CarouselCard
              index={i}
              total={slides.length}
              headline={s.headline}
              subtext={s.subtext}
              theme={theme}
              handle={handle}
              setRef={(el) => {
                refs.current[i] = el;
              }}
            />
            <div className="flex items-center justify-between">
              <EditButton
                editing={editingIdx === i}
                onToggle={() => setEditingIdx(editingIdx === i ? null : i)}
              />
              <button
                type="button"
                onClick={() => downloadOne(i)}
                disabled={busy !== null}
                className={ghostBtnCls}
              >
                {busy === i ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Download className="h-3.5 w-3.5" />
                )}
                Download PNG
              </button>
            </div>

            {editingIdx === i && (
              <Card>
                <div className="space-y-3">
                  <label className="block">
                    <span className="mb-1 block text-xs font-medium text-zinc-500">Headline</span>
                    <input
                      value={s.headline}
                      onChange={(e) => update(i, { headline: e.target.value })}
                      className={fieldCls}
                    />
                  </label>
                  <label className="block">
                    <span className="mb-1 block text-xs font-medium text-zinc-500">Subtext</span>
                    <textarea
                      value={s.subtext}
                      rows={2}
                      onChange={(e) => update(i, { subtext: e.target.value })}
                      className={cn(fieldCls, "resize-none")}
                    />
                  </label>
                </div>
              </Card>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
