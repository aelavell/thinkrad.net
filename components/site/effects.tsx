"use client";

import { useEffect, useRef, useState } from "react";

const KONAMI = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"];

/**
 * Page-wide effects, in one small script:
 * - short scroll reveals for [data-reveal] (content is never hidden before this runs);
 * - the Konami code (↑ ↑ ↓ ↓ ← → ← → B A) switches full CRT mode on and off, with a notice and
 *   a button to switch it off again (Escape works too).
 */
export function AttractEffects({ rootId }: { rootId: string }) {
  const [crt, setCrt] = useState(false);
  const progress = useRef(0);

  useEffect(() => {
    const root = document.getElementById(rootId);
    if (!root) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const items = [...root.querySelectorAll<HTMLElement>("[data-reveal]")];
    if (reduce || !("IntersectionObserver" in window)) return;
    // Anything already on screen stays visible; only what's below the fold fades in.
    const below = items.filter((el) => el.getBoundingClientRect().top > window.innerHeight);
    for (const el of items) if (!below.includes(el)) el.dataset.shown = "";
    root.classList.add("attract-js");
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            (e.target as HTMLElement).dataset.shown = "";
            io.unobserve(e.target);
          }
        }
      },
      { rootMargin: "0px 0px -8% 0px" },
    );
    below.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [rootId]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setCrt(false);
        return;
      }
      const t = e.target as HTMLElement | null;
      if (t && (t.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(t.tagName))) return;
      const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      progress.current = key === KONAMI[progress.current] ? progress.current + 1 : key === KONAMI[0] ? 1 : 0;
      if (progress.current === KONAMI.length) {
        progress.current = 0;
        setCrt((on) => !on);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    const root = document.getElementById(rootId);
    if (root) root.dataset.crt = crt ? "on" : "off";
  }, [crt, rootId]);

  return (
    <div aria-live="polite" className="fixed right-4 bottom-4 z-[70] max-w-[22rem]">
      {crt ? (
        <div className="flex items-center gap-3 rounded-md border border-cyan bg-cyan-soft p-3 text-small text-text shadow-lg">
          <p>
            <span className="px text-meta text-cyan">CRT mode on.</span> Cheat code accepted.
          </p>
          <button
            type="button"
            onClick={() => setCrt(false)}
            className="min-h-12 shrink-0 rounded-control border border-text px-3 font-semibold hover:bg-surface-2"
          >
            Turn off
          </button>
        </div>
      ) : null}
    </div>
  );
}
