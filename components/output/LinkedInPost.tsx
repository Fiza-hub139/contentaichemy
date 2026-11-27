"use client";

import { useState } from "react";
import { Card, CopyButton, EditButton, AutoTextarea } from "@/components/ui/primitives";
import type { RepurposedOutput } from "@/types/repurpose";

type Post = RepurposedOutput["linkedin_post"];

export function LinkedInPost({
  post,
  onChange,
}: {
  post: Post;
  onChange: (p: Post) => void;
}) {
  const [editing, setEditing] = useState(false);
  const full = `${post.hook}\n\n${post.body}\n\n${post.cta}`;

  const Field = ({ label, k }: { label: string; k: keyof Post }) => (
    <label className="block">
      <span className="mb-1.5 block text-xs font-medium text-zinc-500">{label}</span>
      <AutoTextarea value={post[k]} onChange={(e) => onChange({ ...post, [k]: e.target.value })} />
    </label>
  );

  return (
    <Card
      title="LinkedIn post"
      subtitle={`${full.length.toLocaleString()} characters`}
      actions={
        <>
          <EditButton editing={editing} onToggle={() => setEditing((e) => !e)} />
          <CopyButton text={full} />
        </>
      }
    >
      {editing ? (
        <div className="space-y-4">
          <Field label="Hook" k="hook" />
          <Field label="Body" k="body" />
          <Field label="Closing question" k="cta" />
        </div>
      ) : (
        <div className="space-y-4 text-sm leading-relaxed text-zinc-800">
          <p className="whitespace-pre-wrap font-semibold text-zinc-900">{post.hook}</p>
          <p className="whitespace-pre-wrap">{post.body}</p>
          <p className="whitespace-pre-wrap font-medium text-accent-ink">{post.cta}</p>
        </div>
      )}
    </Card>
  );
}
