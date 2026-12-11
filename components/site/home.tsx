import Link from "next/link";
import { buttonClasses } from "@/components/ui/button";
import type { DemoContent } from "@/lib/site";
import { clientsPage, conceptHref, glitchImages, heroImage } from "@/lib/site/attract";
import { CalendlyEmbed } from "./calendly-embed";
import { ConsultForm, WaitlistForm } from "./concept-forms";
import { HeroHeadline } from "./hero-headline";
import { external, NewTab } from "./new-tab";
import { GlitchReel } from "./glitch-reel";
import { HeroGlitch } from "./hero-glitch";
import { ClientWall, DiscordButton, Highlighted, Offers, SkyBlock, Pillars, ProductCard, ProfileCard, Stats } from "./parts";
import { AttractShell, Kicker, PxHeading } from "./site-shell";

/**
 * Home, in the order the owner asked for: hero (pixel headline with the shader) with the reel, numbers, clients, what they do,
 * products, the Lab, the player, and booking. The hero has Book a consult (main) and Join the Discord (outline). The glitch toy (Bonus Stage) is parked for later; its code stays.
 */
export function AttractHome({ demo }: { demo: DemoContent }) {
  const name = demo.business.name;
  const services = demo.services?.items ?? [];
  const concept = demo.concept;
  const heroGlitch = heroImage(demo);

  return (
    <AttractShell demo={demo} current="home">
      {/* 1. Hero: the cabinet's attract screen */}
      <section id="attract-top" aria-labelledby="hero-title" className="mx-auto grid max-w-[75rem] gap-10 px-5 pt-24 pb-14 md:grid-cols-[1fr_1.05fr] md:items-center md:px-10 md:pt-32 md:pb-20">
        <div className="grid content-start gap-6">
          <HeroHeadline id="hero-title" className="px-glow-magenta text-[clamp(1.3rem,4.4vw,3rem)] leading-[1.3] text-balance">
            <Highlighted text={demo.hero.headline} words={concept?.headline_highlight} />
          </HeroHeadline>
          {demo.hero.intro ? <p className="max-w-[34em] text-lead">{demo.hero.intro}</p> : null}
          <p className="flex flex-wrap items-center gap-4">
            <Link href="#book" className={`${buttonClasses()} attract-cta`}>
              Book a consult
            </Link>
            <DiscordButton demo={demo} />
          </p>
        </div>
        {heroGlitch ? <HeroGlitch image={heroGlitch} /> : <GlitchReel images={glitchImages(demo)} label="Featured glitches from the Glitch Wizard community" priority />}
      </section>

      {/* 2. Numbers */}
      <Stats demo={demo} />

      {/* 3. High scores: clients */}
      <section aria-labelledby="clients-title" className="mx-auto grid max-w-[75rem] gap-6 px-5 py-16 md:px-10 md:py-20">
        <div className="grid gap-3" data-reveal>
          <Kicker>High scores</Kicker>
          <PxHeading id="clients-title">Who {name} has built for</PxHeading>
        </div>
        <ClientWall demo={demo} />
        <p>
          <Link href={conceptHref(demo, clientsPage(demo))} className="inline-flex min-h-12 items-center font-semibold text-accent-text underline underline-offset-4">
            See the work for each client
            <span aria-hidden="true">&nbsp;→</span>
          </Link>
        </p>
      </section>

      {/* 4. What we do */}
      <section id="what-we-do" tabIndex={-1} aria-labelledby="what-title" className="scroll-mt-20 border-y border-line bg-surface outline-none">
        <div className="mx-auto grid max-w-[75rem] gap-8 px-5 py-16 md:px-10 md:py-20">
          <div className="grid gap-3" data-reveal>
            <Kicker>Player 1 ready</Kicker>
            <PxHeading id="what-title" className="px-glow-cyan">
              What {name} does
            </PxHeading>
          </div>
          <Pillars demo={demo} />
          <div className="grid gap-4">
            <h3 className="px text-small text-cyan">Ways to work together</h3>
            <Offers demo={demo} />
          </div>
        </div>
      </section>

      {/* 5. Products */}
      <section id="products" aria-labelledby="products-title" className="mx-auto grid max-w-[75rem] scroll-mt-20 gap-8 px-5 py-16 md:px-10 md:py-20">
        <div className="grid gap-3" data-reveal>
          <Kicker>{demo.services?.heading ?? "Select game"}</Kicker>
          <PxHeading id="products-title">Products</PxHeading>
        </div>
        <ul className="grid gap-6 md:grid-cols-2">
          {services.map((s) => (
            <ProductCard key={s.title} demo={demo} service={s} />
          ))}
        </ul>
      </section>

      {/* 6. The Lab */}
      {concept ? (
        <section id="lab" aria-labelledby="lab-title" className="mx-auto max-w-[75rem] px-5 py-16 md:px-10 md:py-20">
          <SkyBlock demo={demo}>
            <Kicker>The Lab</Kicker>
            <PxHeading id="lab-title" className="px-glow-magenta">
              {concept.lab.title}
            </PxHeading>
            <p className="text-lead">{concept.lab.text}</p>
            <p>
              <Link href={conceptHref(demo, "lab")} className="inline-flex min-h-12 items-center font-semibold text-accent-text underline underline-offset-4">
                Visit the Lab
                <span aria-hidden="true">&nbsp;→</span>
              </Link>
            </p>
            <div className="rounded-lg border border-line bg-surface p-5 md:p-8">
              <WaitlistForm business={name} contact={concept.consult.deliver_to} project={concept.lab.title} address={concept.mailing_address} />
            </div>
          </SkyBlock>
        </section>
      ) : null}

      {/* 7. 1UP: meet the founder */}
      <section id="about" aria-labelledby="about-title" className="scroll-mt-20 border-y border-line bg-surface">
        <div className="mx-auto grid max-w-[75rem] gap-8 px-5 py-16 md:px-10 md:py-20">
          <div className="grid max-w-[46rem] content-start gap-4" data-reveal>
            <Kicker>1UP</Kicker>
            <PxHeading id="about-title">{demo.about?.heading ?? "About"}</PxHeading>
            {demo.about?.paragraphs.map((p) => (
              <p key={p} className="text-lead">
                {p}
              </p>
            ))}
          </div>
          <ProfileCard demo={demo} />
        </div>
      </section>

      {/* 8. Insert coin: book a consult */}
      {concept ? (
        <section id="book" tabIndex={-1} aria-labelledby="book-title" className="mx-auto grid max-w-[75rem] scroll-mt-20 gap-8 px-5 py-16 outline-none md:px-10 md:py-20">
          <div className="grid gap-4" data-reveal>
            <Kicker>Insert coin</Kicker>
            <PxHeading id="book-title" className="px-glow-magenta">
              Book a consult
            </PxHeading>
          </div>
          <div className="grid gap-8 md:grid-cols-[1fr_1.3fr]">
            <div className="grid content-start gap-4">
              <h3 className="px text-small text-cyan">Pick a time</h3>
              {concept.links?.calendly ? (
                <div id="book-calendly" className="grid scroll-mt-24 content-start gap-3">
                  <CalendlyEmbed url={concept.links.calendly.href} title={`Book a time with ${demo.people?.[0]?.name ?? name} on Calendly`} />
                  <p>
                    <a href={concept.links.calendly.href} {...external} className="inline-flex min-h-12 items-center font-semibold text-accent-text underline underline-offset-4">
                      {concept.links.calendly.label}
                      <NewTab />
                    </a>
                  </p>
                </div>
              ) : null}
            </div>
            <div className="grid content-start gap-4">
              <h3 className="px text-small text-cyan">Or tell {name} about it</h3>
              <div id="book-form" className="scroll-mt-24 rounded-lg border border-line bg-surface p-5 md:p-8">
                <ConsultForm business={name} deliverTo={concept.consult.deliver_to} currency={concept.currency} />
              </div>
            </div>
          </div>
        </section>
      ) : null}
    </AttractShell>
  );
}
