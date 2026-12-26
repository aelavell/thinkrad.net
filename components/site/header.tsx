"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { buttonClasses } from "@/components/ui/button";
import { cn } from "@/lib/cn";

export type NavLink = { href: string; label: string; current?: boolean };

/**
 * Transparent over the hero, solid once the top of the page scrolls away (watched with an
 * IntersectionObserver on #attract-top, so no scroll handler runs). On phones the links
 * fold into a menu button; the booking button always shows.
 */
export function AttractHeader({ logo, links, book }: { logo: ReactNode; links: NavLink[]; book: NavLink }) {
  const [solid, setSolid] = useState(false);
  const [open, setOpen] = useState(false);
  const menuId = useId();
  const toggle = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const top = document.getElementById("attract-top");
    if (!top) return;
    const io = new IntersectionObserver(([e]) => setSolid(!e.isIntersecting), { rootMargin: "-72px 0px 0px 0px" });
    io.observe(top);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        toggle.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  const linkClass = (current?: boolean) =>
    cn(
      "inline-flex min-h-12 items-center rounded-control px-3 md:px-2 lg:px-3 font-semibold text-text underline-offset-8 hover:text-cyan hover:underline",
      current && "text-cyan underline",
    );

  return (
    <header data-solid={solid || open} className="attract-header sticky top-0 z-40">
      <div className="mx-auto flex max-w-[75rem] items-center justify-between gap-3 px-5 py-2 md:px-10">
        {logo}
        <nav aria-label="Main" className="flex items-center gap-1 md:gap-2">
          <ul className="hidden items-center gap-1 md:flex">
            {links.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className={linkClass(l.current)} aria-current={l.current ? "page" : undefined}>
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
          <Link href={book.href} className={cn(buttonClasses({ size: "sm" }), "px-4 whitespace-nowrap md:ml-2")}>
            {book.label}
          </Link>
          <button
            ref={toggle}
            type="button"
            className="inline-flex size-12 items-center justify-center rounded-control text-text md:hidden"
            aria-expanded={open}
            aria-controls={menuId}
            onClick={() => setOpen((o) => !o)}
          >
            <span className="sr-only">Menu</span>
            <svg aria-hidden="true" viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2.5">
              {open ? <path d="M6 6l12 12M18 6 6 18" strokeLinecap="square" /> : <path d="M4 7h16M4 12h16M4 17h16" strokeLinecap="square" />}
            </svg>
          </button>
        </nav>
      </div>
      <div id={menuId} hidden={!open} className="border-t border-line md:hidden">
        <ul className="mx-auto grid max-w-[75rem] gap-1 px-5 py-3">
          {links.map((l) => (
            <li key={l.href}>
              <Link href={l.href} className={cn(linkClass(l.current), "w-full")} aria-current={l.current ? "page" : undefined} onClick={() => setOpen(false)}>
                {l.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </header>
  );
}
