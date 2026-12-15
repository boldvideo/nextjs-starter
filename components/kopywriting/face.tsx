/* eslint-disable @next/next/no-img-element */
import { initials, type Person } from "@/lib/kopywriting/show";

/** A guest's photo, or their initials in marker when we have none. */
export function Face({ person, size, className = "" }: { person: Person; size: number; className?: string }) {
  if (person.photo) {
    return (
      <img
        src={person.photo}
        alt={person.name}
        width={size}
        height={size}
        className={`shrink-0 rounded-full border-2 border-[var(--ink-line)] bg-white object-cover ${className}`}
        style={{ width: size, height: size }}
      />
    );
  }
  return (
    <span
      role="img"
      aria-label={person.name}
      className={`flex shrink-0 items-center justify-center rounded-full border-2 border-[var(--ink-line)] bg-[#fff8e8] font-hand text-foreground ${className}`}
      style={{ width: size, height: size, fontSize: size * 0.42 }}
    >
      {initials(person.name)}
    </span>
  );
}
