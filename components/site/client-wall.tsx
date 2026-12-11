/* eslint-disable @next/next/no-img-element -- site images are pre-sized WebP files served as static assets. */
import { cn } from "@/lib/cn";
import type { ReactNode } from "react";
import type { DemoContent } from "@/lib/site";
import type { DemoClient } from "@/lib/site/types";
import { clientsPage, conceptHref, imageFile } from "@/lib/site/attract";
import { external, NewTab } from "./new-tab";

/** The id of a client's entry on the Work page, so a wall tile can link straight to it. */
export const clientAnchor = (name: string) => `client-${name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "")}`;

/**
 * The clients in the owner's own order, exactly as content/site.json lists them. A wall, not a ranking: no numbers anywhere.
 */
export const clientsInOrder = (demo: DemoContent) => [...(demo.concept?.clients ?? [])];

/** The client a proof name points at: the same name, or a longer one that starts with it ("Arcturus" is "Arcturus XR"). */
export const clientNamed = (demo: DemoContent, name: string) =>
  demo.concept?.clients.find((c) => c.name === name || c.name.startsWith(`${name} `));

/** A client's logo, big: the main picture of each entry. A client without a logo file gets its name as a wordmark. */
export function ClientLogo({ demo, client, className, eager }: { demo: DemoContent; client: DemoClient; className?: string; eager?: boolean }) {
  const logo = client.logo ? imageFile(demo, client.logo) : null;
  return (
    <span className={cn("aw-logo", className)}>
      {logo ? (
        <img src={logo.src} alt="" width={logo.width} height={logo.height} loading={eager ? "eager" : "lazy"} fetchPriority={eager ? "high" : undefined} decoding="async" />
      ) : (
        <span aria-hidden="true" className="px aw-wordmark">
          {client.name}
        </span>
      )}
    </span>
  );
}

/**
 * The clients as a wall: every tile the same size, A to Z, no numbers,
 * the logo as the main picture, with name, role and stack always showing (the glow on hover or
 * focus is a bonus, nothing hides behind it). Each tile links to that client's entry on the
 * Clients page.
 */
export function ClientWall({ demo, className }: { demo: DemoContent; className?: string }) {
  return (
    <ul className={cn("aw-wall", className)} data-reveal>
      {clientsInOrder(demo).map((c) => (
        <li key={c.name}>
          <a href={conceptHref(demo, clientsPage(demo), clientAnchor(c.name))} className="aw-tile">
            <ClientLogo demo={demo} client={c} />
            <span className="aw-name">{c.name}</span>
            <span className="aw-reveal">
              <span className="aw-role">{c.role}</span>
              <span className="aw-stack">{c.stack.join(" · ")}</span>
            </span>
            <span className="sr-only">: see the work</span>
          </a>
        </li>
      ))}
    </ul>
  );
}

/**
 * The Work page's clients, in the same logo-led style: big logo, then role, work and stack. The
 * whole card opens the client's site in a new tab: one link (on the name) stretched over the
 * card, so a screen reader hears it once, as "MindSea (opens in a new tab)".
 */
export function ClientCards({ demo, headingLevel = "h3" }: { demo: DemoContent; headingLevel?: "h2" | "h3" }) {
  const H = headingLevel;
  return (
    <ul className="grid gap-5 md:grid-cols-2">
      {clientsInOrder(demo).map((c, i) => (
        <li key={c.name} id={clientAnchor(c.name)} className="aw-card marquee-card scroll-mt-24 grid content-start gap-4 rounded-lg border border-line bg-bg p-4 md:p-5">
          <ClientLogo demo={demo} client={c} eager={i < 2} />
          <H className="px text-small text-magenta">
            {c.url ? (
              <a href={c.url} {...external} className="aw-card-link">
                {c.name}
                <NewTab />
              </a>
            ) : (
              c.name
            )}
          </H>
          <dl className="grid gap-2">
            <CardRow term="Role">{c.role}</CardRow>
            <CardRow term="Work">{c.work}</CardRow>
            <CardRow term="Stack">
              <span className="text-cyan">{c.stack.join(" · ")}</span>
            </CardRow>
          </dl>
        </li>
      ))}
    </ul>
  );
}

function CardRow({ term, children }: { term: string; children: ReactNode }) {
  return (
    <div className="grid grid-cols-[4.5rem_1fr] gap-2">
      <dt className="text-small font-semibold text-muted">{term}</dt>
      <dd>{children}</dd>
    </div>
  );
}
