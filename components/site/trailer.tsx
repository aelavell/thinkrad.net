"use client";

/* eslint-disable @next/next/no-img-element -- the poster is a pre-sized WebP file served as a static asset. */
import { useState } from "react";
import { external, NewTab } from "./new-tab";

/**
 * A YouTube trailer that costs nothing and tells YouTube nothing until the visitor asks for it:
 * our own poster and a play button first; a click swaps in the player from youtube-nocookie.com.
 * A plain link to the video on YouTube sits underneath as a fallback.
 */
export function Trailer({ id, title, poster }: { id: string; title: string; poster?: { src: string; alt: string; width: number; height: number } }) {
  const [playing, setPlaying] = useState(false);
  return (
    <figure className="grid gap-3">
      <div className="crt-bezel">
        <div className="crt-screen aspect-video">
          {playing ? (
            <iframe
              src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`}
              title={title}
              allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
              allowFullScreen
              referrerPolicy="strict-origin-when-cross-origin"
              className="absolute inset-0 size-full border-0"
            />
          ) : (
            <button type="button" onClick={() => setPlaying(true)} className="trailer-poster group absolute inset-0 grid size-full cursor-pointer place-items-center bg-bg">
              {poster ? <img src={poster.src} alt="" width={poster.width} height={poster.height} loading="lazy" decoding="async" className="absolute inset-0 size-full object-contain opacity-25" /> : null}
              <span className="relative grid justify-items-center gap-3">
                <span aria-hidden="true" className="grid size-20 place-items-center rounded-pill bg-magenta text-on-accent shadow-[var(--glow-magenta)] transition-transform group-hover:scale-105">
                  <svg viewBox="0 0 24 24" className="ml-1 size-9" fill="currentColor">
                    <path d="M7 4v16l13-8z" />
                  </svg>
                </span>
                <span className="px rounded-sm bg-bg px-3 py-2 text-meta text-text">Play {title}</span>
              </span>
              <span className="sr-only"> (loads the YouTube player)</span>
            </button>
          )}
        </div>
      </div>
      <figcaption className="text-small text-muted">
        Plays from YouTube (privacy-enhanced mode): nothing loads from YouTube until you press play.{" "}
        <a href={`https://www.youtube.com/watch?v=${id}`} {...external} className="inline-flex min-h-11 items-center font-semibold text-accent-text underline underline-offset-4">
          Watch {title} on YouTube
          <NewTab />
        </a>
      </figcaption>
    </figure>
  );
}
