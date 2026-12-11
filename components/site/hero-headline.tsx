"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { cn } from "@/lib/cn";

/**
 * The hero headline in the pixel face: real, live HTML text (one h1, readable, indexable,
 * selectable). A small WebGL shader may be laid over it (aria-hidden): RGB channel split,
 * slipping datamosh bands and a pixel-sort smear that react to the cursor and to scrolling, then
 * settle back to the crisp text underneath.
 *
 * Its code is a separate chunk that loads on the visitor's first mouse move, scroll or key
 * press, so a page nobody touches never pays for it. It stays off, leaving the static headline,
 * with reduced motion, on touch screens and narrow windows (phones and tablets), with Data
 * Saver, on low-memory or low-core devices, without WebGL, and on software-only graphics.
 */
export function HeroHeadline({ id, children, className }: { id: string; children: ReactNode; className?: string }) {
  const wrap = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const mq = (q: string) => window.matchMedia(q).matches;
    const nav = navigator as Navigator & { connection?: { saveData?: boolean }; deviceMemory?: number };
    if (mq("(prefers-reduced-motion: reduce)") || mq("(hover: none)") || mq("(pointer: coarse)") || mq("(max-width: 47.99rem)")) return;
    if (nav.connection?.saveData || (nav.deviceMemory ?? 8) < 4 || (navigator.hardwareConcurrency ?? 8) < 4) return;

    let cancelled = false;
    let stop: (() => void) | undefined;
    const events = ["pointermove", "scroll", "keydown"] as const;
    const start = () => {
      events.forEach((ev) => window.removeEventListener(ev, start));
      // Wait for the pixel face, so the shader draws the same letters the page shows.
      void Promise.all([import("./hero-shader"), document.fonts?.ready]).then(([m]) => {
        if (!cancelled) stop = m.startHeroShader(el);
      });
    };
    events.forEach((ev) => window.addEventListener(ev, start, { passive: true, once: true }));
    return () => {
      cancelled = true;
      events.forEach((ev) => window.removeEventListener(ev, start));
      stop?.();
    };
  }, []);

  return (
    <div ref={wrap} className="attract-hero-type">
      <h1 id={id} className={cn("px", className)}>
        {children}
      </h1>
    </div>
  );
}
