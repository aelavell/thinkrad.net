# thinkrad.net

The ThinkRad website: Home, Clients, Products, The Lab, Sky, Glitch X for Android (beta sign-up), About, Press kit, Privacy and a "Game over" 404 page.
It is a Next.js project that builds to plain static files (HTML, CSS, JS, images) in `out/`, served by GitHub Pages, with no server and no database.

## Requirements

- Node.js 20.9 or newer (22 LTS recommended) and npm. Check with `node -v`.
- Internet access during `npm install` and `npm run build` (the build downloads the two fonts once and bundles them into the site).

## Run it on your computer

```bash
npm install        # once
npm run dev        # http://localhost:3000, reloads as you edit
```

## Build it

```bash
npm run build      # writes the finished site to out/
npm run start      # optional: serves out/ at http://localhost:3000 to check it
npm run lint       # code checks
```

GitHub Actions runs this for you on every push (below).

## The forms (FORM_ENDPOINT)

The site has three forms: **Book a consult** (intake), the **Sky waitlist** and the **Glitch X Android beta** sign-up at `/glitchx-android/` (the last two with the unticked CASL consent box and its exact wording, including the mailing address).

- **With `FORM_ENDPOINT` set**, each form POSTs its fields as JSON to that address. It works with Formspree (`https://formspree.io/f/<id>`), Basin, Getform, or your own function (for example a Supabase Edge Function or a Cloudflare Worker). Fields sent: `form` (`consult`, `waitlist` or `android-beta`), `_subject`, `_replyto`, then one field per question (all three start with `First name` and `Last name`; the beta then sends `Play Store email`, and `Contact email` when the visitor fills in that optional field; otherwise `_replyto` is the Play Store email). The waitlist also sends `Apple ID email` when the visitor fills in that optional field. The waitlist and the beta also send a consent record: `Consent`, `Consent wording`, `Consent form` (form name and page address) and `Consent time` (UTC). Keep those records: Canada's anti-spam law (CASL) asks you to be able to show consent.
- **Without it**, pressing Send opens the visitor's email app with a message to allanlavell@thinkrad.net, every field filled in. The visitor presses Send there.

Set it at **build time** (it is baked into the files, and it is not a secret: anyone can see a form's address):

- Locally: copy `.env.example` to `.env.local` and fill in `FORM_ENDPOINT=...`, then `npm run build`.
- On GitHub: add a repository variable named `FORM_ENDPOINT` (see Deploy, below), then re-run the deploy.

All the forms also have a hidden "Leave this empty" field (`_gotcha`) that people never see. When a robot fills it in, the form pretends to send and sends nothing. It is deliberately not named like a real field, so browser autofill leaves it empty.

## Deploy (GitHub Pages)

`.github/workflows/deploy.yml` builds the site and publishes `out/` to GitHub Pages on every push to `master`.

One-time setup in the GitHub repository:

1. Settings > Pages > Build and deployment > Source: **GitHub Actions**.
2. Settings > Pages > Custom domain: `thinkrad.net` (also kept in `public/CNAME`), then tick **Enforce HTTPS** once it is offered.
3. Optional: Settings > Secrets and variables > Actions > Variables, add `FORM_ENDPOINT`.

DNS for thinkrad.net (where the domain's DNS is managed):

- `thinkrad.net` (apex, "@"): **A** records to `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`.
- `www`: **CNAME** to `aelavell.github.io`.
- Email for @thinkrad.net uses separate DNS records (MX, SPF, DKIM). Don't change those.

Once live, add the site to Google Search Console and submit `https://thinkrad.net/sitemap.xml`.

What changed for GitHub Pages, compared with a Next.js host:

- Pages are written as folders (`trailingSlash: true`), so addresses end in `/` (for example `/clients/`).
- GitHub Pages cannot redirect, so `scripts/redirects.mjs` (run after `next build`) writes a small page for each old address in `content/site.json` (`concept.redirects`, for example `/work/` > `/clients/`) that forwards the visitor.
- `public/.nojekyll` stops GitHub from hiding the `_next/` folder.
- `404.html` (the "Game over" page) is served by GitHub Pages for unknown addresses.

## Where to edit things

| To change | Edit |
| --- | --- |
| Almost all words, numbers, clients, products, links, the Lab, the bio | `content/site.json` |
| Images and videos | `public/media/` (keep the same file names, or update them in `content/site.json`; give each image its `width`, `height` and `alt`) |
| Favicon | `public/favicon.ico`, `public/icon-32.png`, `public/apple-touch-icon.png` |
| Link-preview image (1200 x 630) | `public/media/share.png` |
| Page layouts | `components/site/home.tsx` (home), `components/site/pages.tsx` (inner pages), `components/site/site-shell.tsx` (header, footer) |
| Form questions and the consent wording | `lib/site/concept-forms.ts` |
| Where forms go | `FORM_ENDPOINT` (above), and `lib/site/deliver.ts` |
| Privacy page | `app/privacy/page.tsx` |
| Page titles, descriptions, canonical links | `lib/site/metadata.ts`; the site address is `SITE_URL` in `lib/site/index.ts` |
| Old addresses that redirect | `concept.redirects` in `content/site.json` (pages written by `scripts/redirects.mjs`) |
| Colours, spacing, type sizes | `styles/tokens.css` (the ThinkRad colours are the `[data-site="attract"]` block at the end); effects in `styles/attract.css` |

Licences for the fonts, images and video: `CREDITS.md`.
