"use client";

import { useState } from "react";
import ReactMarkdown from "react-markdown";
import {
  Card,
  CopyButton,
  EditButton,
  EditableBlock,
  fieldCls,
} from "@/components/ui/primitives";
import type { RepurposedOutput } from "@/types/repurpose";

type Edition = RepurposedOutput["newsletter_edition"];

export function Newsletter({
  edition,
  onChange,
}: {
  edition: Edition;
  onChange: (e: Edition) => void;
}) {
  const [editingSubjects, setEditingSubjects] = useState(false);
  const full = `Subject: ${edition.subject_lines[0] ?? ""}\nPreview: ${edition.preview_text}\n\n${edition.body_markdown}`;

  const updateSubject = (i: number, v: string) =>
    onChange({
      ...edition,
      subject_lines: edition.subject_lines.map((s, idx) => (idx === i ? v : s)),
    });

  return (
    <div className="space-y-3">
      <div className="flex justify-end">
        <CopyButton text={full} label="Copy full newsletter" />
      </div>

      <Card
        title="Subject lines"
        actions={
          <EditButton editing={editingSubjects} onToggle={() => setEditingSubjects((e) => !e)} />
        }
      >
        <ul className="space-y-2.5">
          {edition.subject_lines.map((s, i) => (
            <li key={i} className="flex items-center gap-3">
              <span className="font-mono text-[11px] text-zinc-400">{i + 1}</span>
              <div className="min-w-0 flex-1">
                {editingSubjects ? (
                  <input
                    value={s}
                    onChange={(e) => updateSubject(i, e.target.value)}
                    className={fieldCls}
                  />
                ) : (
                  <p className="text-sm text-zinc-800">{s}</p>
                )}
              </div>
              <CopyButton text={s} />
            </li>
          ))}
        </ul>
      </Card>

      <EditableBlock
        title="Preview text"
        value={edition.preview_text}
        onChange={(v) => onChange({ ...edition, preview_text: v })}
      />

      <EditableBlock
        title="Body"
        value={edition.body_markdown}
        copyLabel="Copy Markdown"
        onChange={(v) => onChange({ ...edition, body_markdown: v })}
        render={(v) => (
          <div className="md">
            <ReactMarkdown>{v}</ReactMarkdown>
          </div>
        )}
      />
    </div>
  );
}
