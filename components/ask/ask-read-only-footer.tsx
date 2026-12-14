"use client";

import { MessageSquarePlus } from "lucide-react";
import { cn } from "@/lib/utils";

interface AskReadOnlyFooterProps {
  onStartNew: () => void;
  suggestions: string[];
  onSuggestionClick: (suggestion: string) => void;
}

export function AskReadOnlyFooter({
  onStartNew,
  suggestions,
  onSuggestionClick,
}: AskReadOnlyFooterProps) {
  return (
    <div className="flex-shrink-0 border-t border-border/50 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="w-full max-w-3xl mx-auto px-4 py-3 md:px-6 md:py-4">
        {/* One quiet row: what this page is, and the way forward. */}
        <div className="flex items-center justify-between gap-4">
          <p className="text-sm text-muted-foreground">This is a past conversation.</p>
          <button
            onClick={onStartNew}
            className={cn(
              "flex shrink-0 items-center gap-2 px-4 py-2 rounded-full cursor-pointer",
              "bg-primary text-primary-foreground text-sm font-medium",
              "hover:opacity-90 transition-opacity"
            )}
          >
            <MessageSquarePlus className="h-4 w-4" />
            Ask your own question
          </button>
        </div>

        {/* Suggested questions */}
        {suggestions.length > 0 && (
          <div className="mt-3">
            <span className="sr-only">Suggested questions</span>
            {/* Wrapper for full-bleed scroll + optional edge fades */}
            <div className="relative">
              {/* Scroller: horizontal scroll on mobile, wrap on desktop */}
              <div
                className={cn(
                  "flex flex-nowrap gap-2 overflow-x-auto overflow-y-hidden no-scrollbar",
                  "snap-x snap-mandatory scroll-px-4 px-4 -mx-4",
                  "[webkit-overflow-scrolling:touch] overscroll-x-contain touch-pan-x",
                  "md:overflow-visible md:px-0 md:mx-0 md:flex-wrap md:justify-start md:snap-none"
                )}
                aria-label="Suggested questions"
              >
                {suggestions.map((suggestion, index) => (
                  <button
                    key={index}
                    onClick={() => onSuggestionClick(suggestion)}
                    className={cn(
                      "text-[13px] px-3.5 py-1.5 rounded-full border transition-all duration-200 cursor-pointer",
                      "border-border/60 hover:border-primary/50 hover:bg-primary/5 hover:shadow-sm",
                      "text-muted-foreground hover:text-foreground",
                      "flex-none whitespace-nowrap snap-start"
                    )}
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
              {/* Edge fade hints (mobile only) */}
              <div className="pointer-events-none absolute inset-y-0 left-0 w-6 md:hidden bg-gradient-to-r from-background to-transparent" />
              <div className="pointer-events-none absolute inset-y-0 right-0 w-6 md:hidden bg-gradient-to-l from-background to-transparent" />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
