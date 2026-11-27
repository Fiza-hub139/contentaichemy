"use client";

import { useState } from "react";
import { Card, CopyButton, EditButton, AutoTextarea } from "@/components/ui/primitives";
import { cn } from "@/lib/utils";
import type { RepurposedOutput } from "@/types/repurpose";

type Thread = RepurposedOutput["twitter_thread"];

export function TwitterThread({
  thread,
  onChange,
}: {
  thread: Thread;
  onChange: (t: Thread) => void;
}) {
  const [editing, setEditing] = useState(false);
  const full = thread.map((t) => t.content).join("\n\n");

  const update = (i: number, content: string) =>
    onChange(thread.map((t, idx) => (idx === i ? { ...t, content } : t)));

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <p className="text-sm text-zinc-500">{thread.length} tweets</p>
        <div className="flex gap-1.5">
          <EditButton editing={editing} onToggle={() => setEditing((e) => !e)} />
          <CopyButton text={full} label="Copy thread" />
        </div>
      </div>

      {thread.map((t, i) => {
        const len = t.content.length;
        return (
          <Card
            key={t.tweet_number}
            title={`Tweet ${t.tweet_number}/${thread.length}`}
            actions={<CopyButton text={t.content} />}
          >
            {editing ? (
              <AutoTextarea value={t.content} onChange={(e) => update(i, e.target.value)} />
            ) : (
              <p className="whitespace-pre-wrap text-sm leading-relaxed text-zinc-800">{t.content}</p>
            )}
            <p
              className={cn(
                "mt-2 text-right font-mono text-[11px]",
                len > 280 ? "text-red-500" : "text-zinc-400"
              )}
            >
              {len}/280
            </p>
          </Card>
        );
      })}
    </div>
  );
}
