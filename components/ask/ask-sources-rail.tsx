"use client";

import { useCallback, useState } from "react";
import { X, ExternalLink } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { AskCitation } from "@/lib/ask";
import type { MuxPlayerVideoLike } from "@/components/players/player-mux";
import { VideoJsMuxPlayer } from "@/components/players/player-videojs-mux";
import { getCanonicalVideoPath } from "@/lib/video-path";
import { sourceUrl, type SourceOpen } from "@/lib/source-engagement";
import { HOST, interviewFor, peopleOf } from "@/lib/kopywriting/show";
import { Face } from "@/components/kopywriting/face";

interface FramePreview {
  citation: AskCitation;
  top: number;
  left: number;
}

/**
 * The actual video frame at the cited second, floating beside the hovered
 * moment. Mux serves exact-timestamp thumbnails, so this is free — and for
 * an engineer skimming sources, seeing the frame beats reading the quote.
 */
function MomentFramePreview({ preview }: { preview: FramePreview }) {
  const { citation } = preview;
  if (!citation.playbackId || citation.playbackPolicy === "signed" || citation.playbackToken) return null;
  const seconds = Math.floor(citation.startMs / 1000);

  return (
    <div
      className="fixed z-50 pointer-events-none pr-3"
      style={{
        top: preview.top,
        left: preview.left,
        transform: "translate(-100%, -50%)",
      }}
    >
      <div
        key={citation.id}
        className={cn(
          "relative w-[280px] aspect-video rounded-lg overflow-hidden",
          "border border-border bg-black shadow-2xl",
          "origin-right motion-safe:animate-in motion-safe:fade-in motion-safe:zoom-in-[0.97] motion-safe:duration-150 motion-safe:ease-out"
        )}
      >
        {/* Plain img: transient hover preview, Mux CDN handles resizing */}
        <img
          src={`https://image.mux.com/${citation.playbackId}/thumbnail.webp?time=${seconds}&width=560`}
          alt=""
          width={280}
          height={158}
          className="block w-full h-full object-cover"
        />
        <span className="absolute right-1.5 bottom-1.5 text-[10px] font-medium tabular-nums bg-black/80 text-white px-1 py-0.5 rounded">
          {citation.timestampStart}
        </span>
      </div>
    </div>
  );
}

interface AskSourcesRailProps {
  engagement?: SourceOpen;
  citations: AskCitation[];
  displayNumberById?: Map<string, number>;
  selectedCitation: AskCitation | null;
  onSelect: (citation: AskCitation | null) => void;
  isStreaming: boolean;
  className?: string;
}

/**
 * Right-hand sources rail for the Ask page. Shows the current answer's
 * sources as a compact list; selecting one expands the rail into a
 * "Video source" panel with the player at the cited moment, the quote,
 * and the episode's other cited moments.
 */
export function AskSourcesRail({
  engagement,
  citations,
  displayNumberById,
  selectedCitation,
  onSelect,
  isStreaming,
  className,
}: AskSourcesRailProps) {
  const episodeCount = new Set(citations.map((c) => c.videoId)).size;

  const [preview, setPreview] = useState<FramePreview | null>(null);

  const showPreview = useCallback(
    (citation: AskCitation, el: HTMLElement) => {
      // Hover-only affordance — on touch, mouseenter fires on tap and the
      // preview would stick around.
      if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches)
        return;
      const rect = el.getBoundingClientRect();
      setPreview({
        citation,
        top: rect.top + rect.height / 2,
        left: rect.left,
      });
    },
    []
  );
  const hidePreview = useCallback(() => setPreview(null), []);

  if (selectedCitation) {
    return (
      <VideoSourcePanel
        engagement={engagement}
        citation={selectedCitation}
        citations={citations}
        onSelect={onSelect}
        onClose={() => onSelect(null)}
        className={className}
      />
    );
  }

  // Group moments by episode, preserving first-appearance order — repeated
  // titles per moment aren't scannable.
  const groups: { videoId: string; title: string; items: AskCitation[] }[] = [];
  const byVideo = new Map<string, (typeof groups)[number]>();
  for (const c of citations) {
    let g = byVideo.get(c.videoId);
    if (!g) {
      g = { videoId: c.videoId, title: c.videoTitle || "Untitled", items: [] };
      byVideo.set(c.videoId, g);
      groups.push(g);
    }
    g.items.push(c);
  }

  return (
    <aside
      className={cn(
        "w-[300px] shrink-0 border-l border-border",
        "flex flex-col min-h-0 overflow-y-auto",
        "px-5 py-8",
        className
      )}
      // Preview position is viewport-fixed — drop it when the rail scrolls
      onScroll={hidePreview}
    >
      <h4 className="font-[family-name:var(--font-heading)] font-semibold text-sm tracking-tight mb-1">
        Sources
      </h4>
      <p className="text-xs text-muted-foreground/70 mb-5">
        {isStreaming && citations.length === 0
          ? "retrieving…"
          : `${citations.length} ${citations.length === 1 ? "moment" : "moments"} · ${episodeCount} ${episodeCount === 1 ? "video" : "videos"}`}
      </p>
      <div className="flex flex-col gap-6" onMouseLeave={hidePreview}>
        {groups.map((g) => (
          <div key={g.videoId}>
            {(() => {
              const first = g.items[0];
              const canFrame = first.playbackId && first.playbackPolicy !== "signed" && !first.playbackToken;
              const show = interviewFor({ title: g.title });
              const guestsOf = show ? peopleOf(show) : [];
              return (
                <button
                  type="button"
                  onClick={() => onSelect(first)}
                  className="group/ep mb-2 block w-full cursor-pointer text-left motion-safe:animate-in motion-safe:fade-in motion-safe:duration-300"
                >
                  {canFrame && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={`https://image.mux.com/${first.playbackId}/thumbnail.webp?time=${Math.floor(first.startMs / 1000)}&width=520`}
                      alt=""
                      className="mb-2.5 aspect-video w-full rounded-lg border border-border object-cover transition-opacity group-hover/ep:opacity-90"
                    />
                  )}
                  <span className="block text-[13px] font-semibold leading-snug text-foreground line-clamp-2">{show?.short ?? g.title}</span>
                  {show && (
                    <span className="mt-1.5 flex items-center gap-2">
                      <span className="flex">
                        {[HOST, ...guestsOf].map((p, i) => (
                          <Face key={p.slug} person={p} size={22} className={i ? "-ml-1.5" : ""} />
                        ))}
                      </span>
                      <span className="truncate text-[11.5px] text-muted-foreground">
                        {guestsOf.length ? `with ${guestsOf.map((x) => x.name.split(" ")[0]).join(" & ")}` : "Neville Medhora"}
                      </span>
                    </span>
                  )}
                </button>
              );
            })()}
            <div className="flex flex-col gap-0.5">
              {g.items.map((c) => {
                const num = displayNumberById?.get(c.id);
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => onSelect(c)}
                    onMouseEnter={(e) => showPreview(c, e.currentTarget)}
                    onMouseLeave={hidePreview}
                    onFocus={(e) => showPreview(c, e.currentTarget)}
                    onBlur={hidePreview}
                    className={cn(
                      "flex items-start gap-2.5 px-2 py-1.5 -ml-2 rounded-md text-left w-full",
                      "cursor-pointer hover:bg-muted",
                      "transition-[background-color,transform] duration-150 ease-out",
                      "active:scale-[0.98]",
                      "motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-1 motion-safe:duration-300"
                    )}
                  >
                    <span
                      className={cn(
                        "mt-px shrink-0 w-[18px] h-[18px] grid place-items-center rounded",
                        "text-[10.5px] font-semibold tabular-nums",
                        "text-signal bg-[var(--signal-soft)] border border-[var(--signal-line)]"
                      )}
                    >
                      {num ?? "·"}
                    </span>
                    <span className="shrink-0 pt-px text-[11px] tabular-nums text-muted-foreground/70">
                      {c.timestampStart}
                    </span>
                    <span className="min-w-0 flex-1 text-[12px] leading-snug text-muted-foreground line-clamp-2">
                      {c.text}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {preview && <MomentFramePreview preview={preview} />}
    </aside>
  );
}

function VideoSourcePanel({
  engagement,
  citation,
  citations,
  onSelect,
  onClose,
  className,
}: {
  engagement?: SourceOpen;
  citation: AskCitation;
  citations: AskCitation[];
  onSelect: (citation: AskCitation) => void;
  onClose: () => void;
  className?: string;
}) {
  const video: MuxPlayerVideoLike = {
    id: citation.videoId,
    playbackId: citation.playbackId,
    title: citation.videoTitle,
    playbackPolicy: citation.playbackPolicy,
    playbackToken: citation.playbackToken,
    storyboardToken: citation.storyboardToken,
    thumbnail: citation.playbackToken || citation.playbackPolicy === "signed" ? citation.thumbnail || "" : undefined,
  };
  const startSeconds = Math.floor(citation.startMs / 1000);

  // Other cited moments from the same episode, in playback order.
  const nearby = citations
    .filter((c) => c.videoId === citation.videoId)
    .sort((a, b) => a.startMs - b.startMs);

  return (
    <aside
      className={cn(
        "w-[460px] shrink-0 border-l border-border bg-surface",
        "flex flex-col min-h-0",
        className
      )}
    >
      {/* Head */}
      <div className="flex items-center justify-between px-[18px] py-3.5 border-b border-border shrink-0">
        <h3 className="font-[family-name:var(--font-heading)] font-semibold text-base">
          Video source
        </h3>
        <button
          type="button"
          onClick={onClose}
          className="w-[30px] h-[30px] grid place-items-center rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer"
          aria-label="Close"
        >
          <X className="h-[18px] w-[18px]" />
        </button>
      </div>

      {/* Body */}
      <div className="flex-1 min-h-0 overflow-y-auto p-[18px]">
        <div
          key={`${citation.videoId}-${citation.startMs}`}
          className="relative aspect-video rounded-lg overflow-hidden border border-border bg-black mb-4"
        >
          <VideoJsMuxPlayer
            video={video}
            engagement={engagement}
            startTime={startSeconds}
            autoPlay={false}
            className="w-full h-full"
          />
        </div>

        <p className="font-[family-name:var(--font-heading)] font-semibold text-lg leading-snug mb-1">
          {citation.videoTitle}
        </p>
        <p className="text-sm font-medium tabular-nums text-signal mb-3">
          Transcript at {citation.timestampStart}
        </p>
        {citation.text && (
          <blockquote className="border-l-2 border-signal pl-3.5 py-1 text-base leading-relaxed text-muted-foreground italic mb-5">
            &ldquo;{citation.text}&rdquo;
          </blockquote>
        )}

        <Link
          href={sourceUrl(`${getCanonicalVideoPath(citation.videoId)}?t=${startSeconds}`, engagement?.interaction.id, undefined, engagement?.interaction.requestId)}
          className={cn(
            "flex items-center justify-center gap-2 w-full h-[42px] rounded-lg",
            "border border-border bg-muted text-sm font-medium",
            "hover:border-primary/40 transition-colors"
          )}
        >
          <ExternalLink className="h-[15px] w-[15px]" />
          Open full video at {citation.timestampStart}
        </Link>

        {nearby.length > 1 && (
          <div className="mt-6 pt-4 border-t border-border">
            <p className="text-xs font-semibold tracking-[0.1em] uppercase text-muted-foreground/70 mb-2">
              Other moments in this video
            </p>
            {nearby.map((c) => {
              const isHit = c.id === citation.id;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => onSelect(c)}
                  className="flex gap-2.5 py-[7px] w-full text-left text-sm leading-normal cursor-pointer"
                >
                  <span
                    className={cn(
                      "shrink-0 tabular-nums",
                      isHit ? "text-signal font-medium" : "text-muted-foreground/60"
                    )}
                  >
                    {c.timestampStart}
                  </span>
                  <span
                    className={cn(
                      "line-clamp-2",
                      isHit ? "text-foreground" : "text-muted-foreground"
                    )}
                  >
                    {c.text}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </aside>
  );
}
