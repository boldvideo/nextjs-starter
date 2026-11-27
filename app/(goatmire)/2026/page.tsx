import Link from "next/link";
import { PROGRAMMES, getAvailable, formatDuration, speakerLine, talkHref, type TalkEntry } from "@/lib/goatmire";
import { Header26, Temperature } from "@/components/goatmire/chrome";
import { Watched } from "@/components/goatmire/watched";

export const revalidate = 60;
export const metadata = {
  title: "2026",
  description: "Goatmire 2026, September 28th to October 3rd, Varberg.",
  openGraph: { title: "Goatmire 2026", description: "Goatmire 2026, September 28th to October 3rd, Varberg." },
};

export default async function Index2026() {
  const videos = await getAvailable(2026);
  // Only what Lars has published is listed; days without a published talk are left out.
  const days = PROGRAMMES[2026].days
    .map((day) => ({
      day,
      talks: day.entries.filter((e): e is TalkEntry => e.kind === "talk" && Boolean(videos[e.slug])),
    }))
    .filter((d) => d.talks.length > 0);

  return (
    <div className="y26 page26">
      <Temperature />
      <Header26 />
      <div className="gallery26">
        <div className="intro26">
          <p className="when">September 28th to October 3rd, 2026 · Varberg, Sweden</p>
        </div>
        {days.length === 0 && <p className="none26">No talks published yet.</p>}
        {days.map(({ day, talks }) => (
          <section key={day.id} id={day.id} className="day26">
            <header>
              <h2>{day.title}</h2>
            </header>
            <div className="grid26">
              {talks.map((e) => {
                const v = videos[e.slug];
                return (
                  <Link className="c26" key={e.slug} href={talkHref(2026, e)}>
                    <span className="thumb">
                      {v.thumbnail ? <img src={v.thumbnail} alt="" loading="lazy" /> : null}
                      {v.duration > 0 && <span className="dur">{formatDuration(v.duration)}</span>}
                      <Watched videoId={v.id} />
                    </span>
                    <span className="t">{e.title}</span>
                    <span className="who">{speakerLine(e)}</span>
                  </Link>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
