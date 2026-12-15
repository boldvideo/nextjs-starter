// Neville Medhora's interviews: what Bold does not hold yet.
// Titles, descriptions, dates, chapters and transcripts come from Bold.
// This file adds the people around them (role, photo, links), a short title,
// one line and topic tags per interview, and kopywriting.com's own links.
// Source: roster.json, built from the YouTube descriptions on 2026-12-15.

import roster from "./roster.json";

export interface Person {
  slug: string;
  name: string;
  company: string;
  role: string;
  bio: string;
  x: string;
  linkedin: string;
  website: string;
  /** Path under /public, or "" when we have no photo. */
  photo: string;
  /** A question their interview answers, for "Ask a guest". Checked against the transcript. */
  ask?: string;
}

export interface Interview {
  /** YouTube video id, the join key to Bold (see `youtubeIdOf`). */
  id: string;
  title: string;
  short: string;
  date: string;
  guests: string[];
  topics: string[];
  line: string;
  /** Length on YouTube, used until Bold has the duration. */
  seconds: number;
}

export const PEOPLE: Record<string, Person> = Object.fromEntries(
  (roster.people as Person[]).map((p) => [p.slug, p])
);

export const HOST = PEOPLE["neville-medhora"];

export const INTERVIEWS: Interview[] = (roster.episodes as Interview[])
  .slice()
  .sort((a, b) => b.date.localeCompare(a.date));

const BY_ID = new Map(INTERVIEWS.map((i) => [i.id, i]));

export const SITE = {
  home: "https://kopywriting.com/",
  join: "https://kopywriting.com/join/",
  officeHours: "https://kopywriting.com/events/",
  youtube: "https://www.youtube.com/@kopywriting",
  nav: [
    { emoji: "✏️", label: "Submit Copy For Review", url: "https://kopywriting.com/post/" },
    { emoji: "🗓️", label: "Next Office Hours", url: "https://kopywriting.com/events/" },
    { emoji: "🗣️", label: "Community Feed", url: "https://kopywriting.com/home/" },
    { emoji: "🏆", label: "Wins", url: "https://kopywriting.com/wins/" },
  ],
  footer: [
    { label: "Kopywriting.com", url: "https://kopywriting.com/" },
    { label: "Weekly Newsletter", url: "https://kopywriting.com/newsletter/" },
    { label: "YouTube", url: "https://www.youtube.com/@kopywriting" },
    { label: "Contact Us", url: "https://kopywriting.com/contact/" },
    { label: "Cookies", url: "https://kopywriting.com/cookies/" },
  ],
};

const YT_ID_RE = /^[A-Za-z0-9_-]{11}$/;

/** The YouTube id Bold kept for an imported video (legacy URL, else the import thumbnail path). */
export function youtubeIdOf(video: { thumbnail?: string | null; legacyVideoUrl?: string | null }): string | null {
  const url = video.legacyVideoUrl;
  if (url) {
    try {
      const u = new URL(url);
      const id = u.hostname === "youtu.be" ? u.pathname.slice(1) : u.searchParams.get("v");
      if (id && YT_ID_RE.test(id)) return id;
    } catch {
      // fall through
    }
  }
  const m = video.thumbnail?.match(/\/imports\/[^/]+\/([A-Za-z0-9_-]{11})\//);
  return m ? m[1] : null;
}

export function interviewFor(video: { thumbnail?: string | null; legacyVideoUrl?: string | null; title?: string }): Interview | null {
  const id = youtubeIdOf(video);
  if (id && BY_ID.has(id)) return BY_ID.get(id)!;
  // Fallback: exact title match, for videos whose thumbnail was replaced.
  return INTERVIEWS.find((i) => i.title === video.title) ?? null;
}

export function peopleOf(i: Interview): Person[] {
  return i.guests.map((g) => PEOPLE[g]).filter(Boolean);
}

/** Every guest, most interviews first, then newest. */
export function guests(): { person: Person; count: number; latest: string }[] {
  const seen = new Map<string, { person: Person; count: number; latest: string }>();
  for (const i of INTERVIEWS) {
    for (const g of i.guests) {
      const p = PEOPLE[g];
      if (!p) continue;
      const cur = seen.get(g);
      if (cur) {
        cur.count += 1;
        if (i.date > cur.latest) cur.latest = i.date;
      } else seen.set(g, { person: p, count: 1, latest: i.date });
    }
  }
  return Array.from(seen.values()).sort((a, b) => b.count - a.count || b.latest.localeCompare(a.latest));
}

/** Topic tags across the library, most common first. */
export function topics(): { topic: string; count: number }[] {
  const n = new Map<string, number>();
  for (const i of INTERVIEWS) for (const t of i.topics) n.set(t, (n.get(t) ?? 0) + 1);
  return Array.from(n.entries()).map(([topic, count]) => ({ topic, count })).sort((a, b) => b.count - a.count);
}

export function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("");
}

/** The homepage filters: raw tags from the descriptions, grouped the way his audience shops. */
export const FILTERS: { label: string; tags: string[] }[] = [
  { label: "Copy & email", tags: ["copywriting", "cold email", "email", "email list", "newsletters", "email marketing", "writing", "conversion optimization"] },
  { label: "AI", tags: ["ai", "future of work", "ar and vr"] },
  { label: "SEO & content", tags: ["seo", "aeo", "content marketing", "blogging", "content", "google ads"] },
  { label: "Podcasts & YouTube", tags: ["podcasting", "youtube", "interviewing"] },
  { label: "Social & personal brand", tags: ["social media", "twitter", "personal brand", "creators", "networking", "friendship", "events"] },
  { label: "Business ideas", tags: ["business ideas", "startups", "validation", "local business", "small business", "ecommerce", "shopify", "amazon", "crowdfunding", "retail", "saas", "business models", "agencies", "freelancing", "consulting"] },
  { label: "Books & courses", tags: ["books", "self-publishing", "book marketing", "online courses", "communities", "community", "memberships", "coaching"] },
  { label: "Sales & money", tags: ["sales", "b2b", "pricing", "monetization", "investing", "angel investing", "trading", "crypto", "wealth", "personal finance", "selling a company", "acquisitions", "real estate", "self storage", "credit card points", "travel"] },
];

export function filtersFor(i: Interview): string[] {
  return FILTERS.filter((f) => f.tags.some((t) => i.topics.includes(t))).map((f) => f.label);
}
