"use client";

/**
 * Chrome-style dino runner for the error pages (Figma: "WEB · Error 404 · v2").
 * Press Space / ↑ or tap the ground to start and jump over the pine trees.
 * Hitting a tree ends the run; the next press starts a new one.
 *
 * The loop moves things by writing styles straight to the DOM (refs), so React
 * does not re-render 60 times a second.
 */
import { useEffect, useRef } from "react";

const PX = 8; // size of one sprite pixel, as in the design
const DINO = { w: 27 * PX, h: 31 * PX, left: 60 };
// Only the body and legs can hit a tree (the neck sticks up high).
const HIT = { from: DINO.left + 4 * PX, to: DINO.left + 22 * PX };
const TREES = [
  { px: 10, x: 520 },
  { px: 8, x: 720 },
];
const GRAVITY = 1; // px per frame², at 60 frames per second
const JUMP = 20; // start speed of a jump: peaks about 200px up
const START_SPEED = 7;

type Tree = { el: HTMLImageElement | null; x: number; w: number; h: number };

export function DinoRun({ hiScore }: { hiScore: number }) {
  const area = useRef<HTMLDivElement>(null);
  const dino = useRef<HTMLImageElement>(null);
  const ground = useRef<HTMLDivElement>(null);
  const scoreEl = useRef<HTMLSpanElement>(null);
  const hint = useRef<HTMLParagraphElement>(null);
  const trees = useRef<Tree[]>(TREES.map((t) => ({ el: null, x: t.x, w: 10 * t.px, h: 11 * t.px })));

  useEffect(() => {
    let state: "idle" | "running" | "over" = "idle";
    let y = 0, vy = 0, speed = START_SPEED, distance = 0, frame = 0, last = 0;

    const place = () => {
      if (dino.current) dino.current.style.translate = `0 ${-y}px`;
      for (const t of trees.current) if (t.el) t.el.style.left = `${t.x}px`;
      if (ground.current) ground.current.style.backgroundPositionX = `${-distance}px`;
      if (scoreEl.current) scoreEl.current.textContent = String(Math.floor(distance / 20)).padStart(5, "0");
    };

    const reset = () => {
      y = 0; vy = 0; speed = START_SPEED; distance = 0;
      trees.current.forEach((t, i) => (t.x = TREES[i].x + 200));
    };

    const tick = (now: number) => {
      const steps = Math.min((now - last) / (1000 / 60), 3); // frames passed, capped after a tab switch
      last = now;
      if (state === "running") {
        const width = area.current?.offsetWidth ?? 960;
        vy -= GRAVITY * steps;
        y = Math.max(0, y + vy * steps);
        if (y === 0) vy = 0;
        distance += speed * steps;
        speed += 0.002 * steps;
        for (const t of trees.current) {
          t.x -= speed * steps;
          // Off the left edge: come back from the right after a random gap.
          if (t.x < -t.w) t.x = Math.max(width, ...trees.current.map((o) => o.x)) + 260 + Math.random() * 360;
          const overlaps = t.x + 2 * (t.w / 10) < HIT.to && t.x + 8 * (t.w / 10) > HIT.from;
          if (overlaps && y < t.h * 0.85) {
            state = "over";
            if (hint.current) hint.current.textContent = "Game over · press space or tap to retry";
          }
        }
        place();
      }
      frame = requestAnimationFrame(tick);
    };

    const press = () => {
      if (state === "over") reset();
      if (state !== "running") {
        state = "running";
        if (hint.current) hint.current.textContent = "Press space or tap to jump";
      }
      if (y === 0) vy = JUMP;
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.code !== "Space" && e.code !== "ArrowUp") return;
      if ((e.target as HTMLElement).closest("a, button, input, textarea")) return; // keep normal keyboard use
      e.preventDefault();
      press();
    };
    const el = area.current;
    window.addEventListener("keydown", onKey);
    el?.addEventListener("pointerdown", press);
    last = performance.now();
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("keydown", onKey);
      el?.removeEventListener("pointerdown", press);
    };
  }, []);

  return (
    <>
      <div ref={area} className="relative mx-auto h-[300px] w-full max-w-[960px] cursor-pointer touch-manipulation overflow-x-clip select-none"
        aria-label="Dino game: press space or tap to jump" role="application">
        <p className="absolute top-0 right-0 font-label text-sm text-subtle">
          HI {String(hiScore).padStart(5, "0")}&nbsp;&nbsp;<span ref={scoreEl}>00000</span>
        </p>
        {TREES.map((t, i) => (
          // eslint-disable-next-line @next/next/no-img-element -- static pixel sprite
          <img key={i} ref={(el) => { trees.current[i].el = el; }} src="/art/pine.svg" alt="" aria-hidden
            className="pixelated absolute bottom-10" style={{ left: t.x, width: 10 * t.px }} />
        ))}
        {/* eslint-disable-next-line @next/next/no-img-element -- static pixel sprite */}
        <img ref={dino} src="/art/dino.svg" alt="" aria-hidden className="pixelated absolute bottom-10"
          style={{ left: DINO.left, width: DINO.w }} />
        {/* Ground line with pebbles that scroll as the dino runs. */}
        <div ref={ground} aria-hidden className="dino-ground absolute inset-x-0 bottom-0 h-10 border-t-4 border-subtle" />
      </div>
      <p ref={hint} className="mt-6 text-center font-label text-[10px] text-muted uppercase">Press space or tap to jump</p>
    </>
  );
}
