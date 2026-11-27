"use client";

import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { FileText, Link2, Trash2, X } from "lucide-react";
import { cn } from "@/lib/utils";
import type { HistoryItem } from "@/types/repurpose";

export function HistoryDrawer({
  open,
  onClose,
  items,
  activeId,
  onSelect,
  onDelete,
  onClear,
}: {
  open: boolean;
  onClose: () => void;
  items: HistoryItem[];
  activeId: string | null;
  onSelect: (item: HistoryItem) => void;
  onDelete: (id: string) => void;
  onClear: () => void;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            key="overlay"
            className="fixed inset-0 z-40 bg-zinc-900/20"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <motion.aside
            key="drawer"
            role="dialog"
            aria-label="History"
            className="fixed inset-y-0 right-0 z-50 flex w-full max-w-sm flex-col border-l border-zinc-200 bg-white shadow-xl"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "tween", duration: 0.22 }}
          >
            <header className="flex h-14 items-center justify-between border-b border-zinc-200 px-4">
              <h2 className="text-sm font-semibold">Recent history</h2>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close history"
                className="rounded-md p-1.5 text-zinc-500 hover:bg-zinc-100"
              >
                <X className="h-4 w-4" />
              </button>
            </header>

            <div className="flex-1 overflow-y-auto p-3">
              {items.length === 0 ? (
                <p className="px-2 py-10 text-center text-sm text-zinc-500">
                  Nothing here yet. Your recent results are saved in this browser.
                </p>
              ) : (
                <ul className="space-y-2">
                  {items.map((item) => (
                    <li key={item.id}>
                      <div
                        className={cn(
                          "group flex items-start gap-2 rounded-lg border p-3 transition hover:bg-zinc-50",
                          item.id === activeId ? "border-accent/40 bg-accent-soft/50" : "border-zinc-200"
                        )}
                      >
                        <button
                          type="button"
                          onClick={() => onSelect(item)}
                          className="min-w-0 flex-1 text-left"
                        >
                          <p className="truncate text-sm font-medium text-zinc-900">{item.title}</p>
                          <p className="mt-1 flex items-center gap-1.5 text-xs text-zinc-500">
                            {item.inputType === "youtube" ? (
                              <Link2 className="h-3 w-3" />
                            ) : (
                              <FileText className="h-3 w-3" />
                            )}
                            {new Date(item.createdAt).toLocaleString(undefined, {
                              dateStyle: "medium",
                              timeStyle: "short",
                            })}
                          </p>
                        </button>
                        <button
                          type="button"
                          onClick={() => onDelete(item.id)}
                          aria-label="Delete"
                          className="rounded-md p-1.5 text-zinc-400 opacity-0 transition hover:bg-zinc-100 hover:text-red-500 focus:opacity-100 group-hover:opacity-100"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {items.length > 0 && (
              <footer className="border-t border-zinc-200 p-3">
                <button
                  type="button"
                  onClick={onClear}
                  className="h-9 w-full rounded-lg border border-zinc-200 text-sm text-zinc-600 transition hover:bg-zinc-50"
                >
                  Clear all history
                </button>
              </footer>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
