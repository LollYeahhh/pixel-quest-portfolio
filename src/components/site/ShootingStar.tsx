"use client";

/**
 * Hero shooting star: once a minute it streaks across the sky from a random spot.
 * The first one comes ~8s after the page opens. The streak itself is the CSS
 * animation `.shooting-star` in globals.css; changing `key` replays it.
 * Skipped for visitors who turned animations off.
 */
import { useEffect, useState } from "react";

const EVERY_MS = 60_000;
const FIRST_MS = 8_000;

type Shot = { id: number; top: number; left: number };

export function ShootingStar() {
  const [shot, setShot] = useState<Shot | null>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // Random start in the upper sky (kept above the player card); it travels 300px left and 150px down from there.
    const fire = () => setShot((s) => ({ id: (s?.id ?? 0) + 1, top: 20 + Math.random() * 90, left: 35 + Math.random() * 55 }));
    let interval: number | undefined;
    const first = window.setTimeout(() => {
      fire();
      interval = window.setInterval(fire, EVERY_MS);
    }, FIRST_MS);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(interval);
    };
  }, []);

  if (!shot) return null;
  return (
    <span
      key={shot.id}
      aria-hidden
      className="shooting-star pointer-events-none absolute hidden h-1 w-24 lg:block"
      style={{ top: shot.top, left: `${shot.left}%` }}
    />
  );
}
