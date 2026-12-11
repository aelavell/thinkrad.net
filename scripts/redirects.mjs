// GitHub Pages has no server-side redirects, so this writes a small HTML page for each old
// address in content/site.json (concept.redirects) that sends the visitor on to the new one.
// Runs after `next build` (see package.json "postbuild").
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

const site = JSON.parse(readFileSync(new URL("../content/site.json", import.meta.url), "utf8"));
const redirects = site.concept?.redirects ?? {};

for (const [from, to] of Object.entries(redirects)) {
  const target = `/${to}/`;
  const html = `<!DOCTYPE html><html lang="en-CA"><head><meta charset="utf-8"><title>Moved</title>
<link rel="canonical" href="https://thinkrad.net${target}"><meta name="robots" content="noindex">
<meta http-equiv="refresh" content="0; url=${target}"><script>location.replace(${JSON.stringify(target)}+location.search+location.hash)</script>
</head><body><p>This page has moved to <a href="${target}">${target}</a>.</p></body></html>\n`;
  mkdirSync(`out/${from}`, { recursive: true });
  writeFileSync(`out/${from}/index.html`, html);
}
console.log(`Wrote ${Object.keys(redirects).length} redirect pages.`);
