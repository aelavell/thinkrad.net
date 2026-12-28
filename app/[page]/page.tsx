import type { Metadata } from "next";
import { notFound } from "next/navigation";
import * as P from "@/components/site/pages";
import { site } from "@/lib/site";
import { conceptPages, serviceByPage } from "@/lib/site/attract";
import { pageMetadata } from "@/lib/site/metadata";

/** Every inner page is built ahead of time. Old addresses get redirect pages written by scripts/redirects.mjs after the build. */
export const dynamicParams = false;

export function generateStaticParams() {
  return conceptPages(site).map((p) => ({ page: p.page }));
}

type Props = { params: Promise<{ page: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return pageMetadata((await params).page);
}

export default async function Page({ params }: Props) {
  const { page } = await params;
  switch (page) {
    case "clients":
      return <P.AttractWorkPage demo={site} />;
    case "products":
      return <P.AttractProductsPage demo={site} />;
    case "lab":
      return <P.AttractLabPage demo={site} />;
    case "sky":
      return <P.AttractSkyPage demo={site} />;
    case "about":
      return <P.AttractAboutPage demo={site} />;
    case "press":
      return <P.AttractPressPage demo={site} />;
  }
  if (page === site.concept?.android_beta?.page) return <P.AttractAndroidBetaPage demo={site} />;
  const service = serviceByPage(site, page);
  if (!service) notFound();
  return <P.AttractServicePage demo={site} service={service} />;
}
