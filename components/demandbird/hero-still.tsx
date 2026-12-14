"use client";

import { useEffect, useRef, useState } from "react";

/**
 * The episode still. On hover it cycles through moments where everyone is
 * laughing, picked from the episode's funniest bits, then settles back.
 * Reduced motion: stays on the still.
 */
export function HeroStill({ still, smiles, alt }: { still: string; smiles: string[]; alt: string }) {
  const frames = [still, ...smiles];
  const [index, setIndex] = useState(0);
  const [warm, setWarm] = useState(false);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  const stop = () => {
    if (timer.current) clearInterval(timer.current);
    timer.current = null;
    setIndex(0);
  };
  const start = () => {
    setWarm(true);
    if (timer.current || smiles.length === 0) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setIndex(1);
    timer.current = setInterval(() => setIndex((i) => (i % smiles.length) + 1), 1100);
  };
  useEffect(() => stop, []);

  return (
    <span className="relative block" onMouseEnter={start} onMouseLeave={stop} onFocus={start} onBlur={stop}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={still} alt={alt} className="block w-full" />
      {warm &&
        frames.slice(1).map((src, i) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={src}
            src={src}
            alt=""
            aria-hidden="true"
            className={`absolute inset-0 w-full transition-opacity duration-300 ${index === i + 1 ? "opacity-100" : "opacity-0"}`}
          />
        ))}
    </span>
  );
}
