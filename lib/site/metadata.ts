import type { Metadata } from "next";
import { conceptPages } from "./attract";
import { SITE_URL, site, type DemoContent } from "./index";

const listTitles = (demo: DemoContent) => (demo.services?.items ?? []).map((s) => s.title).join(" and ");

/** Link preview image, on every page. */
export function shareMetadata(demo: DemoContent = site): Pick<Metadata, "openGraph" | "twitter"> {
  const si = demo.share_image;
  if (!si) return {};
  const image = { url: `${SITE_URL}/media/${si.file}`, width: si.width, height: si.height, alt: si.alt };
  return {
    openGraph: { siteName: demo.business.name, locale: "en_CA", type: "website", images: [image] },
    twitter: { card: "summary_large_image", images: [image] },
  };
}

/** Title, description, canonical address and link preview for each page ("" is home). */
export function pageMetadata(page = "", demo: DemoContent = site): Metadata {
  const name = demo.business.name;
  let description = demo.hero.intro ?? demo.trade?.value ?? name;
  if (page === "press") description = `Fact sheet, logos, and press contact for ${name}.`;
  else if (page === "clients") description = `The teams ${name} has built apps, graphics and video features for, with the work and the stack.`;
  else if (page === "products") description = `${listTitles(demo)}: the apps ${name} makes and publishes.`;
  else if (page === "lab" && demo.concept) description = `${demo.concept.lab.text} Join the waitlist, and visit the vault.`;
  else if (page === "sky" && demo.concept) description = demo.concept.lab.text;
  else if (page && page === demo.concept?.android_beta?.page) description = demo.concept.android_beta.text;
  else if (page === "about") description = demo.about?.paragraphs[0] ?? name;
  else if (page === "privacy") description = `What ${name}'s forms collect, why, and who to contact.`;
  const label = page === "lab" ? "Lab" : page === "privacy" ? "Privacy" : page ? conceptPages(demo).find((p) => p.page === page)?.title : undefined;
  const title = label ? `${name} - ${label}` : name;
  const path = page ? `/${page}/` : "/";
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: path },
    ...shareMetadata(demo),
    openGraph: { ...shareMetadata(demo).openGraph, title, description, url: path },
  };
}
