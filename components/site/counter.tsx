"use client";

import { useEffect, useRef, useState } from "react";

/**
 * A number that ticks up like an arcade score when it scrolls into view. The real number is in
 * the page from the start (and for screen readers throughout); with reduced motion it never moves.
 */
export function TickingCounter({ value, suffix = "", className }: { value: number; suffix?: string; className?: string }) {
  const el = useRef<HTMLSpanElement>(null);
  const [shown, setShown] = useState(value);

  useEffect(() => {
    const node = el.current;
    if (!node || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (node.getBoundingClientRect().top < window.innerHeight) return; // already on screen: leave it
    setShown(0);
    let frame = 0;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const steps = Math.min(value, 12);
      let i = 0;
      const tick = () => {
        i++;
        setShown(Math.round((value * i) / steps));
        if (i < steps) frame = window.setTimeout(tick, 70);
      };
      tick();
    });
    io.observe(node);
    return () => {
      io.disconnect();
      window.clearTimeout(frame);
    };
  }, [value]);

  return (
    <span ref={el} className={className}>
      <span aria-hidden="true">
        {String(shown).padStart(String(value).length, "0")}
        {suffix}
      </span>
      <span className="sr-only">
        {value}
        {suffix}
      </span>
    </span>
  );
}
