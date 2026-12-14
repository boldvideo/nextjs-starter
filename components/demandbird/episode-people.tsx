import Link from "next/link";
import { HOST, PEOPLE, episodeFor } from "@/lib/demandbird/show";

/**
 * On an episode page: who was on it, and Alex's takeaways. Renders nothing
 * for videos that are not DemandBird Live episodes (shorts, other tenants).
 */
export function EpisodePeople({ title }: { title: string }) {
  const show = episodeFor(title);
  if (!show) return null;
  const people = [HOST, ...show.guests.map((g) => PEOPLE[g])];

  return (
    <div className="mb-8 flex max-w-[70ch] flex-col gap-6">
      <div className="flex flex-wrap gap-3">
        {people.map((p) => (
          <a
            key={p.slug}
            href={p.linkedin}
            className="flex items-center gap-3 rounded-full border border-border bg-surface py-1.5 pl-1.5 pr-4 hover:border-[var(--signal-line)]"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={p.photo} alt="" className="h-10 w-10 rounded-full object-cover" />
            <span className="flex flex-col leading-tight">
              <b className="text-sm font-semibold">{p.name}</b>
              <span className="text-xs text-muted-foreground">{p.role}</span>
            </span>
          </a>
        ))}
      </div>

      {show.takeaways && (
        <div className="flex flex-col gap-3">
          <span className="font-mono text-[12px] tracking-[0.02em] text-[var(--accent-text)]">ALEX’S TAKEAWAYS</span>
          <div className="grid gap-3 sm:grid-cols-3">
            {show.takeaways.map((t) => (
              <div key={t.head} className="rounded-2xl border border-border bg-surface p-4">
                <div className="font-heading text-lg font-medium leading-snug">{t.head}</div>
                <p className="mt-1.5 text-sm text-muted-foreground">{t.body}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {show.guests.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {show.guests.map((g) => {
            const p = PEOPLE[g];
            return (
              <Link
                key={g}
                href={`/ask?q=${encodeURIComponent(`${p.name}: ${p.ask ?? "what was your best advice on the show?"}`)}`}
                className="rounded-full border border-border bg-background px-3.5 py-1.5 text-[13px] hover:border-[var(--signal-line)]"
              >
                Ask {p.name.split(" ")[0]}: “{p.ask}” <span className="text-[var(--accent-text)]">→</span>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
