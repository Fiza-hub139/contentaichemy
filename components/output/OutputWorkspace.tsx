"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Briefcase, Clapperboard, GalleryHorizontal, Mail, MessagesSquare } from "lucide-react";
import { cn } from "@/lib/utils";
import { TwitterThread } from "./TwitterThread";
import { LinkedInPost } from "./LinkedInPost";
import { Newsletter } from "./Newsletter";
import { VideoScript } from "./VideoScript";
import { CarouselPreview } from "@/components/carousel/CarouselPreview";
import type { RepurposedOutput } from "@/types/repurpose";

const TABS = [
  { id: "twitter", label: "Twitter/X Thread", icon: MessagesSquare },
  { id: "linkedin", label: "LinkedIn Post", icon: Briefcase },
  { id: "newsletter", label: "Newsletter", icon: Mail },
  { id: "video", label: "Short Video Script", icon: Clapperboard },
  { id: "carousel", label: "Carousel Cards", icon: GalleryHorizontal },
] as const;

type TabId = (typeof TABS)[number]["id"];

export function OutputWorkspace({
  output,
  onChange,
}: {
  output: RepurposedOutput;
  onChange: (o: RepurposedOutput) => void;
}) {
  const [tab, setTab] = useState<TabId>("twitter");
  const m = output.metadata;

  return (
    <div className="space-y-4">
      {/* Metadata chips */}
      <div className="flex flex-wrap gap-2">
        {[
          ["Tone", m.detected_tone],
          ["Topic", m.core_topic],
          ["Audience", m.target_audience],
        ].map(([k, v]) => (
          <span
            key={k}
            className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-zinc-200 bg-white px-3 py-1 text-xs"
          >
            <span className="text-zinc-400">{k}</span>
            <span className="truncate font-medium text-zinc-700">{v}</span>
          </span>
        ))}
      </div>

      {/* Tabs */}
      <div role="tablist" className="flex gap-1 overflow-x-auto border-b border-zinc-200">
        {TABS.map((t) => {
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              role="tab"
              aria-selected={active}
              type="button"
              onClick={() => setTab(t.id)}
              className={cn(
                "relative flex h-10 shrink-0 items-center gap-2 px-3 text-sm font-medium transition-colors",
                active ? "text-zinc-900" : "text-zinc-500 hover:text-zinc-700"
              )}
            >
              <t.icon className="h-4 w-4" />
              {t.label}
              {active && (
                <motion.span
                  layoutId="output-tab-underline"
                  className="absolute inset-x-2 -bottom-px h-0.5 rounded-full bg-accent"
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Panels */}
      <AnimatePresence mode="wait">
        <motion.div
          key={tab}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.15 }}
        >
          {tab === "twitter" && (
            <TwitterThread
              thread={output.twitter_thread}
              onChange={(v) => onChange({ ...output, twitter_thread: v })}
            />
          )}
          {tab === "linkedin" && (
            <LinkedInPost
              post={output.linkedin_post}
              onChange={(v) => onChange({ ...output, linkedin_post: v })}
            />
          )}
          {tab === "newsletter" && (
            <Newsletter
              edition={output.newsletter_edition}
              onChange={(v) => onChange({ ...output, newsletter_edition: v })}
            />
          )}
          {tab === "video" && (
            <VideoScript
              script={output.short_video_script}
              onChange={(v) => onChange({ ...output, short_video_script: v })}
            />
          )}
          {tab === "carousel" && (
            <CarouselPreview
              slides={output.carousel_slides}
              topic={m.core_topic}
              onChange={(v) => onChange({ ...output, carousel_slides: v })}
            />
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
