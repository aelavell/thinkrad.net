/* eslint-disable @next/next/no-img-element -- site images are pre-sized WebP files served as static assets. */
import type { ReactNode } from "react";
import Link from "next/link";
import { demoImage, demoImageSrc, listWords, siteLabel, type DemoContent } from "@/lib/site";
import { clientsPage, conceptHref, glitchImages, imageFile, videoFor, videoSrc } from "@/lib/site/attract";
import { AndroidBetaForm, WaitlistForm } from "./concept-forms";
import { CrtVideo } from "./crt-video";
import { GlitchReel } from "./glitch-reel";
import { ClientCards, LinkedInButton, ProductCard, ProfileCard, SkyBlock, StoreLinks, Vault } from "./parts";
import { iconFor, PixelIcon } from "./pixel-icon";
import { Trailer } from "./trailer";
import { AttractShell, BookBand, external, Kicker, NewTab, PxHeading, type AttractSection } from "./site-shell";

type Service = NonNullable<DemoContent["services"]>["items"][number];

const linkClass = "inline-flex min-h-12 items-center font-semibold text-accent-text underline underline-offset-4";

/** The top of an inner page: kicker, its one h1, and an intro. */
function PageTop({ kicker, title, children, aside }: { kicker: string; title: string; children?: ReactNode; aside?: ReactNode }) {
  return (
    <section id="attract-top" aria-labelledby="page-title" className="mx-auto grid max-w-[75rem] gap-10 px-5 pt-24 pb-12 md:grid-cols-2 md:items-center md:px-10 md:pt-32">
      <div className="grid content-start gap-5">
        <Kicker>{kicker}</Kicker>
        <PxHeading as="h1" id="page-title" className="px-glow-magenta">
          {title}
        </PxHeading>
        {children}
      </div>
      {aside}
    </section>
  );
}

function Page({ demo, current, children, bookText }: { demo: DemoContent; current?: AttractSection; children: ReactNode; bookText?: string }) {
  return (
    <AttractShell demo={demo} current={current}>
      {children}
      <BookBand demo={demo} text={bookText} />
    </AttractShell>
  );
}

/**
 * Clients: every client, logo first, with the role, the work and the
 * stack, in the owner's order (no ranks). On the Clients page the h1 already says "Clients", so
 * the cards' names are the h2s; the older Work page keeps its "Clients" heading.
 */
export function AttractWorkPage({ demo }: { demo: DemoContent }) {
  const named = clientsPage(demo) === "clients";
  return (
    <Page demo={demo} current="work" bookText="Have a product to build or a graphics problem to crack? Start with a free intro call.">
      <PageTop kicker="High scores" title={named ? "Clients" : "Work"} />
      <section aria-labelledby={named ? "page-title" : "clients-title"} className="border-y border-line bg-surface">
        <div className="mx-auto grid max-w-[75rem] gap-6 px-5 py-14 md:px-10">
          {named ? null : <PxHeading id="clients-title">Clients</PxHeading>}
          <ClientCards demo={demo} headingLevel={named ? "h2" : "h3"} />
        </div>
      </section>
    </Page>
  );
}

/** Products: the apps, side by side, then the trailer of the app it belongs to (when the app has no page of its own). */
export function AttractProductsPage({ demo }: { demo: DemoContent }) {
  const services = demo.services?.items ?? [];
  const trailer = demo.concept?.trailer;
  const trailerFor = trailer ? services.find((s) => s.title === trailer.for && !s.page) : undefined;
  const trailerPoster = trailerFor?.image ? imageFile(demo, trailerFor.image) : null;
  return (
    <Page demo={demo} current="products" bookText="Want an app like these? Book a free intro call.">
      <PageTop kicker={demo.services?.heading ?? "Select game"} title="Products" />
      <section aria-labelledby="apps-title" className="mx-auto grid max-w-[75rem] gap-10 px-5 pb-16 md:px-10">
        <h2 id="apps-title" className="sr-only">
          Apps
        </h2>
        <ul className="grid gap-6 md:grid-cols-2">
          {services.map((s, i) => (
            <ProductCard key={s.title} demo={demo} service={s} eager={i === 0} />
          ))}
        </ul>
      </section>
      {trailer && trailerFor ? (
        <section aria-labelledby="trailer-title" className="border-t border-line bg-surface">
          <div className="mx-auto grid max-w-[75rem] gap-6 px-5 py-14 md:grid-cols-[1fr_1.6fr] md:items-start md:px-10">
            <div className="grid content-start gap-3">
              <PxHeading id="trailer-title">{`${trailerFor.title}: the trailer`}</PxHeading>
              <p className="text-lead">{trailer.title}, on YouTube.</p>
            </div>
            <Trailer id={trailer.youtube_id} title={trailer.title} poster={trailerPoster ?? undefined} />
          </div>
        </section>
      ) : null}
    </Page>
  );
}

/** One app's own page: its video (or the reel placeholder), what it does, store links, its trailer and the other apps. */
export function AttractServicePage({ demo, service }: { demo: DemoContent; service: Service }) {
  const video = videoFor(demo, service.title);
  const poster = video ? imageFile(demo, video.poster) : null;
  const extra = demo.concept?.products[service.title];
  const tall = !!video && video.height > video.width;
  const others = (demo.services?.items ?? []).filter((s) => s.title !== service.title && s.page);
  const trailer = demo.concept?.trailer?.for === service.title ? demo.concept.trailer : null;
  const trailerPoster = service.image ? imageFile(demo, service.image) : null;

  return (
    <Page demo={demo} current="products" bookText={`Building something with graphics, video or glitch effects like ${service.title}? Book a consult.`}>
      <PageTop
        kicker={extra?.kicker ?? "App"}
        title={service.title}
        aside={
          video && poster ? (
            <figure className={tall ? "mx-auto grid w-full max-w-[17rem] gap-3" : "grid gap-3"}>
              <CrtVideo src={videoSrc(demo, video)} poster={poster} priority summaryId="page-video-summary" label={`${service.title} video, no sound`} />
              <figcaption id="page-video-summary" className="text-small text-muted">
                <span className="font-semibold text-text">Video description: </span>
                {video.summary}
              </figcaption>
            </figure>
          ) : (
            <GlitchReel
              images={glitchImages(demo)}
              label="Featured glitches from the Glitch Wizard community"
              caption="Featured glitches from the community"
              priority
            />
          )
        }
      >
        {extra?.badge ? <p className="px w-fit rounded-sm bg-cyan px-3 py-2 text-meta text-on-accent">{extra.badge}</p> : null}
        <p className="text-lead">{service.text}</p>
        {extra?.note ? <p className="text-muted">{extra.note}</p> : null}
        <StoreLinks service={service} />
      </PageTop>

      <section aria-labelledby="features-title" className="border-y border-line bg-surface">
        <div className="mx-auto grid max-w-[75rem] gap-6 px-5 py-14 md:px-10">
          <PxHeading id="features-title">What it does</PxHeading>
          <ul className="grid gap-3 sm:grid-cols-2">
            {(extra?.features ?? []).map((f) => (
              <li key={f} className="flex gap-3 rounded-md border border-line bg-bg p-4">
                <PixelIcon name={iconFor(f)} />
                {f}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {trailer ? (
        <section aria-labelledby="trailer-title" className="mx-auto grid max-w-[75rem] gap-6 px-5 pt-14 md:grid-cols-[1fr_1.6fr] md:items-start md:px-10">
          <div className="grid content-start gap-3">
            <PxHeading id="trailer-title">Watch the trailer</PxHeading>
            <p className="text-lead">{trailer.title}, on YouTube.</p>
          </div>
          <Trailer id={trailer.youtube_id} title={trailer.title} poster={trailerPoster ?? undefined} />
        </section>
      ) : null}

      <section aria-labelledby="more-title" className="mx-auto grid max-w-[75rem] gap-6 px-5 pt-14 md:px-10">
        <PxHeading id="more-title">More apps</PxHeading>
        <p className="flex flex-wrap gap-x-6">
          {others.map((o) => (
            <Link key={o.title} href={conceptHref(demo, o.page)} className={linkClass}>
              {o.title}
              <span aria-hidden="true">&nbsp;→</span>
            </Link>
          ))}
          <Link href={conceptHref(demo, "products")} className={linkClass}>
            All products
          </Link>
        </p>
      </section>
    </Page>
  );
}

/** The waitlist form in its card, on the Lab and Sky pages. */
function WaitlistCard({ demo, concept: c }: { demo: DemoContent; concept: NonNullable<DemoContent["concept"]> }) {
  return (
    <div className="rounded-lg border border-line bg-surface p-5 md:p-8">
      <WaitlistForm business={demo.business.name} contact={c.consult.deliver_to} project={c.lab.title} address={c.mailing_address} />
    </div>
  );
}

/** Sky's own page: only its words, waitlist and video. No vault or booking band. */
export function AttractSkyPage({ demo }: { demo: DemoContent }) {
  const c = demo.concept;
  if (!c) return null;
  return (
    <AttractShell demo={demo} current="sky">
      <section id="attract-top" aria-labelledby="page-title" className="mx-auto max-w-[75rem] px-5 pt-24 pb-12 md:px-10 md:pt-32">
        <SkyBlock demo={demo} eager>
          <PxHeading as="h1" id="page-title" className="px-glow-magenta">
            {c.lab.title}
          </PxHeading>
          <p className="text-lead">{c.lab.text}</p>
          <WaitlistCard demo={demo} concept={c} />
        </SkyBlock>
      </section>
    </AttractShell>
  );
}

/** An app's Android beta: what it is and the sign-up form, beside the app's logo. No booking band. */
export function AttractAndroidBetaPage({ demo }: { demo: DemoContent }) {
  const c = demo.concept;
  const beta = c?.android_beta;
  if (!c || !beta) return null;
  const image = demo.services?.items.find((s) => s.title === beta.for)?.image;
  const logo = image ? imageFile(demo, image) : null;
  return (
    <AttractShell demo={demo} current="android-beta">
      <section
        aria-labelledby="page-title"
        className="relative mx-auto grid max-w-[75rem] gap-10 px-5 pt-24 pb-12 md:grid-cols-2 md:items-start md:gap-14 md:px-10 md:pt-32"
      >
        {/* Only the space above the title is the "top": the header turns solid before anything scrolls under it. */}
        <div id="attract-top" aria-hidden="true" className="pointer-events-none absolute top-0 left-0 h-24 w-px" />
        <div className="grid content-start gap-5">
          <PxHeading as="h1" id="page-title" className="px-glow-magenta">
            {beta.title}
          </PxHeading>
          {logo ? (
            <img src={logo.src} alt={logo.alt} width={logo.width} height={logo.height} fetchPriority="high" decoding="async" className="aspect-[320/138] w-full rounded-md object-cover" />
          ) : null}
          <p className="text-lead">{beta.text}</p>
        </div>
        <div className="rounded-lg border border-line bg-surface p-5 md:p-8">
          <AndroidBetaForm business={demo.business.name} contact={c.consult.deliver_to} app={beta.for} address={c.mailing_address} />
        </div>
      </section>
    </AttractShell>
  );
}

/** The Lab: the current project with its waitlist, then the vault. */
export function AttractLabPage({ demo }: { demo: DemoContent }) {
  const c = demo.concept;
  if (!c) return null;
  return (
    <Page demo={demo} current="lab" bookText="Got an experiment of your own? A one-week prototype sprint is a good way to try it.">
      <section id="attract-top" aria-labelledby="page-title" className="mx-auto max-w-[75rem] px-5 pt-24 pb-12 md:px-10 md:pt-32">
        <SkyBlock demo={demo} eager>
          <Kicker>The Lab</Kicker>
          <PxHeading as="h1" id="page-title" className="px-glow-magenta">
            {`The Lab: ${c.lab.title}`}
          </PxHeading>
          <p className="text-lead">{c.lab.text}</p>
          <WaitlistCard demo={demo} concept={c} />
        </SkyBlock>
      </section>
      <section aria-labelledby="vault-title" className="border-y border-line bg-surface">
        <div className="mx-auto max-w-[75rem] px-5 py-16 md:px-10">
          <Vault demo={demo} id="vault-title" />
        </div>
      </section>
    </Page>
  );
}

/**
 * About: the one player. With the founder's bio, "Meet the founder" is the page's
 * h1 and the 1UP card comes first, with the LinkedIn button at the bottom of the card.
 */
export function AttractAboutPage({ demo }: { demo: DemoContent }) {
  const linkedIn = (
    <div className="pt-2">
      <LinkedInButton demo={demo} />
    </div>
  );
  if (demo.concept?.bio?.length) {
    return (
      <Page demo={demo} current="about">
        <section id="attract-top" aria-labelledby="page-title" className="mx-auto grid max-w-[75rem] gap-6 px-5 pt-24 pb-14 md:px-10 md:pt-32">
          <Kicker>1UP</Kicker>
          <PxHeading as="h1" id="page-title" className="px-glow-magenta">
            {demo.about?.heading ?? "Meet the founder"}
          </PxHeading>
          <ProfileCard demo={demo} headingLevel="h2" eager footer={linkedIn} />
        </section>
      </Page>
    );
  }
  return (
    <Page demo={demo} current="about">
      <PageTop kicker="1UP" title={`About ${demo.business.name}`}>
        {demo.about?.paragraphs.map((p) => (
          <p key={p} className="text-lead">
            {p}
          </p>
        ))}
        {linkedIn}
      </PageTop>
      <section aria-labelledby="player-title" className="border-y border-line bg-surface">
        <div className="mx-auto grid max-w-[75rem] gap-6 px-5 py-14 md:px-10">
          <PxHeading id="player-title">{demo.about?.heading ?? "Meet the founder"}</PxHeading>
          <ProfileCard demo={demo} eager />
        </div>
      </section>
    </Page>
  );
}

/** Press kit: fact sheet, downloads (placeholders until the business sends files) and contact. */
export function AttractPressPage({ demo }: { demo: DemoContent }) {
  const name = demo.business.name;
  const logo = demoImage(demo, "logo");
  const services = demo.services?.items ?? [];
  const stills = services.map((s) => (s.image ? imageFile(demo, s.image) : null)).filter((i) => !!i);
  const owner = demo.people?.[0]?.name;
  const c = demo.concept;
  const about = demo.images?.find((i) => i.role === "about");
  const photo = about ? imageFile(demo, about.file) : null;
  const slugOf = (t: string) => t.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
  // Only the files we have: the studio logo, each app's logo and the founder's photo.
  const downloads = [
    logo ? { ...logo, src: demoImageSrc(demo, logo), title: `${name} logo` } : null,
    ...stills.map((img, i) => ({ ...img, title: `${services[i]?.title ?? "App"} logo` })),
    photo ? { ...photo, title: `Photo of ${owner ?? name}` } : null,
  ]
    .filter((d) => !!d)
    .map((d) => ({ ...d, name: `${slugOf(d.title)}.webp` }));

  return (
    <Page demo={demo} current="press">
      <PageTop kicker="For press and event organisers" title="Press kit">
        <p className="max-w-[40em] text-lead">Everything you need to write about {name} and its apps. Ask for anything that&apos;s missing.</p>
      </PageTop>

      <section aria-labelledby="sheet-title" className="border-y border-line bg-surface">
        <div className="mx-auto grid max-w-[75rem] gap-8 px-5 py-14 md:grid-cols-[1fr_1.3fr] md:px-10">
          <PxHeading id="sheet-title">Fact sheet</PxHeading>
          <dl className="grid gap-4">
            <Fact term="Studio">
              {name}: {(demo.trade?.value ?? demo.hero.headline).toLowerCase()}
            </Fact>
            {owner ? <Fact term="Founder">{owner}, founder and sole owner</Fact> : null}
            {c?.bio?.length ? (
              <Fact term="Founder bio">
                <span className="grid gap-3">
                  {c.bio.map((p) => (
                    <span key={p.slice(0, 24)} className="block">
                      {p}
                    </span>
                  ))}
                </span>
              </Fact>
            ) : null}
            {services.map((s) => (
              <Fact key={s.title} term={s.title}>
                {s.text}
              </Fact>
            ))}
            {c ? <Fact term="Clients">{listWords(c.clients.map((x) => x.name))}</Fact> : null}
            {c?.based_in ? <Fact term="Based in">{c.based_in}</Fact> : null}
            {c?.founded ? <Fact term="Founded">{c.founded}</Fact> : null}
            <Fact term="Website">
              <a href={demo.website} {...external} className="font-semibold text-accent-text underline underline-offset-4">
                {siteLabel(demo.website)}
                <NewTab />
              </a>
            </Fact>
          </dl>
        </div>
      </section>

      <section aria-labelledby="downloads-title" className="mx-auto grid max-w-[75rem] gap-6 px-5 py-14 md:px-10">
        <PxHeading id="downloads-title">Downloads</PxHeading>
        <p className="max-w-[40em] text-muted">Free to use when writing about {name} and its apps. Ask for anything else you need.</p>
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {downloads.map((d) => (
            <li key={d.file} className="marquee-card grid content-start gap-3 rounded-lg border border-line bg-surface p-5">
              <div className="grid h-36 place-items-center overflow-hidden rounded-md bg-bg p-3">
                <img src={d.src} alt="" width={d.width} height={d.height} loading="lazy" decoding="async" className="max-h-full w-auto max-w-full rounded-sm object-contain" />
              </div>
              <h3 className="font-bold">{d.title}</h3>
              <p className="text-small text-muted">
                WebP, {d.width} × {d.height} pixels
              </p>
              <a href={d.src} download={d.name} className="inline-flex min-h-11 items-center font-semibold text-accent-text underline underline-offset-4">
                Download<span className="sr-only"> {d.title}</span>
              </a>
            </li>
          ))}
        </ul>
      </section>

      {demo.email ? (
        <section aria-labelledby="contact-title" className="border-t border-line bg-surface">
          <div className="mx-auto grid max-w-[75rem] gap-4 px-5 py-14 md:px-10">
            <PxHeading id="contact-title">Press contact</PxHeading>
            <p className="text-lead">
              Email{" "}
              <a href={`mailto:${demo.email.address}`} className="font-semibold text-accent-text underline underline-offset-4">
                {demo.email.address}
              </a>{" "}
              for interviews, review copies or anything else.
            </p>
          </div>
        </section>
      ) : null}
    </Page>
  );
}

function Fact({ term, children }: { term: string; children: ReactNode }) {
  return (
    <div className="grid gap-1 border-b border-line pb-3 sm:grid-cols-[10rem_1fr] sm:gap-4">
      <dt className="px text-meta text-cyan">{term}</dt>
      <dd>{children}</dd>
    </div>
  );
}
