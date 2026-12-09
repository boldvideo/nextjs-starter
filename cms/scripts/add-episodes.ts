// Adds new episodes (and the people in them) from scripts/seed-data.json
// without touching anything that is already in the dataset. Unlike seed.ts it
// never rewrites existing documents, so stories edited in the Studio or
// written by the crux script stay as they are.
//   npx sanity exec scripts/add-episodes.ts --with-user-token -- 13 14 15
import { getCliClient } from "sanity/cli";
import { createReadStream, existsSync, readFileSync } from "node:fs";
import { basename } from "node:path";

type Seed = Record<string, any>;

const client = getCliClient({ apiVersion: "2025-02-19" }).withConfig({ useCdn: false });
const data: Seed = JSON.parse(readFileSync(new URL("./seed-data.json", import.meta.url), "utf8"));
const numbers = process.argv.slice(2).map(Number).filter(Number.isInteger);

const ref = (id: string) => ({ _type: "reference", _ref: id, _key: id.replace(/\W/g, "") });

async function image(path?: string | null) {
  if (!path || !existsSync(path)) return undefined;
  const asset = await client.assets.upload("image", createReadStream(path), { filename: basename(path) });
  return { _type: "image", asset: { _type: "reference", _ref: asset._id } };
}

async function main() {
  if (!numbers.length) throw new Error("Name the episode numbers to add, e.g. 13 14");
  const episodes = data.episodes.filter((e: Seed) => numbers.includes(e.number));
  if (episodes.length !== numbers.length) throw new Error("Not every episode is in seed-data.json");

  const existing: string[] = await client.fetch(`*[_type in ["episode", "person"]]._id`);
  const taken = episodes.filter((e: Seed) => existing.includes(e._id));
  if (taken.length && !process.env.REPLACE) {
    throw new Error(`Already in the dataset: ${taken.map((e: Seed) => e._id).join(", ")}. Set REPLACE=1 to rewrite them.`);
  }

  const tx = client.transaction();
  const slugs = new Set<string>(episodes.flatMap((e: Seed) => [...e.hotSeat, ...e.cohosts]));
  let people = 0;

  for (const p of data.people.filter((p: Seed) => slugs.has(p.slug))) {
    if (existing.includes(p._id)) continue; // a returning guest keeps their document
    people += 1;
    tx.create({
      _id: p._id,
      _type: "person",
      name: p.name,
      slug: { _type: "slug", current: p.slug },
      company: p.company,
      companyUrl: p.companyUrl ?? undefined,
      x: p.x ?? undefined,
      photo: await image(p.photo),
    });
  }

  for (const e of episodes) {
    const key = `e${String(e.number).padStart(2, "0")}`;
    const extra = data[key] ?? {};
    tx.createOrReplace({
      _id: e._id,
      _type: "episode",
      number: e.number,
      title: e.title,
      boldSlug: e.boldSlug,
      youtubeId: e.youtubeId,
      publishedAt: e.publishedAt,
      company: e.company,
      host: { _type: "reference", _ref: "person-jason-cohen" },
      hotSeat: e.hotSeat.map((s: string) => ref(`person-${s}`)),
      cohosts: e.cohosts.map((s: string) => ref(`person-${s}`)),
      logline: { quote: e.logline.quote, at: e.logline.at ?? undefined },
      crux: extra.crux,
      moments: (extra.moments ?? []).map((m: Seed) => ({
        _key: m.slug.replace(/-/g, "").slice(0, 24),
        _type: "moment",
        quote: m.quote,
        at: m.at,
        slug: { _type: "slug", current: m.slug },
        speaker: { _type: "reference", _ref: `person-${m.speaker}` },
      })),
      tools: (data.episodeTools[key] ?? []).map((id: string) => ref(id)),
    });
  }

  const res = await tx.commit();
  console.log(`added ${episodes.length} episodes and ${people} people (${res.results.length} documents)`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
