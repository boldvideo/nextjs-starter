/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import type { Video } from "@boldvideo/bold-js";
import { Play } from "lucide-react";
import { getCanonicalVideoPath } from "@/lib/video-path";
import { FILTERS, HOST, filtersFor, guests, interviewFor, peopleOf, type Interview } from "@/lib/kopywriting/show";
import { AskHero } from "./ask-hero";
import { Face } from "./face";
import { InterviewGrid, type GridRow } from "./interview-grid";
import { HandCircle, Squiggle } from "./marks";
import { SiteFooter } from "./site-chrome";

// What these interviews answer best (checked against the captions on
// 2026-12-15). The first one is the question Marcel's note suggests trying;
// keep it first. The same list is set as the conversation starters in Bold.
const STARTERS = [
  "What makes a cold email actually get a reply?",
  "How did Sam Parr grow The Hustle's email list?",
  "Is SEO still worth it now that AI answers everything?",
  "Should I start a podcast or a YouTube channel?",
  "How do you close a $1M B2B deal?",
];

function fmtLen(seconds?: number | null) {
  if (!seconds) return "";
  const s = Math.round(seconds);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const r = String(s % 60).padStart(2, "0");
  return h ? `${h}:${String(m).padStart(2, "0")}:${r}` : `${m}:${r}`;
}

function thumbOf(video: Video, i: Interview) {
  return video.thumbnail || `https://i.ytimg.com/vi/${i.id}/maxresdefault.jpg`;
}

function guestAsk(name: string, ask?: string) {
  return ask ?? `What was ${name.split(" ")[0]}'s best advice in the interview with Neville?`;
}

export function KopywritingHome({ videos }: { videos: Video[] }) {
  const rows: (GridRow & { interview: Interview; video: Video })[] = [];
  for (const v of videos) {
    const i = interviewFor(v as Video & { legacyVideoUrl?: string | null });
    if (!i) continue;
    rows.push({
      key: v.id,
      href: getCanonicalVideoPath(v.slug || v.id),
      thumb: thumbOf(v, i),
      title: v.title,
      short: i.short,
      date: i.date,
      length: fmtLen(v.duration || i.seconds),
      line: i.line,
      topics: filtersFor(i),
      people: peopleOf(i),
      interview: i,
      video: v,
    });
  }
  rows.sort((a, b) => b.date.localeCompare(a.date));
  const latest = rows[0];
  const inLibrary = new Map<string, number>();
  for (const g of rows.flatMap((r) => r.interview.guests)) inLibrary.set(g, (inLibrary.get(g) ?? 0) + 1);
  const wall = guests()
    .filter((g) => inLibrary.has(g.person.slug))
    .map((g) => ({ ...g, count: inLibrary.get(g.person.slug)! }));
  const hours = Math.round(rows.reduce((n, r) => n + (r.video.duration || r.interview.seconds), 0) / 3600);
  const filters = FILTERS.map((f) => f.label).filter((l) => rows.some((r) => r.topics.includes(l)));
  const famous = ["noah-kagan", "nathan-barry", "tim-soulo", "codie-sanchez", "sam-parr", "jason-cohen"]
    .map((s) => wall.find((g) => g.person.slug === s)?.person.name)
    .filter(Boolean)
    .slice(0, 5);

  return (
    <div className="h-full overflow-y-auto bg-background text-foreground">
      <div className="flex min-h-full flex-col">
        <main className="mx-auto flex w-full max-w-[1200px] flex-1 flex-col gap-16 px-5 pb-24 pt-10 md:px-8 md:pt-14">
          {/* Hero: ask first, watch second. */}
          <section className="grid items-start gap-10 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-14">
            <div className="flex flex-col gap-5">
              <span className="flex items-center gap-3">
                <Face person={HOST} size={44} />
                <span className="text-[13px] leading-snug">
                  <b>Neville Medhora</b>
                  <span className="block text-muted-foreground">
                    {rows.length} interviews{hours >= 20 ? ` · ${hours} hours` : ""} · Kopywriting.com
                  </span>
                </span>
              </span>
              <h1 className="font-hand text-[clamp(44px,6vw,76px)] leading-[0.98] tracking-[-0.005em]">
                Ask Neville and his guests{" "}
                <span className="relative inline-block whitespace-nowrap text-primary">
                  anything
                  <Squiggle className="absolute -bottom-2 left-0 w-full text-primary" />
                </span>
                .
              </h1>
              <p className="max-w-[54ch] text-[16px] leading-[1.6] text-muted-foreground">
                Long talks with {famous.join(", ")} and more, about copy, email, offers and growing a business. Ask a question and
                you get the answer with the exact moment to watch.
              </p>
              <AskHero starters={STARTERS} />
            </div>

            {latest && (
              <div className="flex flex-col gap-3 lg:pt-6">
                <span className="font-hand text-[22px] leading-none text-[var(--accent-text)]">Newest interview ↓</span>
                <Link href={latest.href} className="k-card k-card-hover group block overflow-hidden" aria-label={`Watch ${latest.video.title}`}>
                  <span className="relative block aspect-video overflow-hidden border-b-2 border-[var(--ink-line)] bg-[var(--ink)]">
                    <img src={latest.thumb} alt="" className="h-full w-full object-cover" />
                    <span className="absolute left-1/2 top-1/2 flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-[#e12959] text-white shadow-xl transition-transform group-hover:scale-110">
                      <Play className="ml-1 h-7 w-7 fill-current" aria-hidden="true" />
                    </span>
                    <span className="absolute bottom-2.5 right-2.5 rounded bg-black/80 px-2 py-0.5 text-[12px] font-bold text-white">{latest.length}</span>
                  </span>
                  <span className="flex flex-col gap-2 p-5">
                    <span className="text-[19px] font-bold leading-snug">{latest.short}</span>
                    <span className="text-[14px] leading-relaxed text-muted-foreground">{latest.line}</span>
                    <span className="mt-1 flex items-center gap-2">
                      <Face person={HOST} size={30} />
                      {latest.people.map((p) => (
                        <Face key={p.slug} person={p} size={30} className="-ml-3" />
                      ))}
                      <span className="text-[13px]">
                        Neville with <b>{latest.people.map((p) => p.name).join(" & ")}</b>
                      </span>
                    </span>
                  </span>
                </Link>
                <p className="text-[12px] text-muted-foreground">Plays on YouTube, in YouTube&apos;s own player. Views count on the channel.</p>
              </div>
            )}
          </section>

          {/* Guests */}
          <section className="flex flex-col gap-6">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 className="font-hand text-[44px] leading-none">
                  Pick a{" "}
                  <span className="relative inline-block px-2">
                    guest
                    <HandCircle className="absolute -inset-x-1 -inset-y-2 h-[calc(100%+16px)] w-[calc(100%+8px)] text-primary" />
                  </span>
                </h2>
                <p className="mt-2 text-[14px] text-muted-foreground">Tap a face to ask what they told Neville. Every answer links to the moment they said it.</p>
              </div>
              <span className="text-[13px] font-bold text-muted-foreground">{wall.length} guests</span>
            </div>
            <div className="grid grid-cols-[repeat(auto-fill,minmax(160px,1fr))] gap-4">
              {wall.map(({ person, count }) => (
                <Link
                  key={person.slug}
                  href={`/ask?q=${encodeURIComponent(guestAsk(person.name, person.ask))}`}
                  className="k-card k-card-hover flex flex-col items-center gap-2.5 px-3 pb-4 pt-5 text-center"
                  title={person.bio}
                >
                  <Face person={person} size={76} />
                  <span className="flex flex-col gap-0.5">
                    <b className="text-[14px] leading-tight">{person.name}</b>
                    <span className="text-[12px] leading-snug text-muted-foreground">{person.role}</span>
                  </span>
                  {count > 1 && <span className="font-hand text-[16px] leading-none text-[var(--accent-text)]">{count} interviews</span>}
                </Link>
              ))}
            </div>
          </section>

          {/* Interviews */}
          <section className="flex flex-col gap-6">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 className="font-hand text-[44px] leading-none">All the interviews</h2>
                <p className="mt-2 text-[14px] text-muted-foreground">Newest first. Every word is searchable, and every chapter is a link.</p>
              </div>
              <a href="https://www.youtube.com/@kopywriting" className="text-[13px] font-bold underline underline-offset-4 hover:text-primary">
                The full channel on YouTube →
              </a>
            </div>
            <InterviewGrid rows={rows.map(({ interview: _i, video: _v, ...r }) => r)} topics={filters} />
          </section>
        </main>
        <SiteFooter />
      </div>
    </div>
  );
}

