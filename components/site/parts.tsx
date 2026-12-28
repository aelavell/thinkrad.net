/* eslint-disable @next/next/no-img-element -- site images are pre-sized WebP files served as static assets. */
import { useId, type ReactNode } from "react";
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
  const beta = demo.concept?.android_beta?.for === service.title ? demo.concept.android_beta : null;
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
      {beta ? (
        <Link href={conceptHref(demo, beta.page)} className={linkClass}>
          {beta.link_label}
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

/** Discord's logo mark (Simple Icons, CC0), in the button's colour. Decorative: the words say where it goes. */
function DiscordIcon() {
  return (
    <svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" className="size-6 flex-none" fill="currentColor">
      <path d="M20.317 4.3698a19.7913 19.7913 0 00-4.8851-1.5152.0741.0741 0 00-.0785.0371c-.211.3753-.4447.8648-.6083 1.2495-1.8447-.2762-3.68-.2762-5.4868 0-.1636-.3933-.4058-.8742-.6177-1.2495a.077.077 0 00-.0785-.037 19.7363 19.7363 0 00-4.8852 1.515.0699.0699 0 00-.0321.0277C.5334 9.0458-.319 13.5799.0992 18.0578a.0824.0824 0 00.0312.0561c2.0528 1.5076 4.0413 2.4228 5.9929 3.0294a.0777.0777 0 00.0842-.0276c.4616-.6304.8731-1.2952 1.226-1.9942a.076.076 0 00-.0416-.1057c-.6528-.2476-1.2743-.5495-1.8722-.8923a.077.077 0 01-.0076-.1277c.1258-.0943.2517-.1923.3718-.2914a.0743.0743 0 01.0776-.0105c3.9278 1.7933 8.18 1.7933 12.0614 0a.0739.0739 0 01.0785.0095c.1202.099.246.1981.3728.2924a.077.077 0 01-.0066.1276 12.2986 12.2986 0 01-1.873.8914.0766.0766 0 00-.0407.1067c.3604.698.7719 1.3628 1.225 1.9932a.076.076 0 00.0842.0286c1.961-.6067 3.9495-1.5219 6.0023-3.0294a.077.077 0 00.0313-.0552c.5004-5.177-.8382-9.6739-3.5485-13.6604a.061.061 0 00-.0312-.0286zM8.02 15.3312c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9555-2.4189 2.157-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.9555 2.4189-2.1569 2.4189zm7.9748 0c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9554-2.4189 2.1569-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.946 2.4189-2.1568 2.4189Z" />
    </svg>
  );
}

/** LinkedIn's logo mark (Simple Icons, CC0), in the button's colour. Decorative: the words say where it goes. */
function LinkedInIcon() {
  return (
    <svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" className="size-5 flex-none" fill="currentColor">
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
    </svg>
  );
}

/** "Connect on LinkedIn": the cyan outline button, on the About page's founder card. */
export function LinkedInButton({ demo }: { demo: DemoContent }) {
  const linkedin = demo.concept?.links?.linkedin;
  if (!linkedin) return null;
  return (
    <a href={linkedin.href} {...external} className={`${buttonClasses({ variant: "secondary" })} attract-cta-alt`}>
      <LinkedInIcon />
      Connect on LinkedIn
      <NewTab />
    </a>
  );
}

/** "Join the Discord": the cyan outline button, in the hero (beside Book a consult). */
export function DiscordButton({ demo }: { demo: DemoContent }) {
  const discord = demo.concept?.links?.discord;
  if (!discord) return null;
  return (
    <a href={discord.href} {...external} className={`${buttonClasses({ variant: "secondary" })} attract-cta-alt`}>
      <DiscordIcon />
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
  const lab = demo.concept?.lab;
  const video = lab ? videoFor(demo, lab.title) : null;
  const poster = video ? imageFile(demo, video.poster) : null;
  const shot = lab?.image ? imageFile(demo, lab.image) : null;
  const summaryId = useId();
  return (
    <div className="grid gap-10 md:grid-cols-[minmax(0,1fr)_auto] md:items-center md:gap-14">
      <div className="grid content-start gap-4" data-reveal>
        {children}
      </div>
      {lab && video && poster ? (
        <figure className="sky-phone justify-self-center">
          <CrtVideo src={videoSrc(demo, video)} poster={poster} priority={eager} summaryId={summaryId} label={`${lab.title} video, no sound`} frame="phone" />
          {/* Read out with the video (aria-describedby), not shown on screen. */}
          <figcaption id={summaryId} className="sr-only">
            <span>Video description: </span>
            {video.summary}
          </figcaption>
        </figure>
      ) : shot ? (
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
