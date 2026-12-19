# merchform.app

The website for MerchForm, the iPhone app. Built with Astro (astro.build),
deployed by Cloudflare Pages on every push to `main`
(build command `npm run build`, output folder `dist`). Every other branch
gets a preview at `<branch>.merchform.pages.dev`.

```sh
npm install
npm run dev      # http://localhost:4321, drafts included
npm run build    # what Cloudflare runs; output in dist/
```

## Where things are

- `src/layouts/Base.astro` — every page's head, header and footer. Share
  previews, icons, the App Store banner on iPhone (`apple-itunes-app`) and
  the canonical address all come from the props a page passes.
- `src/site.ts` — the App Store link (`appStoreURL(campaign)`), Terms,
  support address. Fill `PROVIDER_TOKEN` from App Store Connect's campaign
  link generator so downloads from the site are counted per `ct`.
- `src/pages/` — `index`, `t-shirt-mockup`, `hoodie-mockup`, `about`,
  `privacy`, `support`, `404`, the blog, and
  `sitemap.xml.ts`, which lists every page and published article.
- `public/` — `styles.css`, images in `assets/`, icons, `robots.txt`.
- `automation/` — what the scheduled blog tasks do, step by step;
  `marketing/links.md` — the backlink tracker.
- `src/pages/llms.txt.ts` — `/llms.txt`, a plain description of the app
  for AI assistants, built from `FACTS` and listing every article.
- `scripts/link-map.mjs` (`npm run links`) — every page's internal
  links as a short index, for the monthly link pass.
- `scripts/keyword-research.mjs` (`npm run research`) — free keyword
  data for the blog; `.claude/skills/` — the SEO method. Both are
  described in `BLOG-SYSTEM.md`.

Pages build as `privacy.html` etc. (`build.format: 'file'`), so `/privacy`
and `/support` answer without a redirect. The 1.0 app links there; never
move them.

## Writing an article

Add `src/content/blog/<slug>.md`; the slug is the address
(`/blog/<slug>`), so pick it once and never change it.

```md
---
title: "What DPI should a print file be?"
description: "One or two sentences. Shown in Google and in share previews."
date: 2026-12-05
updated: 2026-12-20      # optional
image: /assets/blog/print-file-dpi.jpg   # optional, put the file in public/assets/blog/
imageAlt: "What the image shows"
draft: true              # leave out, or false, to publish
---
```

The layout, the "Get MerchForm" box at the end, the blog list, the
sitemap and the share preview follow on their own. The Blog link in the
header and footer appears once one article is published; until then
`/blog` is marked noindex. `print-file-dpi.md` is a sample draft: replace
or delete it.

Write for a seller with a real question, from what MerchForm's work
taught us (print files, finishes, placement, product photos). No
mass-produced articles: one useful page beats ten thin ones, and Google
demotes the thin ones.

## The blog workflow

`BLOG-SYSTEM.md`: a Sunday issue of scored topics, Hassan ticks them,
a daily task writes one as a pull request with a preview, Hassan reviews
and merges. The steps each task follows are in `automation/`.
**Claude never merges to `main`**; merging publishes.

## Rules

- The app's brand rules apply: Ember (`--ember`) is a fill, never text,
  at most twice per screen; no em dashes in anything a visitor reads.
- Say only what is true of the live app. Since 1.1 the app needs Pro
  after onboarding, so "free" means free to download and to try on your
  own design, never free to use.
- If the app starts collecting anything new, update `privacy` in the same
  change.

## Facts that change

Counts and platform (garments, finishes, artwork, fonts, fabric shades,
layers, listing-kit shots, "iPhone", "iOS 17 or later") live in
`FACTS`, `GARMENTS`, `FINISHES` and `VIDEO_STYLES` in `src/site.ts`, each with its
source in the app repo beside it. Pages read them (`count()` writes
"six", `list()` writes "a, b and c"); never type one into a page. When
the app adds a garment or a batch of artwork, change that file and
nothing else. Blog articles don't quote counts at all (BLOG-SYSTEM.md).
The finish grid and garment rail on the home page are still hand-written,
since each tile needs its own image.

## Product pages

`/t-shirt-mockup` and `/hoodie-mockup` each answer one search ("3d
t-shirt mockup", "hoodie mockup"), the same words as the App Store
title. They are built only from the home page's pieces (hero with a
phone and two floating cards, the garment rail, feature rows, the
closing band) plus `PrintSizes`, `FaqSection` and `Closing` in
`src/components/`, so they share its rhythm: centred section heads, the
same image sizes, two Embers (hero button, closing button). A first
version with a free-form layout and a 3-across photo grid read as
unfinished; don't go back to that. Phone screenshots (`device-*.png`)
are the App Store shots in `Releasing/SS/engine/framed`, resized to
640 x 1333; garment shots are rendered with the app's engine
(`AssetReview/render_site.swift`). Their sizes and features come from the app's `Garment.swift` and
exporter: change a fact there first, then here. A new garment page
(crewneck, cap) follows the same shape and joins the footer and
`sitemap.xml.ts`. `/about` has no person's name yet; add one if Hassan
wants it, since a named maker helps an About page.

## Caching

Cloudflare lets browsers keep files in `public/` for four hours; pages
themselves revalidate on every visit. So `Base.astro` links the
stylesheet as `/styles.css?v=<hash of its contents>`: a style change
gets a new address and loads at once. Without it, returning visitors got
new pages with old styles for hours. An image replaced under the same
name has the same problem: give a changed image a new filename.

## Campaigns

Every App Store button calls `appStoreURL('<placement>')` (`site.ts`),
which carries the provider token and a `ct` naming the button. A visit
that arrives with `?ct=<word>` (a link from TikTok, YouTube…) overrides
that: a script in `Base.astro` keeps the word in sessionStorage for the
tab and writes it onto every App Store link, so the install is credited
to the platform, not the website. Pages with `?ct=` still declare the
clean URL as canonical. Link conventions: `Distribution/CLAUDE.md` in
the app repo, "Measuring it".
