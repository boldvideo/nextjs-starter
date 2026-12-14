"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { SearchBar } from "@/components/search-bar";
import { ThemeToggle } from "@/components/theme-toggle";
import { SHOW } from "@/lib/demandbird/show";
import { useSettings } from "@/components/providers/settings-provider";
import { getPortalConfig } from "@/lib/portal-config";

const SITE = "https://demandbird.com";
const APP = "https://app.demandbird.com";

/** Their own wordmark: light and dark files, swapped by the theme class. */
export function Wordmark({ className = "h-[26px] w-auto" }: { className?: string }) {
  return (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/demandbird/wordmark-light.png" alt="DemandBird" className={`${className} dark:hidden`} />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/demandbird/wordmark-dark.png" alt="DemandBird" className={`${className} hidden dark:block`} />
    </>
  );
}

/**
 * demandbird.com's own header, then a slim bar for the show. Fixed, and
 * exactly --header-height tall so the starter's layouts below line up.
 */
export function SiteHeader() {
  const path = usePathname() || "/";
  // demandbird.com is light only; Bold forces that, so a toggle would do nothing.
  const { showToggle } = getPortalConfig(useSettings()).theme;
  const tab = (href: string, label: string) => {
    const active = href === "/" ? path === "/" || path.startsWith("/v/") : path.startsWith(href);
    return (
      <Link
        href={href}
        className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
          active ? "bg-raised text-foreground" : "text-muted-foreground hover:text-foreground"
        }`}
      >
        {label}
      </Link>
    );
  };

  return (
    <header className="fixed inset-x-0 top-0 z-40 h-[var(--header-height)] flex flex-col">
      <div className="h-[64px] border-b border-border bg-sunken/90 backdrop-blur">
        <div className="mx-auto flex h-full max-w-[1200px] items-center gap-6 px-5 md:px-8">
          <a href={SITE} className="flex flex-1 items-center" aria-label="DemandBird home">
            <Wordmark />
          </a>
          <nav aria-label="DemandBird" className="hidden items-center gap-6 text-sm text-muted-foreground lg:flex">
            <a href={`${SITE}/platforms/`} className="hover:text-foreground">Platforms</a>
            <a href={`${SITE}/use-cases/content-production/`} className="hover:text-foreground">Use Cases</a>
            <a href={`${SITE}/agencies/`} className="hover:text-foreground">Agencies</a>
            <a href={`${SITE}/pricing/`} className="hover:text-foreground">Pricing</a>
            <a href={`${APP}/users/sign_in`} className="hover:text-foreground">Sign in</a>
          </nav>
          <a
            href={APP}
            className="rounded-full bg-primary px-5 py-2 text-sm font-medium text-primary-foreground hover:opacity-90"
          >
            Start Free Trial
          </a>
        </div>
      </div>
      <div className="h-[52px] border-b border-border bg-background/95 backdrop-blur">
        <div className="mx-auto flex h-full max-w-[1200px] items-center gap-4 px-5 md:px-8">
          <Link href="/" className="font-heading text-[18px] font-medium tracking-[-0.01em] whitespace-nowrap">
            {SHOW.name}
          </Link>
          <nav aria-label={SHOW.name} className="flex flex-1 items-center gap-1">
            {tab("/", "Episodes")}
            {tab("/ask", "Ask Birdie")}
          </nav>
          <SearchBar placeholder="Search episodes…" className="hidden w-56 sm:flex" />
          {showToggle && <ThemeToggle />}
        </div>
      </div>
    </header>
  );
}

const COLUMNS: [string, [string, string][]][] = [
  ["Product", [["Pricing", "/pricing/"], ["Platforms", "/platforms/"], ["Free Tools", "/tools/"], ["Alternatives", "/alternatives/"]]],
  ["Use cases", [["Content Production", "/use-cases/content-production/"], ["Scheduling", "/use-cases/scheduling/"], ["Analytics", "/use-cases/analytics/"], ["Team Collaboration", "/use-cases/team-collaboration/"], ["Public Feed", "/use-cases/public-feed/"]]],
  ["MCP & API", [["LinkedIn MCP", "/integrations/linkedin-mcp/"], ["Twitter MCP", "/integrations/twitter-mcp/"], ["Bluesky MCP", "/integrations/bluesky-mcp/"], ["MCP Showcase", "/mcp-showcase/"], ["MCP Docs", "/docs/mcp/"], ["API Docs", "/docs/"]]],
  ["Company", [["About", "/about/"], ["Agencies", "/agencies/"], ["Partners", "/partners/"], ["Contact", "/contact/"], ["Resources", "/resources/"]]],
];

/** demandbird.com's footer, with the show linked under Company. */
export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-sunken text-[13px] text-muted-foreground">
      <div className="mx-auto flex max-w-[1200px] flex-wrap gap-12 px-5 pb-6 pt-12 md:px-8">
        <div className="flex flex-[1_1_240px] flex-col gap-3">
          <Wordmark className="h-6 w-auto self-start" />
          <span>Social media management for creators, teams, and agencies.</span>
        </div>
        <div className="grid flex-[3_1_560px] grid-cols-2 gap-6 sm:grid-cols-4">
          {COLUMNS.map(([title, links]) => (
            <div key={title} className="flex flex-col gap-2.5">
              <h4 className="mb-1 font-sans text-[13px] font-semibold text-foreground">{title}</h4>
              {links.map(([label, href]) => (
                <a key={label} href={`${SITE}${href}`} className="hover:text-foreground">{label}</a>
              ))}
              {title === "Company" && (
                <Link href="/" className="font-medium text-[var(--accent-text)]">{SHOW.name}</Link>
              )}
            </div>
          ))}
        </div>
      </div>
      <div className="mx-auto flex max-w-[1200px] flex-wrap justify-between gap-3 border-t border-border px-5 py-5 md:px-8">
        <span>© {new Date().getFullYear()} DemandBird · Made with ♥ by <a href="https://wildfront.co" className="hover:text-foreground">Wildfront</a></span>
        <span className="flex gap-5">
          <a href={`${SITE}/privacy-policy/`} className="hover:text-foreground">Privacy</a>
          <a href={`${SITE}/terms/`} className="hover:text-foreground">Terms</a>
          <a href={`${SITE}/security/`} className="hover:text-foreground">Security</a>
          <a href="https://bold.video" className="hover:text-foreground">Powered by Bold</a>
        </span>
      </div>
    </footer>
  );
}
