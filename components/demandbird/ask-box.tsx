"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";

/** The home page's Ask Birdie composer. Sends the question to /ask. */
export function AskBox({ placeholder, starters }: { placeholder: string; starters: string[] }) {
  const router = useRouter();
  const [q, setQ] = useState("");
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
        className="flex items-center gap-3 rounded-[14px] border border-border bg-sunken px-4 py-3 focus-within:border-[var(--signal-line)]"
      >
        <label htmlFor="ask-birdie" className="sr-only">Ask Birdie</label>
        <input
          id="ask-birdie"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={placeholder}
          className="min-w-0 flex-1 bg-transparent text-base text-foreground outline-none placeholder:text-muted-foreground"
        />
        <button
          type="submit"
          aria-label="Ask"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground hover:opacity-90"
        >
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </form>
      {starters.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {starters.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => go(s)}
              className="rounded-full border border-border bg-background px-3.5 py-1.5 text-[13px] hover:border-[var(--signal-line)]"
            >
              {s}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
