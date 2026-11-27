"use client";

import { SLIDE_H, SLIDE_W } from "@/lib/export";

export type CarouselTheme = "light" | "dark" | "accent";

const THEMES: Record<
  CarouselTheme,
  { bg: string; fg: string; muted: string; accent: string; track: string }
> = {
  light: { bg: "#ffffff", fg: "#09090b", muted: "#71717a", accent: "#5B5BF7", track: "#e4e4e7" },
  dark: { bg: "#09090b", fg: "#fafafa", muted: "#a1a1aa", accent: "#8B8BFF", track: "#27272a" },
  accent: {
    bg: "#5B5BF7",
    fg: "#ffffff",
    muted: "rgba(255,255,255,0.78)",
    accent: "#ffffff",
    track: "rgba(255,255,255,0.25)",
  },
};

export const PREVIEW_SCALE = 0.3;

export function CarouselCard({
  index,
  total,
  headline,
  subtext,
  theme,
  handle,
  setRef,
}: {
  index: number;
  total: number;
  headline: string;
  subtext: string;
  theme: CarouselTheme;
  handle: string;
  setRef: (el: HTMLDivElement | null) => void;
}) {
  const t = THEMES[theme];
  const isFirst = index === 0;
  const isLast = index === total - 1;

  return (
    <div
      className="overflow-hidden rounded-lg border border-zinc-200 shadow-card"
      style={{ width: SLIDE_W * PREVIEW_SCALE, height: SLIDE_H * PREVIEW_SCALE }}
    >
      {/* The real 1080x1350 slide, scaled down for the preview. */}
      <div
        ref={setRef}
        style={{
          width: SLIDE_W,
          height: SLIDE_H,
          transform: `scale(${PREVIEW_SCALE})`,
          transformOrigin: "top left",
          background: t.bg,
          color: t.fg,
          padding: 96,
          display: "flex",
          flexDirection: "column",
          fontFamily: "var(--font-inter), ui-sans-serif, system-ui, sans-serif",
          boxSizing: "border-box",
        }}
      >
        {/* top row */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            fontFamily: "var(--font-mono), ui-monospace, monospace",
            fontSize: 30,
            color: t.muted,
          }}
        >
          <span>
            {String(index + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
          </span>
          <span>{handle}</span>
        </div>

        {/* content */}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center" }}>
          <div style={{ width: 96, height: 12, borderRadius: 6, background: t.accent, marginBottom: 56 }} />
          <div
            style={{
              fontSize: isFirst ? 124 : 104,
              lineHeight: 1.05,
              fontWeight: 700,
              letterSpacing: "-0.03em",
              wordBreak: "break-word",
            }}
          >
            {headline}
          </div>
          <div style={{ fontSize: 46, lineHeight: 1.35, color: t.muted, marginTop: 48, maxWidth: 860 }}>
            {subtext}
          </div>
        </div>

        {/* bottom: progress */}
        <div style={{ display: "flex", alignItems: "center", gap: 32 }}>
          <div style={{ flex: 1, height: 8, borderRadius: 4, background: t.track }}>
            <div
              style={{
                width: `${((index + 1) / total) * 100}%`,
                height: "100%",
                borderRadius: 4,
                background: t.accent,
              }}
            />
          </div>
          <span style={{ fontSize: 44, color: t.muted }}>{isLast ? "✓" : "→"}</span>
        </div>
      </div>
    </div>
  );
}
