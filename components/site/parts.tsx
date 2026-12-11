/* eslint-disable @next/next/no-img-element -- site images are pre-sized WebP files served as static assets. */
import type { ReactNode } from "react";
import Link from "next/link";
import { buttonClasses } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import type { DemoContent } from "@/lib/site";
import { clientsPage, conceptHref, imageFile, ordinal, videoFor, videoSrc } from "@/lib/site/attract";
import { clientAnchor, clientNamed } from "./client-wall";
import { TickingCounter } from "./counter";
import { iconFor, offerIconFor, PixelIcon } from "./pixel-icon";
import { CrtVideo } from "./crt-video";
import { external, NewTab } from "./new-tab";

type Service = NonNullable<DemoContent["services"]>["items"][number];

const linkClass = "inline-flex min-h-12 items-center font-semibold text-accent-text underline underline-offset-4";

/** Pixel counters, from content/site.json. */
export function Stats({ demo }: { demo: DemoContent }) {
  const stats = demo.concept?.stats ?? [];
  const big = "px px-glow-cyan text-[clamp(1.5rem,3.5vw,2.25rem)]";
  return (
    <section aria-label={`${demo.business.name} in numbers`} className="border-y border-line bg-surface">
      <dl className="mx-auto grid max-w-[75rem] grid-cols-2 gap-6 px-5 py-8 md:grid-cols-4 md:px-10">
        {stats.map((s) => (
          <div key={s.label} className="grid content-start gap-2">
            <dt className="order-2 text-small text-muted first-letter:uppercase">{s.label}</dt>
            <dd className="order-1">
              <TickingCounter value={s.value} suffix={s.suffix} className={big} />
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export { ClientCards, ClientWall } from "./client-wall";

/**
 * One name in a pillar's Proof list: a client links to its card on the Clients page, one of the
 * apps links to the Products page, anything else stays a plain pill.
 */
function ProofItem({ demo, name }: { demo: DemoContent; name: string }) {
  const pill = "rounded-pill border border-line-strong px-3 py-1 text-small text-text";
  const client = clientNamed(demo, name);
  const product = demo.services?.items.some((s) => s.title === name);
  const href = client ? conceptHref(demo, clientsPage(demo), clientAnchor(client.name)) : product ? conceptHref(demo, "products") : null;
  if (!href) return <li className={pill}>{name}</li>;
  return (
    <li className="flex">
      <Link href={href} className={cn(pill, "proof-link inline-flex min-h-11 items-center underline-offset-4 hover:underline")}>
        {name}
      </Link>
    </li>
  );
}

/** The pillars, each with what it covers and the clients and products behind it. */
export function Pillars({ demo }: { demo: DemoContent }) {
  const count = demo.concept?.pillars.length ?? 0;
  return (
    <ul className={cn("grid gap-6 md:grid-cols-2", count >= 3 && "lg:grid-cols-3")}>
      {(demo.concept?.pillars ?? []).map((p, i) => (
        <li key={p.title} data-reveal className="marquee-card grid content-start gap-4 rounded-lg border border-line bg-surface p-5 md:p-6">
          <p className="px text-meta text-cyan">{`Pillar ${i + 1}`}</p>
          <h3 className="px text-small text-magenta">{p.title}</h3>
          <p className="text-lead">{p.text}</p>
          <ul className="grid gap-2">
            {p.points.map((pt) => (
              <li key={pt} className="flex gap-3">
                <PixelIcon name={iconFor(pt)} />
                {pt}
              </li>
            ))}
          </ul>
          <div className="grid gap-2 border-t border-line pt-4">
            <p className="text-small font-semibold text-muted">Proof</p>
            <ul className="flex flex-wrap gap-2">
              {p.proof.map((n) => (
                <ProofItem key={n} demo={demo} name={n} />
              ))}
            </ul>
          </div>
        </li>
      ))}
    </ul>
  );
}

/** "Ways to work together": each offer with its own pixel icon (decorative). */
export function Offers({ demo }: { demo: DemoContent }) {
  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {(demo.concept?.offers ?? []).map((o) => (
        <li key={o.title} data-reveal className="grid content-start gap-2 rounded-md border border-line bg-bg p-4">
          <h4 className="flex items-center gap-3 font-bold text-text">
            <PixelIcon name={offerIconFor(o.title)} className="px-icon-lg" />
            {o.title}
          </h4>
          <p className="text-small text-muted">{o.text}</p>
        </li>
      ))}
    </ul>
  );
}

/** Where to get an app: its App Store listing, and its own site when it has one. */
export function StoreLinks({ service }: { service: Service }) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      {service.store ? (
        <a href={service.store.href} {...external} className={buttonClasses()}>
          {service.store.label}
          <NewTab />
        </a>
      ) : null}
      {service.link ? (
        <a href={service.link.href} {...external} className={buttonClasses({ variant: "secondary" })}>
          {service.link.label}
          <NewTab />
        </a>
      ) : null}
    </div>
  );
}

/** A product card for "Select game": logo, name (above its blurb, as the owner asked), badge, what it is, links. */
export function ProductCard({ demo, service, eager }: { demo: DemoContent; service: Service; eager?: boolean }) {
  const img = service.image ? imageFile(demo, service.image) : null;
  const extra = demo.concept?.products[service.title];
  return (
    <li data-reveal className="marquee-card grid grid-rows-[auto_auto_auto_1fr_auto_auto] content-start gap-4 rounded-lg border border-line bg-surface p-5 md:p-6">
      {img ? (
        <img
          src={img.src}
          alt={img.alt}
          width={img.width}
          height={img.height}
          loading={eager ? "eager" : "lazy"}
          fetchPriority={eager ? "high" : undefined}
          decoding="async"
          className="aspect-[320/138] w-full rounded-md object-cover"
        />
      ) : null}
      <h3 className="px text-small text-magenta">{service.title}</h3>
      <p className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <span className="px text-meta text-cyan">{extra?.kicker ?? "App"}</span>
        {extra?.badge ? <span className="px w-fit rounded-sm bg-cyan px-2 py-1 text-meta text-on-accent">{extra.badge}</span> : null}
      </p>
      <p>{service.text}</p>
      <StoreLinks service={service} />
      {service.page ? (
        <Link href={conceptHref(demo, service.page)} className={linkClass}>
          More about {service.title}
          <span aria-hidden="true">&nbsp;→</span>
        </Link>
      ) : null}
    </li>
  );
}

/** The hero headline with the owner's chosen words in the second colour (cyan); still one line of real text. */
export function Highlighted({ text, words }: { text: string; words?: string[] }) {
  if (!words?.length) return <>{text}</>;
  const esc = words.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  const parts = text.split(new RegExp(`(${esc.join("|")})`));
  return (
    <>
      {parts.map((p, i) =>
        words.includes(p) ? (
          <span key={i} className="hero-hl">
            {p}
          </span>
        ) : (
          p
        ),
      )}
    </>
  );
}

/** "Join the Discord": the cyan outline button, in the hero (beside Book a consult). */
export function DiscordButton({ demo }: { demo: DemoContent }) {
  const discord = demo.concept?.links?.discord;
  if (!discord) return null;
  return (
    <a href={discord.href} {...external} className={`${buttonClasses({ variant: "secondary" })} attract-cta-alt`}>
      Join the Discord
      <NewTab />
    </a>
  );
}

/**
 * Sky beside its words: the content on the left, the app in a phone frame on the right, sized so
 * the phone stands about as tall as the words (stacked, phone under the words, on phones).
 */
export function SkyBlock({ demo, children, eager }: { demo: DemoContent; children: ReactNode; eager?: boolean }) {
  const shot = demo.concept?.lab.image ? imageFile(demo, demo.concept.lab.image) : null;
  return (
    <div className="grid gap-10 md:grid-cols-[minmax(0,1fr)_auto] md:items-center md:gap-14">
      <div className="grid content-start gap-4" data-reveal>
        {children}
      </div>
      {shot ? (
        <div className="phone-frame sky-phone justify-self-center">
          <img src={shot.src} alt={shot.alt} width={shot.width} height={shot.height} loading={eager ? "eager" : "lazy"} decoding="async" className="block h-auto w-full" />
        </div>
      ) : null}
    </div>
  );
}

/** "Shown at", as an arcade high-score table, in the order their site lists the events. */
export function ShownAt({ demo, className }: { demo: DemoContent; className?: string }) {
  const events = demo.shown_at?.items ?? [];
  return (
    <div className={cn("grid gap-4 rounded-lg border-2 border-magenta bg-bg p-5 md:p-6", className)} data-reveal>
      <h3 className="px text-center text-small text-cyan">Shown at</h3>
      <ol className="grid gap-3">
        {events.map((e, i) => (
          <li key={e.name} className="grid grid-cols-[3.5rem_1fr] items-baseline gap-3">
            <span className="px text-meta text-magenta">{ordinal(i + 1)}</span>
            <span className="grid gap-1">
              <span className="px text-meta break-words text-text">{e.name}</span>
              {e.link ? (
                <a href={e.link.href} {...external} className="inline-flex min-h-11 items-center text-small font-semibold text-accent-text underline underline-offset-4">
                  {e.link.label}
                  <NewTab />
                </a>
              ) : null}
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}

/** From the vault: the old game's footage and where it was shown. An archive piece: nothing to book or buy. */
export function Vault({ demo, headingLevel = "h2", id }: { demo: DemoContent; headingLevel?: "h1" | "h2"; id: string }) {
  const vault = demo.concept?.vault;
  if (!vault) return null;
  const video = videoFor(demo, vault.title);
  const poster = video ? imageFile(demo, video.poster) : null;
  const H = headingLevel;
  return (
    <div className="grid gap-8 md:grid-cols-[1.1fr_1fr] md:items-start">
      <div className="grid content-start gap-5">
        <p className="px text-meta text-cyan">{`From the vault (${vault.year})`}</p>
        <H id={id} className="px px-glow-magenta text-[clamp(1.125rem,2.6vw,1.75rem)] text-balance">
          {vault.title}
        </H>
        <p className="text-lead">
          A four-player, neon-soaked arcade racer from {vault.year}: easy to pick up, hard to beat the masters. It lives in the vault now, as a
          piece of {demo.business.name} history.
        </p>
        <p className="text-small text-muted">An archive project: it isn&apos;t for sale and can&apos;t be booked.</p>
        {video && poster ? (
          <figure className="grid gap-3">
            <CrtVideo src={videoSrc(demo, video)} poster={poster} summaryId={`${id}-video-summary`} label={`${vault.title} video, no sound`} />
            {/* Read out with the video (aria-describedby), not shown on screen. */}
            <figcaption id={`${id}-video-summary`} className="sr-only">
              <span>Video description: </span>
              {video.summary}
            </figcaption>
          </figure>
        ) : null}
      </div>
      {demo.shown_at?.items.length ? <ShownAt demo={demo} /> : null}
    </div>
  );
}

/**
 * 1UP: the founder as a high-score-style profile card, photo beside the bio. The bio is the
 * owner's own words; without one it stays a placeholder.
 */
export function ProfileCard({ demo, headingLevel = "h3", eager, footer }: { demo: DemoContent; headingLevel?: "h2" | "h3"; eager?: boolean; footer?: ReactNode }) {
  const person = demo.people?.[0];
  if (!person) return null;
  const photo = demo.images?.find((i) => i.role === "about");
  const src = photo ? imageFile(demo, photo.file) : null;
  const bio = demo.concept?.bio ?? [];
  const H = headingLevel;
  return (
    <article className="profile-card grid gap-6 rounded-lg p-4 sm:grid-cols-[minmax(12rem,20rem)_1fr] md:gap-8 md:p-6" data-reveal>
      <div className="grid content-start gap-3">
        {src ? (
          <img src={src.src} alt={src.alt} width={src.width} height={src.height} loading={eager ? "eager" : "lazy"} fetchPriority={eager ? "high" : undefined} decoding="async" className="aspect-square w-full rounded-md object-cover" />
        ) : null}
        <dl className="grid gap-2 rounded-md border border-line bg-bg p-3">
          {[
            ["Studio", demo.business.name],
            ["Founded", demo.concept?.founded],
            ["Home base", demo.concept?.based_in],
          ]
            .filter((r): r is [string, string] => !!r[1])
            .map(([k, v]) => (
              <div key={k} className="flex items-baseline justify-between gap-3 border-b border-dashed border-line pb-2 last:border-0 last:pb-0">
                <dt className="text-meta text-muted">{k}</dt>
                <dd className="px text-meta text-cyan">{v}</dd>
              </div>
            ))}
        </dl>
      </div>
      <div className="grid content-start gap-4">
        <p className="px text-meta text-cyan">Player 1</p>
        <H className="px text-small text-magenta">{person.name}</H>
        {bio.map((p) => (
          <p key={p.slice(0, 24)}>{p}</p>
        ))}
        {footer ? <div className="border-t border-line pt-2">{footer}</div> : null}
      </div>
    </article>
  );
}
