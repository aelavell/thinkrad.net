import type { Metadata } from "next";
import { AttractNotFound } from "@/components/site/not-found";
import { site } from "@/lib/site";
import { shareMetadata } from "@/lib/site/metadata";

export const metadata: Metadata = { title: { absolute: `${site.business.name} - Page not found` }, robots: { index: false }, ...shareMetadata() };

export default function NotFound() {
  return <AttractNotFound demo={site} />;
}
