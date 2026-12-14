// DemandBird Live: what Bold does not hold yet.
// Titles, descriptions, air dates, chapters and transcripts come from Bold.
// This file adds the show around them: who was on each episode (with role and
// photo), the one-line summary, takeaways from Alex's own recap emails, and
// the next episode. Edit it in a pull request; it deploys with the site.

export interface Person {
  slug: string;
  name: string;
  role: string;
  linkedin: string;
  /** Path under /public. LinkedIn profile photos, 480px. */
  photo: string;
  /** A question a member might ask this person, for "Ask the guests". */
  ask?: string;
}

export interface ShowEpisode {
  /** Matched against the Bold video's title, case-insensitive prefix. */
  match: string;
  short: string;
  date: string;
  guests: string[];
  line: string;
  takeaways?: { head: string; body: string }[];
  /** The agenda from Alex's invite, used when Bold has no chapters yet. */
  agenda?: string[];
  /** A still from the show for the home hero, under /public. */
  still?: string;
  /** Stills where everyone is laughing, cycled on hover. Same layout as `still`. */
  smiles?: string[];
  resources?: { label: string; url: string }[];
}

export const SHOW = {
  name: "DemandBird Live",
  tagline: "What the heck is happening on LinkedIn?",
  intro:
    "Alex Boyd goes live with the sharpest people on LinkedIn to sort out reach, content and selling. Laid-back, honest about what nobody knows yet, and allergic to slop.",
  eventsUrl: "https://www.linkedin.com/company/demandbird/events/",
};

const p = (slug: string, name: string, role: string, linkedin: string, ask?: string): Person => ({
  slug,
  name,
  role,
  linkedin: `https://www.linkedin.com/in/${linkedin}/`,
  photo: `/demandbird/people/${slug}.jpg`,
  ask,
});

export const PEOPLE: Record<string, Person> = Object.fromEntries(
  [
    p("alex-boyd", "Alex Boyd", "Host · DemandBird", "alexcboyd"),
    p("mandy-mcewen", "Mandy McEwen", "Founder & CEO, Luminetics", "mandymcewen", "Can you still sell on LinkedIn?"),
    p("lindsay-rios", "Lindsay Rios", "Fractional CRO", "lindsayrios", "Is it all Claude now, or can you still sell?"),
    p("lianna-patch", "Lianna Patch", "Punchline Copy", "liannapatch", "How do I make a joke land on LinkedIn?"),
    p("brianna-doe", "Brianna Doe", "LinkedIn creator", "brianna-doe", "Which KPI actually matters?"),
    p("morgan-ingram", "Morgan Ingram", "LinkedIn creator", "morganjingramamp", "How often should I post?"),
    p("richard-van-der-blom", "Richard van der Blom", "LinkedIn algorithm researcher", "richardvanderblom", "Who really converts on LinkedIn?"),
    p("jillian-whitlow", "Jillian Whitlow", "Next guest", "jillian-whitlow"),
  ].map((x) => [x.slug, x])
);

export const HOST = PEOPLE["alex-boyd"];

export const EPISODES: ShowEpisode[] = [
  {
    match: "So... WTF Happened On LinkedIn This Year",
    short: "2026 Edition",
    date: "2026-12-08",
    guests: ["mandy-mcewen", "lindsay-rios"],
    line: "Reach got weird, AI muddied the waters, and nobody seems sure what to post anymore.",
    still: "/demandbird/episode-2026.webp",
    smiles: ["2276", "2273", "3256"].map((t) => `/demandbird/episode-2026-smile-${t}.webp`),
    takeaways: [
      { head: "AI is an assistant", body: "Keep it as an assistant and a back-office employee, not a replacement you hand customer-facing work to." },
      { head: "Show up as yourself", body: "Cadence matters less than reacting authentically. Found it funny? Be funny. Nothing to say? Skip it." },
      { head: "Relationships beat reach", body: "As LinkedIn’s ad revenue rises, offline relationships matter more. Paying to play is fine if it’s well targeted." },
    ],
    agenda: [
      "Reach: is it dropping, and how do you make it stay up?",
      "GTM: can you even sell anymore, or is it all Claude?",
      "Content: what are you supposed to post these days?",
      "Your questions, live",
    ],
  },
  {
    match: "How to Stand Out and Have More Fun on LinkedIn",
    short: "Even kinda funny",
    date: "2026-09-22",
    guests: ["lianna-patch"],
    line: "People still like to laugh after they take a B2B leadership job.",
  },
  {
    match: "The Secret LinkedIn Stats of Top Creators",
    short: "Secret stats",
    date: "2025-05-01",
    guests: ["brianna-doe", "morgan-ingram"],
    line: "Real numbers, how often they post, and the one KPI each thinks matters.",
  },
  {
    match: "The State of LinkedIn 2025",
    short: "State of LinkedIn 2025",
    date: "2025-03-20",
    guests: ["brianna-doe", "morgan-ingram"],
    line: "What works, what’s popular but best avoided, and the data behind it.",
  },
  {
    match: "Fluff vs. Substance",
    short: "Fluff vs. substance",
    date: "2025-02-25",
    guests: ["richard-van-der-blom"],
    line: "Why classic influencer advice can wreck a B2B services business.",
  },
];

export const NEXT_EPISODE = {
  title: "Hooks that earn the scroll-stop",
  guest: "jillian-whitlow",
  /** Shown as written until the date is set. */
  when: "January 2027",
  url: SHOW.eventsUrl,
};

/** The show's guests, newest appearance first, each once (host excluded). */
export function guests(): Person[] {
  const seen = new Set<string>();
  const out: Person[] = [];
  for (const e of EPISODES) for (const g of e.guests) if (!seen.has(g)) { seen.add(g); out.push(PEOPLE[g]); }
  return out;
}

export function episodeFor(title?: string | null): ShowEpisode | null {
  if (!title) return null;
  const t = title.toLowerCase();
  return EPISODES.find((e) => t.startsWith(e.match.toLowerCase())) ?? null;
}
