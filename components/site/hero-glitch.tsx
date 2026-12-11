"use client";

import { useEffect, useState } from "react";
import { STILL_MEDIA } from "@/lib/site/motion";

export type HeroGlitchImage = { src: string; still?: string; alt: string; width: number; height: number };

/**
 * The hero's CRT screen: one featured glitch. An animated glitch loads first as its small
 * one-frame copy, so the page paints fast, and starts playing once the page has loaded. It stays
 * still under reduced motion. For WCAG 2.2.2 (it loops) there is a pause button, hidden until it
 * gets keyboard focus, as on the old reel; paused, it shows the still frame.
 */
export function HeroGlitch({ image }: { image: HeroGlitchImage }) {
  const [ready, setReady] = useState(false);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (!image.still) return;
    const go = () => setReady(true);
    if (document.readyState === "complete") {
      const t = window.setTimeout(go, 0);
      return () => window.clearTimeout(t);
    }
    window.addEventListener("load", go, { once: true });
    return () => window.removeEventListener("load", go);
  }, [image.still]);

  const playing = !!image.still && ready && !paused;
  return (
    <figure className="relative grid gap-3">
      <div className="crt-bezel">
        <div className="crt-screen aspect-video">
          <picture className="contents">
            {image.still ? <source media={STILL_MEDIA} srcSet={image.still} /> : null}
            <img
              src={image.still && !playing ? image.still : image.src}
              alt={image.alt}
              width={image.width}
              height={image.height}
              loading="eager"
              fetchPriority="high"
              decoding="async"
            />
          </picture>
        </div>
      </div>
      {image.still ? (
        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-10 focus:inline-flex focus:min-h-11 focus:items-center focus:rounded-pill focus:border-[1.5px] focus:border-cyan focus:bg-bg focus:px-4 focus:font-semibold focus:text-text"
        >
          {paused ? "Play animation" : "Pause animation"}
        </button>
      ) : null}
    </figure>
  );
}
