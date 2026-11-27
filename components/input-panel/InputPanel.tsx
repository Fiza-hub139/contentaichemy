"use client";

import { motion } from "framer-motion";
import { FileText, Link2, Loader2, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import { fieldCls } from "@/components/ui/primitives";
import { AUDIENCE_OPTIONS, TONE_OPTIONS } from "@/lib/options";
import type { InputType, Tone } from "@/types/repurpose";

export interface FormState {
  inputType: InputType;
  url: string;
  text: string;
  tone: Tone;
  audience: string;
}

export const DEFAULT_FORM: FormState = {
  inputType: "youtube",
  url: "",
  text: "",
  tone: "auto",
  audience: "auto",
};

const TABS: { id: InputType; label: string; icon: typeof Link2 }[] = [
  { id: "youtube", label: "YouTube URL", icon: Link2 },
  { id: "text", label: "Paste Raw Text", icon: FileText },
];

function Select({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-medium text-zinc-500">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={cn(fieldCls, "h-9 cursor-pointer py-0")}
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  );
}

export function InputPanel({
  form,
  onChange,
  onSubmit,
  loading,
}: {
  form: FormState;
  onChange: (patch: Partial<FormState>) => void;
  onSubmit: () => void;
  loading: boolean;
}) {
  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
      e.preventDefault();
      onSubmit();
    }
  };

  return (
    <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-card">
      {/* Tabs */}
      <div role="tablist" className="relative mb-4 grid grid-cols-2 rounded-lg bg-zinc-100 p-1">
        {TABS.map((t) => {
          const active = form.inputType === t.id;
          return (
            <button
              key={t.id}
              role="tab"
              aria-selected={active}
              type="button"
              onClick={() => onChange({ inputType: t.id })}
              className={cn(
                "relative z-10 flex h-8 items-center justify-center gap-1.5 text-xs font-medium transition-colors",
                active ? "text-zinc-900" : "text-zinc-500 hover:text-zinc-700"
              )}
            >
              {active && (
                <motion.span
                  layoutId="input-tab-pill"
                  className="absolute inset-0 -z-10 rounded-md bg-white shadow-card"
                  transition={{ type: "spring", stiffness: 500, damping: 40 }}
                />
              )}
              <t.icon className="h-3.5 w-3.5" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* Source input */}
      {form.inputType === "youtube" ? (
        <label className="block">
          <span className="mb-1.5 block text-xs font-medium text-zinc-500">Video link</span>
          <input
            type="url"
            inputMode="url"
            value={form.url}
            onChange={(e) => onChange({ url: e.target.value })}
            onKeyDown={onKey}
            placeholder="https://www.youtube.com/watch?v=..."
            className={cn(fieldCls, "h-10")}
          />
          <span className="mt-1.5 block text-[11px] text-zinc-400">
            The video needs captions. If it has none, use the Paste Raw Text tab.
          </span>
        </label>
      ) : (
        <label className="block">
          <span className="mb-1.5 flex items-center justify-between text-xs font-medium text-zinc-500">
            Transcript or article
            <span className="font-mono text-[11px] font-normal text-zinc-400">
              {form.text.length.toLocaleString()} chars
            </span>
          </span>
          <textarea
            value={form.text}
            onChange={(e) => onChange({ text: e.target.value })}
            onKeyDown={onKey}
            rows={10}
            placeholder="Paste a transcript, podcast script, or blog post (min. 100 characters)…"
            className={cn(fieldCls, "resize-y")}
          />
        </label>
      )}

      {/* Options */}
      <div className="mt-4 grid grid-cols-2 gap-3">
        <Select
          label="Target audience"
          value={form.audience}
          onChange={(v) => onChange({ audience: v })}
          options={AUDIENCE_OPTIONS}
        />
        <Select
          label="Tone"
          value={form.tone}
          onChange={(v) => onChange({ tone: v as Tone })}
          options={TONE_OPTIONS}
        />
      </div>

      {/* CTA */}
      <button
        type="button"
        onClick={onSubmit}
        disabled={loading}
        className="mt-5 flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-accent text-sm font-medium text-white transition hover:bg-accent-ink active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-70"
      >
        {loading ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Repurposing…
          </>
        ) : (
          <>
            <Sparkles className="h-4 w-4" />
            Repurpose Content
          </>
        )}
      </button>
      <p className="mt-2 text-center text-[11px] text-zinc-400">Tip: Ctrl/⌘ + Enter to run</p>
    </div>
  );
}
