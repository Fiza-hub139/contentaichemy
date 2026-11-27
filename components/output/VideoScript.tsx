"use client";

import { useState } from "react";
import { Card, CopyButton, EditButton, AutoTextarea } from "@/components/ui/primitives";
import type { RepurposedOutput } from "@/types/repurpose";

type Script = RepurposedOutput["short_video_script"];

const bracket = (s: string) => {
  const t = s.trim();
  return t.startsWith("[") ? t : `[${t}]`;
};

export function VideoScript({
  script,
  onChange,
}: {
  script: Script;
  onChange: (s: Script) => void;
}) {
  const [editing, setEditing] = useState(false);

  const full = [
    `${script.title} (~${script.estimated_duration_seconds}s)`,
    "",
    ...script.script_segments.map(
      (s) => `${s.timestamp}\n${bracket(s.visual_cue)}\n${s.spoken_audio}\n`
    ),
  ].join("\n");

  const update = (i: number, patch: Partial<Script["script_segments"][number]>) =>
    onChange({
      ...script,
      script_segments: script.script_segments.map((s, idx) => (idx === i ? { ...s, ...patch } : s)),
    });

  return (
    <Card
      title={script.title}
      subtitle={`~${script.estimated_duration_seconds}s · ${script.script_segments.length} segments`}
      actions={
        <>
          <EditButton editing={editing} onToggle={() => setEditing((e) => !e)} />
          <CopyButton text={full} label="Copy script" />
        </>
      }
    >
      <ol className="space-y-5">
        {script.script_segments.map((s, i) => (
          <li key={i} className="grid gap-2 sm:grid-cols-[96px_1fr] sm:gap-4">
            <span className="h-fit w-fit rounded-md bg-zinc-100 px-2 py-1 font-mono text-[11px] text-zinc-600">
              {s.timestamp}
            </span>
            <div className="space-y-2">
              {editing ? (
                <>
                  <AutoTextarea
                    value={s.visual_cue}
                    onChange={(e) => update(i, { visual_cue: e.target.value })}
                  />
                  <AutoTextarea
                    value={s.spoken_audio}
                    onChange={(e) => update(i, { spoken_audio: e.target.value })}
                  />
                </>
              ) : (
                <>
                  <p className="font-mono text-xs leading-relaxed text-accent-ink">{bracket(s.visual_cue)}</p>
                  <p className="text-sm leading-relaxed text-zinc-800">{s.spoken_audio}</p>
                </>
              )}
            </div>
          </li>
        ))}
      </ol>
    </Card>
  );
}
