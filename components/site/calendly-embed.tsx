"use client";

import { useEffect, useRef, useState } from "react";

/**
 * The owner's Calendly booking page, inline. Nothing loads from Calendly until the section is
 * about to scroll into view, so the page stays fast on phones; the link under it always works
 * (and is all there is without JavaScript).
 */
export function CalendlyEmbed({ url, title }: { url: string; title: string }) {
  const box = useRef<HTMLDivElement>(null);
  const [show, setShow] = useState(false);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setShow(true);
          io.disconnect();
        }
      },
      { rootMargin: "200px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const src = `${url}${url.includes("?") ? "&" : "?"}hide_gdpr_banner=1`;
  return (
    <div ref={box} className="calendly-box">
      {show ? <iframe src={src} title={title} loading="lazy" className="block h-full w-full border-0" /> : null}
    </div>
  );
}
