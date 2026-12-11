"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { STILL_MEDIA } from "@/lib/site/motion";

export type ReelImage = { src: string; alt: string; width: number; height: number; still?: string };

const STEP_MS = 3000;

/**
 * The CRT screen's reel: the featured glitches, one after another, about 3 seconds each, with a
 * quick channel flip between them. Only the first picture loads with the page; the rest load once
 * the screen has been on view for a moment. It doesn't move with reduced motion (the first
 * picture stays), pauses while off screen or in a background tab, and holds its place while the
 * pointer is over it or keyboard focus is inside it. For WCAG 2.2.2 it keeps a pause button, hidden
 * until it gets keyboard focus; paused, the animated glitches show their
 * still frame too. Only the picture on screen is exposed to screen readers, and it never announces
 * itself as it changes. Animated glitches play in place; under reduced motion their one-frame copy shows.
 */
export function GlitchReel({
  images,
  label,
  caption,
  priority,
  className,
}: {
  images: ReelImage[];
  label: string;
  /** Shown under the screen; leave out for none. */
  caption?: string;
  priority?: boolean;
  className?: string;
}) {
  const [index, setIndex] = useState(0);
  const [loadAll, setLoadAll] = useState(false);
  const [paused, setPaused] = useState(false);
  // Pointer over the screen, or keyboard focus inside it: the slideshow holds its place.
  const [held, setHeld] = useState(false);
  const [still, setStill] = useState(true);
  // The first picture loads with the page as its small one-frame copy (fast first paint); it
  // plays once the slideshow has moved on and come back round to it.
  const [cycled, setCycled] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setStill(reduce.matches);
    update();
    reduce.addEventListener("change", update);
    return () => reduce.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (still || paused || held || images.length < 2) return;
    const el = box.current;
    if (!el) return;
    let visible = false;
    let timer = 0;
    const tick = () => {
      if (visible && document.visibilityState === "visible") {
        setIndex((i) => (i + 1) % images.length);
        setCycled(true);
      }
    };
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) setLoadAll(true);
    });
    io.observe(el);
    timer = window.setInterval(tick, STEP_MS);
    return () => {
      io.disconnect();
      window.clearInterval(timer);
    };
  }, [still, paused, held, images.length]);

  const moving = !still && images.length > 1;

  return (
    <figure
      className={cn("relative grid gap-3", className)}
      onMouseEnter={() => {
        setHeld(true);
        setCycled(true); // the picture under the pointer plays (it may still be its first-paint copy)
      }}
      onMouseLeave={() => setHeld(false)}
      onFocus={() => setHeld(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setHeld(false);
      }}
    >
      <div className="crt-bezel">
        <div ref={box} role="group" aria-roledescription="slideshow" aria-label={label} className="crt-screen glitch-reel aspect-video">
          {images.map((img, i) =>
            i === 0 || loadAll ? (
              <picture key={img.src} className="contents">
                {img.still ? <source media={STILL_MEDIA} srcSet={img.still} /> : null}
                <img
                  src={img.still && (paused || (i === 0 && !cycled)) ? img.still : img.src}
                  alt={i === index ? img.alt : ""}
                  aria-hidden={i === index ? undefined : true}
                  width={img.width}
                  height={img.height}
                  loading={i === 0 && priority ? "eager" : "lazy"}
                  fetchPriority={i === 0 && priority ? "high" : undefined}
                  decoding="async"
                  data-on={i === index || undefined}
                  className="glitch-reel-frame"
                />
              </picture>
            ) : null,
          )}
          <span key={index} aria-hidden="true" className={cn("glitch-reel-flip", index === 0 && !loadAll && "hidden")} />
        </div>
      </div>
      {moving ? (
        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-10 focus:inline-flex focus:min-h-11 focus:items-center focus:rounded-pill focus:border-[1.5px] focus:border-cyan focus:bg-bg focus:px-4 focus:font-semibold focus:text-text"
        >
          {paused ? "Play slideshow" : "Pause slideshow"}
        </button>
      ) : null}
      {caption ? <figcaption className="text-small text-muted">{caption}</figcaption> : null}
    </figure>
  );
}
