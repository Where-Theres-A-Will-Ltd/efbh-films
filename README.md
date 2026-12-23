# EFBH Films website

The website for EFBH Films & Videography, rebuilt from the original Webflow site
as a static [Astro](https://astro.build) site hosted on Cloudflare.

It looks and moves exactly like the Webflow version: the original stylesheet is
kept as-is and the Webflow animations are replayed with the same GSAP libraries.

## Run it locally

Needs Node 22 (see `.nvmrc`).

```sh
npm install
npm run dev        # http://localhost:4321
```

| Command | What it does |
| --- | --- |
| `npm run dev` | Local dev server with live reload |
| `npm run build` | Builds the site into `dist/` |
| `npm run preview` | Serves the built site |
| `npm run check` | Type-checks the project |
| `npm test` | Smoke tests in a real browser (run `npx playwright install chromium` once first) |
| `npm run deploy` | Builds and deploys to Cloudflare with Wrangler |

## Where things live

```
src/
  pages/            index, contact and 404 pages
  components/       one file per section (Hero, Showreel, Testimonials, Faq, ...)
  data/site.ts      editable text: testimonials, FAQs, services, press, clients
  layouts/          page shell: <head>, SEO tags, analytics
  scripts/          menu, FAQ, carousel, contact form
  scripts/ix/       the Webflow animations (timelines.ts) and their player (runner.ts)
  styles/           original Webflow CSS + overrides.css for rebuild-only rules
  assets/images/    source images, optimised at build time
public/             fonts, videos, SVG logos, favicon, redirects and headers
docs/               editing, deployment and rebuild notes
tests/              Playwright smoke tests
```

## Settings

Copy `.env.example` to `.env` for local use, and set the same values in Cloudflare.

| Variable | Purpose |
| --- | --- |
| `SITE_URL` | The live domain, e.g. `https://www.example.com`. Turns on canonical URLs, `og:url` and the sitemap. |
| `PUBLIC_WEB3FORMS_KEY` | Web3Forms access key for the contact form. Until it is set the form shows its error message. |

More detail: [docs/editing-content.md](docs/editing-content.md),
[docs/deploy-cloudflare.md](docs/deploy-cloudflare.md),
[docs/rebuild-notes.md](docs/rebuild-notes.md).
