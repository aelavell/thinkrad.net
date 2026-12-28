/* eslint-disable @next/next/no-img-element -- site images are pre-sized WebP files served as static assets. */
import type { ReactNode } from "react";
import Link from "next/link";
import { cn } from "@/lib/cn";
import { demoImage, demoImageSrc, siteLabel, type DemoContent } from "@/lib/site";
import { bookHref, clientsPage, conceptHref } from "@/lib/site/attract";
import { buttonClasses } from "@/components/ui/button";
import { AttractEffects } from "./effects";
import { pressStart } from "./fonts";
import { AttractHeader, type NavLink } from "./header";

import { external, NewTab } from "./new-tab";

export { external, NewTab };

const ROOT_ID = "attract-root";

/** The frame of every page: header, main, footer, effects. */
/** "work" is the clients page, whatever its address ("work" or "clients"). */
export type AttractSection = "home" | "work" | "products" | "lab" | "sky" | "android-beta" | "about" | "press";


export function AttractShell({ demo, current, children }: { demo: DemoContent; current?: AttractSection | "privacy"; children: ReactNode }) {
  const name = demo.business.name;
  const logo = demoImage(demo, "logo");
  const beta = demo.concept?.android_beta;
  const links: NavLink[] = [
    { href: conceptHref(demo), label: "Home", current: current === "home" },
    ...(
      [
        [clientsPage(demo), clientsPage(demo) === "clients" ? "Clients" : "Work"],
        ["products", "Products"],
        ["lab", "Lab"],
        ["sky", "Sky"],
        ...(beta ? [[beta.page, beta.nav_label] as const] : []),
        ["about", "About"],
      ] as const
    ).map(([page, label]) => ({
      href: conceptHref(demo, page),
      label,
      current: current === (page === "clients" ? "work" : page === beta?.page ? "android-beta" : page),
    })),
  ];
  const book = { href: bookHref(demo), label: "Book a consult" };

  return (
    <div id={ROOT_ID} data-site="attract" data-crt="off" className={cn(pressStart.variable, "relative min-h-dvh text-body")}>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:rounded-control focus:bg-text focus:px-4 focus:py-3 focus:text-bg"
      >
        Skip to content
      </a>
      <AttractHeader
        links={links}
        book={book}
        logo={
          <Link href={conceptHref(demo)} className="inline-flex min-h-12 items-center rounded-control">
            {logo ? (
              <img src={demoImageSrc(demo, logo)} alt={`${name} home`} width={logo.width} height={logo.height} className="h-10 w-auto md:h-12" />
            ) : (
              <span className="px text-small text-magenta">{name}</span>
            )}
          </Link>
        }
      />
      <main id="main" tabIndex={-1} className="-mt-16 outline-none">
        {children}
      </main>
      <AttractFooter demo={demo} />
      <AttractEffects rootId={ROOT_ID} />
    </div>
  );
}


function AttractFooter({ demo }: { demo: DemoContent }) {
  const services = demo.services?.items ?? [];
  const gx = services.find((s) => s.link)?.link;
  const links = demo.concept?.links;
  const out = "inline-flex min-h-11 items-center font-semibold text-text underline underline-offset-4";
  return (
    <footer className="mt-10 border-t border-line">
      <div className="mx-auto grid max-w-[75rem] gap-8 px-5 py-10 text-small text-muted md:grid-cols-[1fr_auto] md:px-10">
        <div className="grid content-start gap-3">
          <p className="px text-small text-cyan">Game over. Insert coin.</p>
          <p>
            <Link href={bookHref(demo)} className="inline-flex min-h-11 items-center font-semibold text-accent-text underline underline-offset-4">
              Book a consult
            </Link>
            {demo.email ? (
              <>
                {" "}or email{" "}
                <a href={`mailto:${demo.email.address}`} className="inline-flex min-h-11 items-center font-semibold text-accent-text underline underline-offset-4">
                  {demo.email.address}
                </a>
              </>
            ) : null}
          </p>
          <p>
            © 2026 ThinkRad Studios Inc.
          </p>
        </div>
        <ul aria-label="Elsewhere" className="grid content-start gap-1">
          <li>
            {links?.linkedin ? (
              <a href={links.linkedin.href} {...external} className={out}>
                LinkedIn
                <NewTab />
              </a>
            ) : null}
          </li>
          {services
            // An app with its own site (Glitch X) gets only the site link below; its App Store link would be redundant.
            .filter((s) => s.store && !s.link)
            .map((s) => (
              <li key={s.title}>
                <a href={s.store!.href} {...external} className={out}>
                  App Store: {s.title}
                  <NewTab />
                </a>
              </li>
            ))}
          {gx ? (
            <li>
              <a href={gx.href} {...external} className={out}>
                Glitch X: {siteLabel(gx.href)}
                <NewTab />
              </a>
            </li>
          ) : null}
          <li>
            {links?.discord ? (
              <a href={links.discord.href} {...external} className={out}>
                Discord
                <NewTab />
              </a>
            ) : null}
          </li>
          <li>
            <Link href={conceptHref(demo, "press")} className="inline-flex min-h-11 items-center font-semibold text-text underline underline-offset-4">
              Press kit
            </Link>
          </li>
          <li>
            <Link href="/privacy" className="inline-flex min-h-11 items-center font-semibold text-text underline underline-offset-4">
              Privacy
            </Link>
          </li>
        </ul>
      </div>
    </footer>
  );
}

/** The end of every inner page: a way to book. */
export function BookBand({ demo, text }: { demo: DemoContent; text?: string }) {
  return (
    <section aria-labelledby="book-band-title" className="mx-auto max-w-[75rem] px-5 py-14 md:px-10">
      <div className="grid gap-5 rounded-lg border-2 border-magenta bg-surface p-6 md:grid-cols-[1fr_auto] md:items-center md:p-8" data-reveal>
        <div className="grid gap-2">
          <Kicker>Insert coin</Kicker>
          <PxHeading id="book-band-title" className="px-glow-magenta">
            Book a consult
          </PxHeading>
          <p className="text-lead">{text ?? "A free 20-30 minute intro call, or a paid technical audit or one-week prototype sprint."}</p>
        </div>
        <Link href={bookHref(demo)} className={buttonClasses()}>
          Book a consult
        </Link>
      </div>
    </section>
  );
}

/** A small pixel kicker above a heading. */
export function Kicker({ children, className }: { children: ReactNode; className?: string }) {
  return <p className={cn("px text-meta text-cyan", className)}>{children}</p>;
}

/** Section heading in the pixel face. */
export function PxHeading({ id, children, className, as: Tag = "h2" }: { id?: string; children: ReactNode; className?: string; as?: "h1" | "h2" | "h3" }) {
  return (
    <Tag id={id} className={cn("px text-balance", Tag === "h1" ? "text-[clamp(1.5rem,4.2vw,2.75rem)] leading-[1.3]" : "text-[clamp(1.125rem,2.6vw,1.75rem)]", className)}>
      {children}
    </Tag>
  );
}
