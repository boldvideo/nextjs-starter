"use client";

/* eslint-disable @next/next/no-img-element -- site icons come from any host */

import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { useCompanyProfile, useCompanyReader } from "@/components/shiftai/company";
import { domainOf, type CompanyProfile } from "@/lib/shiftai/profile";

// "Your business": the visitor's site is read into a copy brief (offer, buyer,
// headline, button, proof), kept in this browser and sent with every question
// as Bold's inline viewer_profile. Answers then apply what Neville and his
// guests said to that business. Nothing is stored on a server.

const STEPS = ["Reading your homepage…", "Reading pricing and about…", "Copying down your headline and button…", "Writing your copy brief…"];
const NO_AUTOFILL = { "data-1p-ignore": true, "data-lpignore": "true", "data-form-type": "other", autoComplete: "off" } as const;

function useStep(active: boolean) {
  const [step, setStep] = useState(0);
  useEffect(() => {
    if (!active) return;
    const id = window.setInterval(() => setStep((n) => Math.min(n + 1, STEPS.length - 1)), 2600);
    return () => {
      window.clearInterval(id);
      setStep(0);
    };
  }, [active]);
  return STEPS[step];
}

export function SiteIcon({ profile, size = 28 }: { profile: CompanyProfile | null; size?: number }) {
  const [broken, setBroken] = useState(false);
  const letter = (profile?.business_name ?? domainOf(profile?.website) ?? "?").trim().charAt(0).toUpperCase();
  if (profile?.icon && !broken) {
    return (
      <img
        src={profile.icon}
        alt=""
        width={size}
        height={size}
        onError={() => setBroken(true)}
        className="shrink-0 rounded-md border border-[var(--ink-line)] bg-white object-cover"
        style={{ width: size, height: size }}
      />
    );
  }
  return (
    <span
      className="flex shrink-0 items-center justify-center rounded-md border-2 border-[var(--ink-line)] bg-[#fff8e8] font-hand text-foreground"
      style={{ width: size, height: size, fontSize: size * 0.6 }}
    >
      {letter}
    </span>
  );
}

/** Website field, or the business it read. Used on the homepage and in the Ask popover. */
export function BusinessBox({ compact = false, onDone }: { compact?: boolean; onDone?: () => void }) {
  const [profile, save] = useCompanyProfile();
  const { state, read } = useCompanyReader();
  const [url, setUrl] = useState("");
  const [editing, setEditing] = useState(false);
  const step = useStep(state.phase === "reading");
  const reading = state.phase === "reading";

  if (profile && !editing) {
    return (
      <div className="flex flex-col gap-3">
        <div className="flex items-start gap-3">
          <SiteIcon profile={profile} size={36} />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-baseline gap-x-2">
              <b className="text-[15px]">{profile.business_name || domainOf(profile.website)}</b>
              <span className="text-[12px] text-muted-foreground">{domainOf(profile.website)}</span>
            </div>
            {profile.summary && <p className="mt-0.5 text-[13px] leading-snug text-muted-foreground">{profile.summary}</p>}
          </div>
          <button
            type="button"
            onClick={() => save(null)}
            aria-label="Remove your business"
            className="rounded-md p-1 text-muted-foreground hover:bg-black/5 hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        {!compact && profile.facts && profile.facts.length > 0 && (
          <dl className="grid gap-2 text-[13px] sm:grid-cols-3">
            {profile.facts.map((f) => (
              <div key={f.label} className="rounded-md border border-dashed border-[var(--input)] bg-[#fffaf0] px-3 py-2">
                <dt className="font-hand text-[16px] leading-none text-[var(--accent-text)]">{f.label}</dt>
                <dd className="mt-1 line-clamp-3 leading-snug">{f.value}</dd>
              </div>
            ))}
          </dl>
        )}
        <label className="flex flex-col gap-1 text-[13px]">
          <span className="font-bold">What are you working on? <span className="font-normal text-muted-foreground">(optional)</span></span>
          <input
            {...NO_AUTOFILL}
            defaultValue={profile.goal ?? ""}
            onBlur={(e) => save({ ...profile, goal: e.target.value.trim() || undefined })}
            placeholder="A launch email for our new course"
            className="h-10 rounded-md border-2 border-[var(--input)] bg-white px-3 text-[15px] outline-none focus:border-[var(--ink-line)]"
          />
        </label>
        <p className="text-[12px] text-muted-foreground">
          Every answer on this site now speaks to {profile.business_name || "your business"}. Kept in this browser only.{" "}
          <button type="button" className="underline underline-offset-2 hover:text-foreground" onClick={() => setEditing(true)}>
            Use a different site
          </button>
        </p>
      </div>
    );
  }

  return (
    <form
      className="flex flex-col gap-2"
      onSubmit={async (e) => {
        e.preventDefault();
        if (!url.trim() || reading) return;
        if (await read(url.trim())) {
          setEditing(false);
          setUrl("");
          onDone?.();
        }
      }}
    >
      <label htmlFor="k-biz-url" className="text-[13px] font-bold">
        Your website
      </label>
      <div className="flex flex-wrap gap-2">
        <input
          id="k-biz-url"
          {...NO_AUTOFILL}
          inputMode="url"
          value={url}
          disabled={reading}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="yourbusiness.com"
          className="h-11 min-w-0 flex-[1_1_200px] rounded-md border-2 border-[var(--ink-line)] bg-white px-3 text-[16px] outline-none placeholder:text-[var(--dim)] focus:shadow-[0_0_0_3px_var(--signal-soft)]"
        />
        <button
          type="submit"
          disabled={reading || !url.trim()}
          className="k-btn h-11 bg-[var(--ink)] text-white hover:bg-black disabled:opacity-50"
        >
          {reading ? "Reading…" : "Read my site"}
        </button>
      </div>
      <p className="min-h-[18px] text-[12px] text-muted-foreground" aria-live="polite">
        {state.phase === "reading" && (state.found ? `Got it: ${state.found}` : step)}
        {state.phase === "error" && <span className="text-[var(--accent-text)]">{state.message}</span>}
        {state.phase === "idle" && "We read a few public pages, once. Nothing is saved on a server."}
      </p>
      {editing && (
        <button type="button" className="self-start text-[12px] underline underline-offset-2" onClick={() => setEditing(false)}>
          Keep {profile?.business_name || "the current site"}
        </button>
      )}
    </form>
  );
}

/** The Ask page's seat: "+ Your business" when empty, the business when set; opens the box in a popover. */
export function BusinessPill() {
  const [profile] = useCompanyProfile();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className={`flex h-9 items-center gap-2 rounded-full border-2 px-3 text-[13px] font-bold transition-colors ${
          profile ? "border-[var(--ink-line)] bg-white" : "border-dashed border-[var(--ink-line)] bg-transparent hover:bg-white"
        }`}
      >
        {profile ? (
          <>
            <SiteIcon profile={profile} size={20} />
            <span className="max-w-[140px] truncate">{profile.business_name || domainOf(profile.website)}</span>
          </>
        ) : (
          <>＋ Your business</>
        )}
      </button>
      {open && (
        <div className="k-card absolute right-0 top-11 z-50 w-[min(92vw,420px)] p-4">
          {!profile && (
            <>
              <p className="font-hand text-[24px] leading-tight">Make the answers about your business</p>
              <p className="mb-3 mt-1 text-[13px] text-muted-foreground">
                Paste your site. Every answer then applies Neville&apos;s advice to your offer, headline and buyer.
              </p>
            </>
          )}
          <BusinessBox compact onDone={() => setOpen(false)} />
        </div>
      )}
    </div>
  );
}
