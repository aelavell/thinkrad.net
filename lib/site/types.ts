/** The shape of content/site.json: every word, link and picture on the site. */
type Sourced = { source?: string };

export type DemoImage = Sourced & {
  /** A file in public/media/ */
  file: string;
  role: "logo" | "hero" | "about" | "gallery" | "product" | "client";
  /** What the picture shows. Empty only for the logo and client logos (the name is next to them). */
  alt: string;
  width: number;
  height: number;
  /** Animated images only: a one-frame copy (a file in public/media/) shown under reduced motion. */
  still?: string;
};

/** A link their own site shows (to a product page, store listing or booking page). */
export type DemoLink = Sourced & { href: string; label: string };

/** A video their own site shows, copied to public/media/ (MP4, no sound track). */
export type DemoVideo = Sourced & {
  file: string;
  /** A file from images shown until the video loads, and instead of it with reduced motion. */
  poster: string;
  /** The title of the service it shows. */
  for: string;
  /** What happens in the video, in plain words: the text alternative (the videos have no sound). */
  summary: string;
  width: number;
  height: number;
};

/** A client the business has worked with. */
export type DemoClient = {
  name: string;
  role: string;
  work: string;
  stack: string[];
  /** A file from images (role "client"). */
  logo?: string;
  current?: boolean;
  /** The client's own website (or the page the owner chose), linked from the Work page. */
  url?: string;
};

/** The site's own content: numbers, clients, what ThinkRad does, the Lab and booking. */
export type DemoConcept = Sourced & {
  /** Pixel counters under the hero. A stat the owner hasn't given yet is a placeholder in the component. */
  stats: { value: number; suffix?: string; label: string }[];
  clients: DemoClient[];
  pillars: { title: string; text: string; points: string[]; proof: string[] }[];
  offers: { title: string; text: string }[];
  /** Product details for the services with a page, by service title. */
  products: Record<string, { kicker: string; features: string[]; badge?: string; note?: string }>;
  /** The Lab's project; text: its words on the home, Lab and Sky pages; image: a phone screenshot from images, shown in a phone frame. */
  lab: { title: string; text: string; image?: string };
  /** An app's Android beta sign-up page, /<page>; for: the service it belongs to, whose logo it shows and whose card links to it; nav_label: its name in the header menu. */
  android_beta?: { page: string; for: string; title: string; text: string; link_label: string; nav_label: string };
  /** One gallery image (its still copy, when it has one) in the hero's CRT frame, in place of the reel. */
  hero_image?: string;
  /** Words of the hero headline set in the second colour (cyan), as written there. */
  headline_highlight?: string[];
  /** Browser titles as "ThinkRad" (home) and "ThinkRad - Clients" (other pages). */
  short_titles?: boolean;
  /** The service whose video and "shown at" list become the Lab's "From the vault" piece. */
  vault: { title: string; year: string };
  consult: { options: { title: string; text: string; kind: "free" | "paid" }[]; deliver_to: string };
  /** Old pages that now live elsewhere: page -> page. */
  redirects?: Record<string, string>;
  /** The founder's bio, word for word, one string per paragraph. Shown with the "about" photo. */
  bio?: string[];
  /** The year the business was founded. */
  founded?: string;
  /** Where the business is based (press kit). */
  based_in?: string;
  /** The mailing address in the waitlist's consent wording (CASL). Left out: a [mailing address] placeholder. */
  mailing_address?: string;
  /** The currency the consult form's budget ranges are in, when the owner has confirmed it. */
  currency?: "CAD";
  /** Links: booking calendar and social profiles. */
  links?: { calendly?: DemoLink; linkedin?: DemoLink; discord?: DemoLink };
  /** A YouTube trailer for one service, embedded on its page through youtube-nocookie.com after a click. */
  trailer?: { for: string; youtube_id: string; title: string };
  /** Featured community glitches: files from images (role "gallery"), in the owner's order. */
  glitches?: string[];
};

/** A person their site names, with only the links their site gives for them. */
export type DemoPerson = Sourced & { name: string; links?: DemoLink[] };

export type DemoContent = {
  /** The site's own address. */
  website: string;
  business: Sourced & { name: string };
  trade?: Sourced & { value: string };
  hero: Sourced & { headline: string; intro?: string };
  highlights?: Sourced & { items: string[] };
  service_area?: Sourced & { places: string[] };
  phone?: Sourced & { display: string; tel: string };
  /** An email address their own site publishes (in its text or a mailto link). */
  email?: Sourced & { address: string };
  services?: {
    /** Section title; leave out for the default wording for this kind of business. */
    heading?: string;
    items: (Sourced & {
      title: string;
      text: string;
      /** A file from images (role "product") shown on this card. */
      image?: string;
      link?: DemoLink;
      /** Its App Store (or other store) listing. */
      store?: DemoLink;
      /** This service's own page, /<page>. */
      page?: string;
    })[];
  };
  about?: Sourced & { heading?: string; paragraphs: string[] };
  /** Only reviews their own site shows, word for word, with the name as they show it. */
  reviews?: (Sourced & { quote: string; name: string })[];
  hours?: Sourced & { lines: string[] };
  images?: DemoImage[];
  videos?: DemoVideo[];
  people?: DemoPerson[];
  /** Events or places their site says their work was shown at, as their site names them. */
  shown_at?: Sourced & { items: { name: string; link?: DemoLink }[] };
  concept?: DemoConcept;
  /**
   * The link-preview picture (og:image and twitter:image) on every page, so apps
   * don't pick a random photo: a 1200 x 630 PNG or JPG in public/media/, under 300 KB.
   */
  share_image?: { file: string; alt: string; width: 1200; height: 630 };
};
