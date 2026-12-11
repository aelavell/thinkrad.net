import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Plain static files in out/, deployed to GitHub Pages, no server needed.
  output: "export",
  // GitHub Pages serves folders: each page is written as <page>/index.html, at /<page>/.
  trailingSlash: true,
  images: { unoptimized: true },
  // Where the two forms send their fields (see README.md). Read once, at build time.
  env: { FORM_ENDPOINT: process.env.FORM_ENDPOINT ?? "" },
};

export default nextConfig;
