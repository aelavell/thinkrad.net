import Link from "next/link";
import { buttonClasses } from "@/components/ui/button";
import type { DemoContent } from "@/lib/site";
import { conceptHref } from "@/lib/site/attract";
import { Vault } from "./parts";
import { AttractShell, Kicker, PxHeading } from "./site-shell";

/** The site's "page not found": GAME OVER, and a secret cabinet with the game from the vault. */
export function AttractNotFound({ demo }: { demo: DemoContent }) {
  return (
    <AttractShell demo={demo}>
      <section id="attract-top" aria-labelledby="page-title" className="mx-auto grid max-w-[75rem] gap-5 px-5 pt-24 pb-12 md:px-10 md:pt-32">
        <Kicker>Error 404</Kicker>
        <PxHeading as="h1" id="page-title" className="px-glow-magenta">
          Game over: page not found
        </PxHeading>
        <p className="max-w-[40em] text-lead">That page isn&apos;t here. It may have moved. While you&apos;re lost, you found a secret cabinet.</p>
        <div className="flex flex-wrap gap-3">
          <Link href={conceptHref(demo)} className={buttonClasses()}>
            Continue: go to the home page
          </Link>
          <Link href={conceptHref(demo, "lab")} className={buttonClasses({ variant: "secondary" })}>
            Visit the Lab
          </Link>
        </div>
      </section>
      {demo.concept ? (
        <section aria-labelledby="cabinet-title" className="border-y border-line bg-surface">
          <div className="mx-auto max-w-[75rem] px-5 py-16 md:px-10">
            <Vault demo={demo} id="cabinet-title" />
          </div>
        </section>
      ) : null}
    </AttractShell>
  );
}
