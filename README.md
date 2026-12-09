# Kalvano Website

Marketing site for [Kalvano](https://kalvano.com), a performance ad creative studio. Formerly Cravio Labs, which is why the project folder still uses that name.

A static site built with vanilla HTML, CSS, and JavaScript. No framework, no build step, no package dependencies. Fonts are self-hosted variable fonts subset by unicode range.

The site does make a few external requests: Calendly for booking links, FormSubmit for the order fit-check form, Stripe Checkout for Starter payments, YouTube once a visitor chooses a video, and Vercel Analytics.

## Structure

```
index.html              Homepage
work/                   Concept project pages (career-move, order-the-coffee, shared-notes)
teardowns/              Creative Teardown pages (ag1, codecademy, graza, hexclad, lmnt). Each is the same template: copy one, change the copy, add a homepage card, the sitemap entry and its place in the Next teardown loop
assets/
  css/base.css          Font faces, primitives, reveal system
  css/sections.css      Older section-level styles
  css/theme.css         Shared theme overrides: Archivo headlines, pill buttons
  css/launch.css        Page layouts and, from line 190, the current navy and orange colours
  css/identity.css      Current layer: new work goes here
  js/main.js            Interactions: reveals, nav, hero reel, video player, order form, analytics events
  fonts/                Self-hosted fonts. Archivo and Instrument Serif are in use; the others are leftovers
  video/                Hero loop and poster, plus render sources that do not deploy
  img/                  Site images
  favicon.svg           Brand favicon
  og-v*.jpg             Social share images (1200 x 630). index.html names the current one
```

The stylesheets load in the order listed above on every page, and later files override earlier ones. Check the later files before changing a rule.

## Run locally

Any static file server works, run from the repository root because some paths are root-absolute. For example:

```sh
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Deployment

Deployed on Vercel as a static site. No build command; the output directory is the repository root.

`vercel --prod` uploads the local working directory, not the git tree, so `.gitignore` does not protect anything. `.vercelignore` is an allow-list: only `index.html`, `robots.txt`, `sitemap.xml`, `assets` and `work` ship, and `assets/video` ships only the hero loop and its poster. Add anything new that the site needs, and keep it an allow-list.

## Notes

- Reveal animations respect `prefers-reduced-motion` and degrade safely without JavaScript (content is visible by default).
- The hero reel and work pages use made-up brands (Lingo34x, FocusAI, LalaCourse), not client campaigns. Say so once, in the fine print, not on every block.
- Creative Teardowns are independent analysis of real brands. Never call them case studies or list those brands as clients, and keep the fine-print note at the foot of the homepage section and of each teardown page.
- Two formats: Creative Showcase when there is finished Kalvano artwork (AG1, Graza, HexClad, the made-up brands), Creative Teardown when it is analysis and a proposed test. Each teardown page shows the brand’s original ad under What we reviewed (files named `assets/img/teardowns/ref-*.webp`), framed apart from Kalvano work and captioned as the brand’s ad, plus one line on what we’d do with the test result. Pages that show an original ad add “Original ads are shown for commentary and belong to their brands.” to the fine print.
