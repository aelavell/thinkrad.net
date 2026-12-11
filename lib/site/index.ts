import data from "@/content/site.json";
import type { DemoContent, DemoImage } from "./types";

export type { DemoContent, DemoImage } from "./types";

/** All of the site's words, links and image details: content/site.json. */
export const site = data as unknown as DemoContent;

/** The site's public address, used for canonical links, the sitemap and link previews. */
export const SITE_URL = "https://thinkrad.net";

/** Images and videos live in public/media/. */
export const mediaSrc = (file: string) => `/media/${file}`;

export const demoImage = (demo: DemoContent, role: DemoImage["role"]) => demo.images?.find((i) => i.role === role) ?? null;
export const demoImageSrc = (_demo: DemoContent, img: DemoImage) => mediaSrc(img.file);

/** "a, b and c" */
export function listWords(items: string[]) {
  if (items.length <= 1) return items.join("");
  return `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;
}

/** An address without https:// or www. */
export const siteLabel = (url: string) => url.replace(/^https?:\/\//i, "").replace(/^www\./i, "").replace(/\/$/, "");
