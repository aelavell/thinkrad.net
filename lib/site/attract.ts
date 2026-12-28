import { demoImageSrc, type DemoContent } from "./index";
import type { DemoVideo } from "./types";

/**
 * The page listing the clients: "work" (Work), or "clients" (Clients) when the redirects
 * send the old /work there.
 */
export const clientsPage = (demo: DemoContent) => (demo.concept?.redirects?.work === "clients" ? "clients" : "work");

/** The fixed pages of the site besides its home page and its products' pages. */
export const attractPages = (demo: DemoContent) =>
  [
    clientsPage(demo) === "clients" ? { page: "clients", title: "Clients" } : { page: "work", title: "Work" },
    { page: "products", title: "Products" },
    { page: "lab", title: "The Lab" },
    { page: "sky", title: "Sky" },
    { page: "about", title: "About" },
    { page: "press", title: "Press kit" },
  ] as const;

/** The pages of the site besides its home page: one per product with a `page`, then the fixed pages. */
export function conceptPages(demo: DemoContent) {
  const services = (demo.services?.items ?? []).filter((s) => s.page).map((s) => ({ page: s.page!, title: s.title }));
  const beta = demo.concept?.android_beta;
  return [...services, ...attractPages(demo), ...(beta ? [{ page: beta.page, title: beta.title }] : [])];
}

/** Old addresses that now live on another of its pages (page -> page). */
export const conceptRedirects = (demo: DemoContent) => Object.entries(demo.concept?.redirects ?? {});

export const conceptHref = (demo: DemoContent, page?: string, hash?: string) =>
  `/${page ?? ""}${hash ? `#${hash}` : ""}`;

/** Where "Book a consult" goes, from every page. */
export const bookHref = (demo: DemoContent) => conceptHref(demo, undefined, "book");

export const serviceByPage = (demo: DemoContent, page: string) => demo.services?.items.find((s) => s.page === page) ?? null;

export const videoFor = (demo: DemoContent, title: string): DemoVideo | null => demo.videos?.find((v) => v.for === title) ?? null;

export const videoSrc = (demo: DemoContent, video: DemoVideo) => `/media/${video.file}`;

export function imageFile(demo: DemoContent, file: string) {
  const img = demo.images?.find((i) => i.file === file);
  return img ? { ...img, src: demoImageSrc(demo, img) } : null;
}

/** "1ST", "2ND", "3RD", "4TH"... for the high-score style lists. */
export function ordinal(n: number) {
  const teen = n % 100 >= 11 && n % 100 <= 13;
  const suffix = teen ? "TH" : ({ 1: "ST", 2: "ND", 3: "RD" } as Record<number, string>)[n % 10] ?? "TH";
  return `${n}${suffix}`;
}

/** The featured glitches, in the owner's order, as pictures for the CRT reel. */
/** The one picture in the hero's CRT frame (concept.hero_image), with its one-frame copy when it is animated. */
export function heroImage(demo: DemoContent) {
  const img = demo.concept?.hero_image ? imageFile(demo, demo.concept.hero_image) : null;
  if (!img) return null;
  return { src: img.src, still: img.still ? `/media/${img.still}` : undefined, alt: img.alt, width: img.width, height: img.height };
}

export const glitchImages = (demo: DemoContent) =>
  (demo.concept?.glitches ?? [])
    .map((f) => imageFile(demo, f))
    .filter((i) => !!i)
    .map(({ src, alt, width, height, still }) => ({ src, alt, width, height, still: still ? `/media/${still}` : undefined }));
