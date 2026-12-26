"use client";
/* eslint-disable @next/next/no-img-element -- site images are pre-sized WebP files served as static assets. */

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";

type Props = {
  src: string;
  poster: { src: string; alt: string; width: number; height: number };
  /** The hero's poster is the largest thing on screen at load: fetch it first. */
  priority?: boolean;
  /** Id of the written summary below the screen (the video has no sound, so this is its text alternative). */
  summaryId: string;
  label: string;
  /** What it plays in: the CRT screen, or a phone with its button below, so it hides none of the app. */
  frame?: "crt" | "phone";
  className?: string;
};

/**
 * A muted, looping video in the CRT screen, or in a phone. The poster image shows first; the video file is
 * only fetched once the page has loaded and the screen is in view, and never with reduced
 * motion or data saver on (then a Play button loads it on request). A Pause button is always
 * there while it plays (WCAG 2.2.2).
 */
export function CrtVideo({ src, poster, priority, summaryId, label, frame = "crt", className }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [load, setLoad] = useState(false);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    if (reduce || saveData || !box.current) return;
    let io: IntersectionObserver | undefined;
    const start = () => {
      io = new IntersectionObserver(([e]) => {
        if (e.isIntersecting) {
          setLoad(true);
          io?.disconnect();
        }
      });
      io.observe(box.current!);
    };
    // Wait for the page (and its poster) to finish loading, then for a quiet moment.
    const idle = () => {
      if (typeof window.requestIdleCallback === "function") window.requestIdleCallback(start, { timeout: 2500 });
      else setTimeout(start, 600);
    };
    if (document.readyState === "complete") idle();
    else window.addEventListener("load", idle, { once: true });
    return () => {
      window.removeEventListener("load", idle);
      io?.disconnect();
    };
  }, []);

  const toggle = () => {
    const v = video.current;
    if (!v) {
      setLoad(true);
      return;
    }
    if (v.paused) void v.play();
    else v.pause();
  };

  const phone = frame === "phone";

  return (
    <div className={cn(phone ? "grid justify-items-center gap-4" : "crt-bezel", className)}>
      <div ref={box} className={phone ? "phone-frame phone-video" : "crt-screen"} style={{ aspectRatio: `${poster.width} / ${poster.height}` }}>
        {load ? (
          <video
            ref={video}
            src={src}
            poster={poster.src}
            muted
            loop
            playsInline
            autoPlay
            preload="auto"
            aria-label={label}
            aria-describedby={summaryId}
            onPlay={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
          />
        ) : (
          <img
            src={poster.src}
            alt={poster.alt}
            width={poster.width}
            height={poster.height}
            decoding="async"
            fetchPriority={priority ? "high" : undefined}
            loading={priority ? "eager" : "lazy"}
          />
        )}
      </div>
      <button
        type="button"
        onClick={toggle}
        className={cn(
          "inline-flex min-h-12 items-center gap-2 rounded-pill border border-text bg-scrim px-4 text-meta font-semibold text-text hover:bg-surface-2",
          !phone && "absolute right-5 bottom-5 z-10",
        )}
      >
        <svg aria-hidden="true" viewBox="0 0 24 24" className="size-4" fill="currentColor">
          {playing ? <path d="M6 5h4v14H6zM14 5h4v14h-4z" /> : <path d="M7 4.5v15l13-7.5z" />}
        </svg>
        {playing ? "Pause video" : "Play video"}
      </button>
    </div>
  );
}
