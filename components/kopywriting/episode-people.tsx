import Link from "next/link";
import { HOST, interviewFor, peopleOf, type Person } from "@/lib/kopywriting/show";
import { Face } from "./face";

function hrefOf(p: Person) {
  if (p.x) return `https://x.com/${p.x}`;
  return p.website || p.linkedin || undefined;
}

/**
 * On an interview page: who was on it, with a way to ask each guest. Renders
 * nothing for videos that are not in the roster.
 */
export function EpisodePeople({ video }: { video: { title: string; thumbnail?: string | null; legacyVideoUrl?: string | null } }) {
  const interview = interviewFor(video);
  if (!interview) return null;
  const guests = peopleOf(interview);
  const people = [HOST, ...guests];

  return (
    <div className="mb-8 flex max-w-[72ch] flex-col gap-5">
      <div className="flex flex-wrap gap-3">
        {people.map((p) => {
          const href = hrefOf(p);
          const inner = (
            <>
              <Face person={p} size={40} />
              <span className="flex flex-col leading-tight">
                <b className="text-sm">{p.name}</b>
                <span className="text-xs text-muted-foreground">{p.role}</span>
              </span>
            </>
          );
          const cls = "k-card flex items-center gap-3 rounded-full py-1.5 pl-1.5 pr-4";
          return href ? (
            <a key={p.slug} href={href} target="_blank" rel="noopener noreferrer" className={`${cls} k-card-hover`}>
              {inner}
            </a>
          ) : (
            <span key={p.slug} className={cls}>
              {inner}
            </span>
          );
        })}
      </div>
      {guests.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {guests.map((p) => {
            const q = p.ask ?? `What was ${p.name.split(" ")[0]}'s best advice in this interview?`;
            return (
              <Link
                key={p.slug}
                href={`/ask?q=${encodeURIComponent(q)}`}
                className="rounded-full border-2 border-[var(--input)] bg-[#fffaf0] px-3.5 py-1.5 text-[13px] hover:border-[var(--ink-line)]"
              >
                <b>Ask:</b> “{q}” <span className="text-[var(--accent-text)]">→</span>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
