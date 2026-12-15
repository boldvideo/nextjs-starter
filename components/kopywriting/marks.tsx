// Marker marks in the spirit of kopywriting.com's hand-drawn pages:
// an underline squiggle, a curved arrow and a loose circle. Stroke uses
// currentColor so the caller picks red or ink.

export function Squiggle({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 12" preserveAspectRatio="none" aria-hidden="true" className={className} height="10">
      <path
        d="M2 8 C 30 3, 55 11, 85 6 S 140 3, 165 7 S 190 6, 198 4"
        fill="none"
        stroke="currentColor"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function HandArrow({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 32" aria-hidden="true" className={className} fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 4 C 14 4, 26 9, 31 24" />
      <path d="M24 20 L 31.5 25.5 L 35 17" />
    </svg>
  );
}

export function HandCircle({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 60" preserveAspectRatio="none" aria-hidden="true" className={className} fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round">
      <path d="M62 4 C 25 3, 4 14, 5 31 C 6 50, 40 57, 70 55 C 101 53, 117 42, 115 27 C 113 11, 85 3, 50 6" />
    </svg>
  );
}
