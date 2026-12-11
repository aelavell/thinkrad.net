import { Press_Start_2P } from "next/font/google";

/**
 * The pixel display face for the site: headings and numbers only.
 * Self-hosted by Next at build time; it is the site's display face.
 */
export const pressStart = Press_Start_2P({ weight: "400", subsets: ["latin"], variable: "--font-press-start", display: "swap" });
