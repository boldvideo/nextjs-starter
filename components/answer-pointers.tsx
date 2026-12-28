import Link from "next/link";
import type { AnswerPointer } from "@/lib/answer-pointers";
import { buildVideoUrl } from "@/lib/video-path";
import { cn } from "@/lib/utils";
import { formatDuration } from "@/util/format-duration";

/**
 * Videos Bold links to under an answer. Unlike sources ("this is where the
 * answer comes from"), these say "this also covers it".
 */
export function AnswerPointers({
  pointers,
  target,
  className,
}: {
  pointers?: AnswerPointer[];
  target?: "_blank";
  className?: string;
}) {
  if (!pointers?.length) return null;

  return (
    <section aria-label="Also covers this" className={cn("not-prose", className)}>
      <h3 className="mb-1 text-xs font-medium text-muted-foreground">Also covers this</h3>
      <ul>
        {pointers.map((pointer) => (
          <li key={`${pointer.videoId}-${pointer.time}`}>
            <Link
              href={buildVideoUrl({ id: pointer.videoId, slug: pointer.slug }, { time: pointer.time })}
              target={target}
              className={cn(
                "-mx-2 flex items-center gap-3 rounded-lg p-2 transition-colors",
                "hover:bg-foreground/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              )}
            >
              <span className="relative aspect-video w-20 shrink-0 overflow-hidden rounded-md bg-foreground/10">
                {pointer.still && (
                  // Plain img like the sources rail: signed stills come from any host.
                  <img src={pointer.still} alt="" className="absolute inset-0 h-full w-full object-cover" />
                )}
              </span>
              <span className="min-w-0">
                <span className="line-clamp-2 text-sm font-medium leading-snug text-foreground">
                  {pointer.title}
                </span>
                <span className="block text-xs tabular-nums text-muted-foreground">
                  {formatDuration(pointer.time)}
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
