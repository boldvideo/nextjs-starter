import Link from "next/link";
import type { Video } from "@boldvideo/bold-js";
import { Play } from "lucide-react";
import { getCanonicalVideoPath } from "@/lib/video-path";
import { HOST, NEXT_EPISODE, PEOPLE, SHOW, episodeFor, guests, type Person, type ShowEpisode } from "@/lib/demandbird/show";
import { AskBox } from "./ask-box";
import { HeroStill } from "./hero-still";
import { SiteFooter } from "./site-chrome";

// Same as the conversation starters set in Bold for this account.
const STARTERS = [
  "Is my LinkedIn reach dropping, or is it me?",
  "Is it OK to use AI for my posts?",
  "Does scheduling posts hurt my reach?",
  "Which LinkedIn KPI actually matters?",
];

const mono = "font-mono text-[12px] tracking-[0.02em]";

function fmtDate(iso: string) {
  return new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }).toUpperCase();
}

function fmtLen(seconds?: number | null) {
  if (!seconds) return "";
  const s = Math.round(seconds);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const r = String(s % 60).padStart(2, "0");
  return h ? `${h}:${String(m).padStart(2, "0")}:${r}` : `${m}:${r}`;
}

function Face({ person, size, className = "" }: { person: Person; size: number; className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={person.photo}
      alt={person.name}
      width={size}
      height={size}
      className={`shrink-0 rounded-full object-cover ${className}`}
      style={{ width: size, height: size }}
    />
  );
}

function LinkedInIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="currentColor">
      <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13ZM7.12 20.45H3.56V9h3.56v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0Z" />
    </svg>
  );
}

/** Credits, not buttons: overlapping faces, then names that open LinkedIn. */
function Byline({ people }: { people: Person[] }) {
  const [host, ...guests] = people;
  const name = (p: Person) => (
    <a
      key={p.slug}
      href={p.linkedin}
      target="_blank"
      rel="noopener noreferrer"
      title={`${p.name} · ${p.role} · LinkedIn`}
      className="group/name inline-flex items-baseline gap-1 font-medium text-foreground decoration-[var(--signal-line)] underline-offset-4 hover:underline"
    >
      {p.name}
      <LinkedInIcon className="h-3 w-3 self-center text-muted-foreground opacity-60 transition-opacity group-hover/name:opacity-100 group-hover/name:text-[#0A66C2] dark:group-hover/name:text-[#70B5F9]" />
    </a>
  );
  return (
    <div className="flex items-center gap-3.5">
      <span className="flex shrink-0">
        {people.map((p, i) => (
          <Face key={p.slug} person={p} size={40} className={`ring-2 ring-background ${i ? "-ml-2.5" : ""}`} />
        ))}
      </span>
      <span className="text-[15px] leading-snug text-muted-foreground">
        {name(host)} with{" "}
        {guests.map((g, i) => (
          <span key={g.slug}>
            {i > 0 && (i === guests.length - 1 ? " and " : ", ")}
            {name(g)}
          </span>
        ))}
      </span>
    </div>
  );
}

interface Row {
  show: ShowEpisode;
  video: Video;
  href: string;
}

export function DemandbirdHome({ videos }: { videos: Video[] }) {
  const rows: Row[] = [];
  const shorts: Video[] = [];
  for (const v of videos) {
    const show = episodeFor(v.title);
    if (show) rows.push({ show, video: v, href: getCanonicalVideoPath(v.slug || v.id) });
    else shorts.push(v);
  }
  rows.sort((a, b) => b.show.date.localeCompare(a.show.date));
  const latest = rows[0];
  const latestPeople = latest ? [HOST, ...latest.show.guests.map((g) => PEOPLE[g])] : [];
  const next = PEOPLE[NEXT_EPISODE.guest];
  const wall = guests();
  const total = rows.reduce((n, r) => n + (r.video.duration || 0), 0);

  return (
    <div className="h-full overflow-y-auto bg-background text-foreground">
    <div className="flex min-h-full flex-col">
      <main className="mx-auto flex w-full max-w-[1200px] flex-1 flex-col gap-14 px-5 pb-24 pt-12 md:px-8">
        {latest && (
          <section className="flex flex-wrap items-center gap-12">
            <div className="flex min-w-0 flex-[1_1_360px] flex-col gap-5">
              <span className={`${mono} text-[var(--accent-text)]`}>
                NEWEST EPISODE · {fmtDate(latest.show.date)} · {Math.round((latest.video.duration || 0) / 60)} MIN
              </span>
              <h1 className="font-heading text-[clamp(38px,4.4vw,54px)] font-medium leading-[1.04] tracking-[-0.02em]">
                {latest.video.title.replace(/\s*2026 Edition$/, "")}
              </h1>
              <Byline people={latestPeople} />
              <p className="max-w-[56ch] text-[17px] text-muted-foreground">{latest.video.description}</p>
              <div className="flex flex-wrap gap-3">
                <Link href={latest.href} className="flex items-center gap-2 rounded-full bg-primary px-6 py-3 font-medium text-primary-foreground hover:opacity-90">
                  <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                  Watch the episode
                </Link>
                <Link href={`/ask?q=${encodeURIComponent(`What did they say in "${latest.video.title}"?`)}`} className="rounded-full border border-border bg-surface px-6 py-3 font-medium hover:border-[var(--signal-line)]">
                  Ask what they said
                </Link>
              </div>
            </div>
            <div className="flex min-w-0 flex-[1.6_1_560px] flex-col gap-4">
              <Link href={latest.href} aria-label={`Watch ${latest.video.title}`} className="group relative block rounded-[28px] p-6"
                style={{ background: "radial-gradient(120% 100% at 25% 15%, var(--signal-soft), transparent 70%), var(--raised)" }}>
                <HeroStill
                  still={latest.show.still ?? latest.video.thumbnail}
                  smiles={latest.show.smiles ?? []}
                  alt={`${latestPeople.map((x) => x.name.split(" ")[0]).join(", ")} on DemandBird Live`}
                />
                <span className="pointer-events-none absolute left-1/2 top-1/2 z-10 flex h-20 w-20 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-[0_10px_30px_rgba(26,26,24,0.3)] transition-transform group-hover:scale-105">
                  <Play className="ml-1 h-8 w-8 fill-current" aria-hidden="true" />
                </span>
                <span className={`pointer-events-none absolute bottom-6 right-7 z-10 rounded-full bg-surface/95 px-3 py-1.5 ${mono} text-foreground shadow-sm`}>
                  REPLAY · {fmtLen(latest.video.duration)}
                </span>
              </Link>
            </div>
          </section>
        )}

        <section className="flex flex-wrap items-center gap-5 rounded-[20px] border border-border bg-surface px-6 py-5">
          <Face person={next} size={64} />
          <div className="min-w-0 flex-[1_1_320px]">
            <span className={`${mono} text-[var(--accent-text)]`}>NEXT EPISODE · LIVE ON LINKEDIN · {NEXT_EPISODE.when.toUpperCase()}</span>
            <div className="font-heading text-2xl font-medium leading-tight">
              {NEXT_EPISODE.title}, with {next.name}
            </div>
          </div>
          <a href={NEXT_EPISODE.url} className="rounded-full bg-primary px-5 py-2.5 font-medium text-primary-foreground hover:opacity-90">
            Save your seat
          </a>
        </section>

        <section className="flex flex-col gap-5">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="font-heading text-4xl font-medium tracking-[-0.01em]">Ask the guests</h2>
              <p className="mt-1 text-muted-foreground">Pick someone. Birdie answers from what they actually said on the show, with the moment to watch.</p>
            </div>
            <span className={`${mono} text-muted-foreground`}>{wall.length} GUESTS · {rows.length} EPISODES</span>
          </div>
          <div className="grid grid-cols-[repeat(auto-fill,minmax(170px,1fr))] gap-3.5">
            {wall.map((g) => (
              <Link
                key={g.slug}
                href={`/ask?q=${encodeURIComponent(`${g.name}: ${g.ask ?? "what was your best advice on the show?"}`)}`}
                className="flex flex-col gap-3 rounded-[18px] border border-border bg-surface p-3 transition-colors hover:border-[var(--signal-line)]"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={g.photo} alt={g.name} className="aspect-square w-full rounded-xl object-cover" />
                <span className="flex flex-col gap-0.5 px-1">
                  <b className="text-[15px] font-semibold leading-tight">{g.name}</b>
                  <span className="text-xs text-muted-foreground">{g.role}</span>
                </span>
                {g.ask && (
                  <span className="mt-auto border-t border-border px-1 pb-1 pt-3 text-[13px] leading-snug text-muted-foreground">
                    {g.ask.split(" ").slice(0, -1).join(" ")}{" "}
                    <span className="whitespace-nowrap">
                      {g.ask.split(" ").slice(-1)}
                      <span className="ml-1 text-[var(--accent-text)]" aria-hidden="true">→</span>
                    </span>
                  </span>
                )}
              </Link>
            ))}
          </div>
        </section>

        <section className="flex flex-col gap-5">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="font-heading text-4xl font-medium tracking-[-0.01em]">Episodes</h2>
              <p className="mt-1 text-muted-foreground">Every LinkedIn Live, newest first. Searchable down to the sentence.</p>
            </div>
            <span className={`${mono} text-muted-foreground`}>{rows.length} EPISODES · {Math.floor(total / 3600)} H {Math.round((total % 3600) / 60)} MIN</span>
          </div>
          <div className="grid grid-cols-[repeat(auto-fill,minmax(340px,1fr))] gap-4">
            {rows.map(({ show, video, href }) => (
              <Link key={video.id} href={href} className="flex flex-col gap-3.5 rounded-[20px] border border-border bg-surface p-5 transition-colors hover:border-[var(--signal-line)]">
                <span className="flex items-center gap-2">
                  <Face person={HOST} size={52} />
                  <span className="text-lg text-muted-foreground" aria-hidden="true">×</span>
                  {show.guests.map((g) => (
                    <Face key={g} person={PEOPLE[g]} size={52} />
                  ))}
                </span>
                <span className={`flex justify-between ${mono}`}>
                  <span className="text-[var(--accent-text)]">{fmtDate(show.date)}</span>
                  <span className="text-muted-foreground">{fmtLen(video.duration)}</span>
                </span>
                <span className="font-heading text-[22px] font-medium leading-tight">{video.title}</span>
                <span className="text-[13px] text-muted-foreground">with {show.guests.map((g) => PEOPLE[g].name).join(" · ")}</span>
                <span className="text-sm italic text-muted-foreground">{show.line}</span>
              </Link>
            ))}
          </div>
        </section>

        <section className="flex flex-col gap-4 rounded-[20px] border border-border bg-surface p-6">
          <div className="flex items-center gap-3.5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/demandbird/birdie.png" alt="" className="h-10 w-10 rounded-[10px]" />
            <div>
              <div className="font-semibold">Or just ask Birdie</div>
              <div className="text-[13px] text-muted-foreground">Across every episode, with the moment it was said</div>
            </div>
          </div>
          <AskBox placeholder="What are you trying to make happen on LinkedIn?" starters={STARTERS} />
        </section>

        {shorts.length > 0 && (
          <section className="flex flex-col gap-5">
            <div>
              <h2 className="font-heading text-4xl font-medium tracking-[-0.01em]">Short takes</h2>
              <p className="mt-1 text-muted-foreground">A few minutes each, from the DemandBird channel.</p>
            </div>
            <div className="grid grid-cols-[repeat(auto-fill,minmax(260px,1fr))] gap-4">
              {shorts.map((v) => (
                <Link key={v.id} href={getCanonicalVideoPath(v.slug || v.id)} className="flex flex-col overflow-hidden rounded-2xl border border-border bg-surface hover:border-[var(--signal-line)]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={v.thumbnail} alt="" className="aspect-video w-full object-cover" />
                  <span className="flex justify-between gap-3 px-4 py-3.5">
                    <span className="font-medium">{v.title}</span>
                    <span className={`${mono} text-muted-foreground`}>{fmtLen(v.duration)}</span>
                  </span>
                </Link>
              ))}
            </div>
          </section>
        )}
        <p className="sr-only">{SHOW.intro}</p>
      </main>
      <SiteFooter />
    </div>
    </div>
  );
}
