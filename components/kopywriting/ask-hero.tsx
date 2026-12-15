"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useCompanyProfile } from "@/components/shiftai/company";
import { BusinessBox } from "./business";
import { Squiggle, HandArrow } from "./marks";

/** The homepage composer. Sends the question to /ask; the business (if set) rides along from localStorage. */
export function AskHero({ starters }: { starters: string[] }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [bizOpen, setBizOpen] = useState(false);
  const [profile] = useCompanyProfile();
  const go = (text: string) => {
    const t = text.trim();
    if (t) router.push(`/ask?q=${encodeURIComponent(t)}`);
  };

  return (
    <div className="flex flex-col gap-4">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          go(q);
        }}
        className="k-card flex items-center gap-2 p-2 pl-4 focus-within:shadow-[4px_4px_0_rgba(21,9,0,0.9)]"
      >
        <label htmlFor="k-ask" className="sr-only">
          Ask the interviews
        </label>
        <input
          id="k-ask"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Ask about headlines, emails, offers, SEO…"
          autoComplete="off"
          className="h-12 min-w-0 flex-1 bg-transparent text-[16px] outline-none placeholder:text-[var(--dim)] md:text-[17px]"
        />
        <button type="submit" className="k-btn h-12 shrink-0 bg-primary px-5 text-[15px] text-white hover:bg-[#d01919]">
          Ask →
        </button>
      </form>

      <div className="relative flex flex-col gap-2">
        <span className="pointer-events-none absolute -left-[86px] -top-3 hidden items-start gap-1 text-[var(--accent-text)] xl:flex">
          <span className="font-hand text-[19px] leading-none">try one</span>
          <HandArrow className="mt-1 h-7 w-9" />
        </span>
        <div className="flex flex-wrap gap-2">
          {starters.map((s, i) => (
            <button
              key={s}
              type="button"
              onClick={() => go(s)}
              className={`rounded-full border-2 px-3.5 py-1.5 text-left text-[13px] leading-snug transition-colors ${
                i === 0
                  ? "border-[var(--ink-line)] bg-white font-bold hover:bg-[#fff8e8]"
                  : "border-[var(--input)] bg-[#fffaf0] hover:border-[var(--ink-line)]"
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-2 rounded-[10px] border-2 border-dashed border-[var(--input)] bg-[#fffaf0]/70 p-4">
        {profile || bizOpen ? (
          <>
            {!profile && (
              <p className="mb-3 font-hand text-[24px] leading-tight">
                Paste your site. Answers get <span className="relative inline-block">specific<Squiggle className="absolute -bottom-1.5 left-0 w-full text-primary" /></span> to it.
              </p>
            )}
            <BusinessBox />
          </>
        ) : (
          <button type="button" onClick={() => setBizOpen(true)} className="flex w-full flex-wrap items-center gap-x-3 gap-y-1 text-left">
            <span className="font-hand text-[24px] leading-tight">＋ Make the answers about your business</span>
            <span className="text-[13px] text-muted-foreground">
              Paste your website and every answer applies the advice to your offer, headline and buyer.
            </span>
          </button>
        )}
      </div>
    </div>
  );
}
