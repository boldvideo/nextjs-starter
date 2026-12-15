"use client";

/* eslint-disable @next/next/no-img-element */

import Link from "next/link";
import { useMemo, useState } from "react";
import { Play } from "lucide-react";
import type { Person } from "@/lib/kopywriting/show";
import { Face } from "./face";

export interface GridRow {
  key: string;
  href: string;
  thumb: string;
  title: string;
  short: string;
  date: string;
  length: string;
  line: string;
  topics: string[];
  people: Person[];
}

function fmtDate(iso: string) {
  return new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-US", { month: "short", year: "numeric" });
}

/** Every interview, newest first, filterable by topic. */
export function InterviewGrid({ rows, topics }: { rows: GridRow[]; topics: string[] }) {
  const [topic, setTopic] = useState<string | null>(null);
  const shown = useMemo(() => (topic ? rows.filter((r) => r.topics.includes(topic)) : rows), [rows, topic]);

  const chip = (t: string | null, label: string) => (
    <button
      key={label}
      type="button"
      aria-pressed={topic === t}
      onClick={() => setTopic(t)}
      className={`rounded-full border-2 px-3 py-1 text-[13px] font-bold transition-colors ${
        topic === t ? "border-[var(--ink-line)] bg-[var(--ink)] text-white" : "border-[var(--input)] bg-[#fffaf0] hover:border-[var(--ink-line)]"
      }`}
    >
      {label}
    </button>
  );

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by topic">
        {chip(null, "All")}
        {topics.map((t) => chip(t, t))}
      </div>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(290px,1fr))] gap-5">
        {shown.map((r) => (
          <Link key={r.key} href={r.href} className="k-card k-card-hover group flex flex-col overflow-hidden">
            <span className="relative block aspect-video overflow-hidden border-b-2 border-[var(--ink-line)] bg-[var(--ink)]">
              <img src={r.thumb} alt="" loading="lazy" className="h-full w-full object-cover" />
              <span className="absolute bottom-2 left-2 flex h-9 w-9 items-center justify-center rounded-full bg-[#e12959] text-white shadow-lg transition-transform group-hover:scale-110">
                <Play className="ml-0.5 h-4 w-4 fill-current" aria-hidden="true" />
              </span>
              <span className="absolute bottom-2 right-2 rounded bg-black/80 px-1.5 py-0.5 text-[11px] font-bold text-white">{r.length}</span>
            </span>
            <span className="flex flex-1 flex-col gap-2.5 p-4">
              <span className="text-[16px] font-bold leading-snug">{r.short}</span>
              <span className="line-clamp-3 text-[13px] leading-relaxed text-muted-foreground">{r.line}</span>
              <span className="mt-auto flex items-center gap-2.5 pt-1">
                {r.people.slice(0, 2).map((p) => (
                  <Face key={p.slug} person={p} size={30} />
                ))}
                <span className="min-w-0 flex-1 truncate text-[12px]">
                  <b>{r.people.map((p) => p.name).join(" & ") || "Neville Medhora"}</b>
                </span>
                <span className="shrink-0 text-[12px] text-muted-foreground">{fmtDate(r.date)}</span>
              </span>
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
