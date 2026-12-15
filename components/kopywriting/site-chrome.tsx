"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { SearchBar } from "@/components/search-bar";
import { SITE } from "@/lib/kopywriting/show";

/**
 * kopywriting.com's dark sidebar, laid on its side: the gold crest, his own
 * emoji links and the red "Join Copywriting Course" button. Fixed and exactly
 * --header-height tall so the starter's pages line up underneath.
 */
export function SiteHeader() {
  const path = usePathname() || "/";
  const tab = (href: string, emoji: string, label: string) => {
    const active = href === "/" ? path === "/" || path.startsWith("/v/") : path.startsWith(href);
    return (
      <Link
        href={href}
        aria-current={active ? "page" : undefined}
        className={`flex items-center gap-2 whitespace-nowrap rounded-md px-3 py-2 text-[14px] font-bold transition-colors ${
          active ? "bg-white/10 text-white" : "text-white/75 hover:bg-white/5 hover:text-white"
        }`}
      >
        <span aria-hidden="true">{emoji}</span>
        {label}
      </Link>
    );
  };

  return (
    <header className="fixed inset-x-0 top-0 z-40 h-[var(--header-height)] border-b border-black/40 bg-[var(--ink)] text-white">
      <div className="mx-auto flex h-full max-w-[1248px] items-center gap-3 px-4 md:gap-4 md:px-6">
        <Link href="/" aria-label="Kopywriting interviews, home" className="shrink-0">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/kopywriting/logo-crest.png" alt="Kopywriting" className="h-[46px] w-auto" />
        </Link>
        <nav aria-label="Interviews" className="flex items-center gap-1">
          {tab("/", "🎙️", "Interviews")}
          {tab("/ask", "💬", "Ask")}
        </nav>
        <SearchBar placeholder="Search interviews…" className="ml-auto hidden w-60 lg:flex" />
        <nav aria-label="Kopywriting.com" className="hidden items-center gap-0.5 min-[1500px]:flex">
          {SITE.nav.slice(0, 2).map((n) => (
            <a
              key={n.url}
              href={n.url}
              className="flex items-center gap-1.5 whitespace-nowrap rounded-md px-2.5 py-2 text-[13px] font-bold text-white/70 hover:bg-white/5 hover:text-white"
            >
              <span aria-hidden="true">{n.emoji}</span>
              {n.label}
            </a>
          ))}
        </nav>
        <a
          href={SITE.join}
          className="k-btn ml-auto shrink-0 bg-[#e71d1d] py-2 text-[13px] text-white shadow-[0_2px_0_rgba(0,0,0,0.35)] hover:bg-[#d01919] lg:ml-0 md:text-[14px]"
        >
          <span aria-hidden="true" className="h-3.5 w-3.5 rounded-full bg-[#2fc62f] shadow-[inset_0_-2px_0_rgba(0,0,0,0.25)]" />
          <span className="hidden sm:inline">Join Copywriting Course</span>
          <span className="sm:hidden">Join</span>
        </a>
      </div>
    </header>
  );
}

/** kopywriting.com's brown footer, with the way back to his site. */
export function SiteFooter() {
  return (
    <footer className="bg-[var(--footer)] text-[13px] text-[var(--footer-text)]">
      <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-8 px-5 py-10 md:px-8">
        <div className="flex max-w-[460px] flex-col gap-3">
          <span className="font-hand text-[30px] leading-none text-white">Want help with your own copy?</span>
          <span className="leading-relaxed">
            Copywriting Course members get the full lesson library, weekly Office Hours with Neville, and feedback on
            their real pages and emails.
          </span>
          <a href={SITE.join} className="k-btn self-start bg-[#e71d1d] text-white hover:bg-[#d01919]">
            Join Copywriting Course →
          </a>
        </div>
        <nav aria-label="Kopywriting.com" className="flex flex-wrap gap-x-6 gap-y-2">
          {SITE.footer.map((l) => (
            <a key={l.url} href={l.url} className="underline-offset-4 hover:text-white hover:underline">
              {l.label}
            </a>
          ))}
        </nav>
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-[1200px] flex-wrap justify-between gap-3 px-5 py-4 text-[12px] opacity-80 md:px-8">
          <span>© Kopywriting {new Date().getFullYear()}</span>
          <a href="https://bold.video" className="hover:text-white">
            Interview library powered by Bold
          </a>
        </div>
      </div>
    </footer>
  );
}
