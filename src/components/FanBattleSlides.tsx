"use client";

// A Fan Battle's banner pictures, taking turns as they do on the app's Home
// card (Pete, Nov 22, 2026): the console publishes them into the Fan Battle
// file, so a battle's pictures show here as soon as they're published there.
//
// The timing is the app's (fan_battle_banner.dart): 4 seconds a picture, the
// first held 1.4 times as long, and a 0.7-second fade between them. The turns
// stop while the pointer is over the pictures or a dot has focus, and with
// Reduce Motion on they don't run at all; the dots still step through. No
// button is drawn over any picture, the "Join your team!" one included.

import Image from "next/image";
import { useEffect, useState } from "react";
import type { Picture } from "@/lib/fanBattle";

const PACE = 4000;
const FIRST_HOLDS = 1.4;

function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(query.matches);
    const change = () => setReduced(query.matches);
    query.addEventListener("change", change);
    return () => query.removeEventListener("change", change);
  }, []);
  return reduced;
}

export default function FanBattleSlides({
  pictures,
  label,
  priority = false,
  sizes,
  className = "",
}: {
  pictures: Picture[];
  /** What the slideshow is, for screen readers ("POR @ NYK pictures"). */
  label: string;
  /** True for the top of the home page, so the first picture loads at once. */
  priority?: boolean;
  sizes: string;
  className?: string;
}) {
  const [shown, setShown] = useState(0);
  const [held, setHeld] = useState(false);
  const reduced = useReducedMotion();
  const turns = pictures.length > 1 && !held && !reduced;

  useEffect(() => {
    if (!turns) return;
    const wait = shown === 0 ? PACE * FIRST_HOLDS : PACE;
    const timer = setTimeout(() => setShown((i) => (i + 1) % pictures.length), wait);
    return () => clearTimeout(timer);
  }, [turns, shown, pictures.length]);

  if (pictures.length === 0) return null;
  const first = pictures[0];

  return (
    <div
      className={className}
      role="region"
      aria-roledescription="slideshow"
      aria-label={label}
      onMouseEnter={() => setHeld(true)}
      onMouseLeave={() => setHeld(false)}
      onFocus={() => setHeld(true)}
      onBlur={() => setHeld(false)}
    >
      <div
        className="relative w-full overflow-hidden rounded-lg bg-black"
        style={{ aspectRatio: `${first.width} / ${first.height}` }}
      >
        {pictures.map((p, i) => (
          <Image
            key={p.url}
            src={p.url}
            alt={p.alt}
            width={p.width}
            height={p.height}
            sizes={sizes}
            unoptimized
            priority={priority && i === 0}
            aria-hidden={i !== shown}
            className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ease-in-out ${
              i === shown ? "opacity-100" : "opacity-0"
            }`}
          />
        ))}
      </div>
      {pictures.length > 1 && (
        <div className="mt-3 flex justify-center gap-1">
          {pictures.map((p, i) => (
            <button
              key={p.url}
              type="button"
              onClick={() => setShown(i)}
              aria-label={`Picture ${i + 1} of ${pictures.length}`}
              aria-current={i === shown ? "true" : undefined}
              className="grid h-7 w-7 place-items-center rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
            >
              <span
                aria-hidden
                className={`block h-2.5 rounded-full transition-all duration-300 ${
                  i === shown ? "w-6 bg-[var(--accent)]" : "w-2.5 bg-white/35"
                }`}
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
