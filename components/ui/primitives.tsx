"use client";

import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { Check, Copy, Pencil } from "lucide-react";
import { cn } from "@/lib/utils";
import { useCopy } from "@/hooks/use-copy";

export const fieldCls =
  "w-full rounded-md border border-zinc-200 bg-white px-3 py-2 text-sm leading-relaxed text-zinc-900 outline-none transition placeholder:text-zinc-400 focus:border-accent focus:ring-2 focus:ring-accent/20";

const btnCls =
  "inline-flex h-8 items-center gap-1.5 rounded-md border border-zinc-200 bg-white px-2.5 text-xs font-medium text-zinc-700 transition hover:bg-zinc-50 active:scale-[0.97] disabled:opacity-50";

export function Card({
  title,
  subtitle,
  actions,
  children,
  className,
}: {
  title?: ReactNode;
  subtitle?: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={cn("rounded-xl border border-zinc-200 bg-white shadow-card", className)}>
      {(title || actions) && (
        <header className="flex items-center justify-between gap-3 border-b border-zinc-100 px-4 py-2.5">
          <div className="min-w-0">
            <h3 className="truncate text-sm font-medium text-zinc-900">{title}</h3>
            {subtitle && <p className="truncate text-xs text-zinc-500">{subtitle}</p>}
          </div>
          <div className="flex shrink-0 items-center gap-1.5">{actions}</div>
        </header>
      )}
      <div className="p-4">{children}</div>
    </section>
  );
}

export function CopyButton({ text, label = "Copy" }: { text: string; label?: string }) {
  const { copied, copy } = useCopy();
  return (
    <button
      type="button"
      onClick={() => copy(text)}
      aria-label={label}
      className={cn(btnCls, copied && "border-accent/30 bg-accent-soft text-accent-ink")}
    >
      {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
      {copied ? "Copied" : label}
    </button>
  );
}

export function EditButton({
  editing,
  onToggle,
}: {
  editing: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      className={cn(btnCls, editing && "border-accent/30 bg-accent-soft text-accent-ink")}
    >
      {editing ? <Check className="h-3.5 w-3.5" /> : <Pencil className="h-3.5 w-3.5" />}
      {editing ? "Done" : "Edit"}
    </button>
  );
}

export const ghostBtnCls = btnCls;

export function AutoTextarea({
  className,
  ...props
}: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const ref = useRef<HTMLTextAreaElement>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight}px`;
  }, [props.value]);
  return <textarea ref={ref} rows={1} className={cn(fieldCls, "resize-none", className)} {...props} />;
}

/** A card that shows text, can be edited inline, and can be copied. */
export function EditableBlock({
  title,
  value,
  onChange,
  render,
  copyLabel,
}: {
  title: string;
  value: string;
  onChange: (v: string) => void;
  render?: (v: string) => ReactNode;
  copyLabel?: string;
}) {
  const [editing, setEditing] = useState(false);
  return (
    <Card
      title={title}
      actions={
        <>
          <EditButton editing={editing} onToggle={() => setEditing((e) => !e)} />
          <CopyButton text={value} label={copyLabel} />
        </>
      }
    >
      {editing ? (
        <AutoTextarea value={value} onChange={(e) => onChange(e.target.value)} />
      ) : render ? (
        render(value)
      ) : (
        <p className="whitespace-pre-wrap text-sm leading-relaxed text-zinc-800">{value}</p>
      )}
    </Card>
  );
}
