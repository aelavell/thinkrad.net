import type { ReactNode } from "react";
import { AttractShell, Kicker, PxHeading } from "@/components/site/site-shell";
import { site } from "@/lib/site";
import { pageMetadata } from "@/lib/site/metadata";

export const metadata = pageMetadata("privacy");

const link = "font-semibold text-accent-text underline underline-offset-4";

function Part({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className="grid gap-3">
      <h2 id={id} className="px text-small text-cyan">
        {title}
      </h2>
      {children}
    </section>
  );
}

/**
 * A plain-language privacy notice for the forms and the
 * embedded Calendly and YouTube players. Keep it in step with how the forms are really delivered
 * (FORM_ENDPOINT) and what they ask for.
 */
export default function PrivacyPage() {
  const name = site.business.name;
  const email = site.concept?.consult.deliver_to ?? site.email?.address ?? "";
  const beta = site.concept?.android_beta;
  const address = site.concept?.mailing_address;
  return (
    <AttractShell demo={site} current="privacy">
      <article id="attract-top" aria-labelledby="page-title" className="mx-auto grid max-w-[48rem] gap-8 px-5 pt-24 pb-16 md:px-10 md:pt-32">
        <div className="grid gap-4">
          <Kicker>Privacy</Kicker>
          <PxHeading as="h1" id="page-title" className="px-glow-magenta">
            Privacy
          </PxHeading>
          <p className="text-lead">
            This page explains what {name}&apos;s forms collect, why, and who to contact about it. {name} is run by {site.people?.[0]?.name ?? name}
            {site.concept?.based_in ? ` in ${site.concept.based_in}` : ""}.
          </p>
        </div>

        <Part id="collect" title="What the forms collect">
          <ul className="grid list-disc gap-2 pl-5">
            <li>
              <strong>Book a consult:</strong> your first and last name, your email address, what you would like, what you are building, its stage, your timeline and
              your budget range.
            </li>
            <li>
              <strong>{site.concept?.lab.title ?? "Waitlist"} waitlist:</strong> your first and last name, your email address, your Apple ID email if you choose to give it, and a record of your consent: that you ticked the
              box, the exact wording beside it, which form it was, and the date and time.
            </li>
            {beta ? (
              <li>
                <strong>{beta.for} Android beta:</strong> your first and last name, the email address you use for the Play Store, your contact email address if you choose to give one, and the same record of your
                consent.
              </li>
            ) : null}
          </ul>
          <p>The forms have a hidden field that people never see, used only to catch spam robots.</p>
        </Part>

        <Part id="why" title="Why">
          <p>
            Consult requests are used only to reply to you about your project. Waitlist email addresses are used only to send you news about{" "}
            {site.concept?.lab.title ?? "the project"}, as the consent box says. An Apple ID email is used only to give you access to the Apple TestFlight alpha.{" "}
            {beta ? (
              <>
                For the {beta.for} Android beta, your Play Store email is used to give you access to the beta through Google Play. News about {beta.for} for
                Android goes to your contact email or, if you leave that empty, to your Play Store email. Neither is used for anything else.{" "}
              </>
            ) : null}
            {name} does not sell or share your details for anyone else&apos;s
            marketing.
          </p>
        </Part>

        <Part id="how" title="How your message reaches us">
          <p>
            The forms send what you enter to {name} by email, either through a form service that delivers it to {email}, or by opening your own email
            app with the message filled in for you to send.
          </p>
          <p>
            The booking calendar is provided by Calendly, and the Glitch Wizard trailer by YouTube (privacy-enhanced mode, loaded only when you press
            play). They have their own privacy policies. This site uses no analytics or advertising cookies.
          </p>
        </Part>

        <Part id="choices" title="Your choices">
          <p>
            You can unsubscribe from the waitlist or beta emails at any time, using the link in any email or by writing to us. You can also ask to see, correct or
            delete what {name} holds about you.
          </p>
        </Part>

        <Part id="contact" title="Who to contact">
          <p>
            Email{" "}
            <a href={`mailto:${email}`} className={link}>
              {email}
            </a>
            {address ? (
              <>
                , or write to {name}, {address}.
              </>
            ) : (
              "."
            )}
          </p>
        </Part>
      </article>
    </AttractShell>
  );
}
