import { AttractHome } from "@/components/site/home";
import { site } from "@/lib/site";
import { pageMetadata } from "@/lib/site/metadata";

export const metadata = pageMetadata();

export default function Home() {
  return <AttractHome demo={site} />;
}
