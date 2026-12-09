# The merchform.app blog: how it runs

Hassan reviews; Claude does everything else. The goal is articles a
seller is glad to have found, which is also what earns impressions and
clicks. One good article beats ten thin ones. No slop.

## Who it is for

Small streetwear brands, print-on-demand sellers and people starting a
clothing line: the same people MerchForm is for. They search practical
questions: print files and dpi, print sizes and placement, finishes
(puff, embroidery, foil, distressed), DTG and screen printing, product
photos without a photoshoot, launching and pricing merch.

## The weekly cycle

1. **Topics, once a week (Monday).** A scheduled task gathers data from
   the free sources below and writes a ranked list of 5-10 topics as a
   GitHub issue titled `Topics: week of <date>`. Each topic has: the
   search it answers, the evidence (Search Console impressions, Bing
   volume, autocomplete or forum questions, each linked), what MerchForm
   can add that others can't, and the internal links it would make.
   Nothing gets written yet.
2. **Hassan picks** one or two by commenting on the issue, with any
   angle or correction.
3. **Writing.** For each pick, a branch `blog/<slug>` with one Markdown
   file in `src/content/blog/`, and a pull request. Cloudflare builds a
   preview at `blog-<slug>.merchform.pages.dev`; the PR description
   links it, lists every source used, and says which claims Hassan
   should check.
4. **Review.** Hassan reads the preview on his phone and comments on
   the PR. The session revises on the same branch until he approves.
5. **Hassan merges.** Never Claude. Merging to `main` publishes it.
6. **Monthly check.** For each article live 4+ weeks: impressions,
   clicks, position from Search Console. Propose improving, merging or
   retiring the ones that get nothing, as an issue. Change nothing
   without approval.

Cadence: one or two articles a week at most. More is not better here.

## Free data sources, all automatable

No paid tools. These need no clicking by Hassan once set up:

| Source | What it gives | Access |
|---|---|---|
| Google Search Console API | the real searches the site appears for, impressions, clicks, position; the best topic source once there is traffic | a Google Cloud service account added as a user in Search Console; its JSON key as a secret |
| Bing Webmaster Tools API | keyword search volume estimates (Bing's, but proportional enough to rank topics) | free account, import the site from Search Console in one click, API key from Settings |
| Google autocomplete | what people actually type after a phrase ("puff print vs", "dtg print file") | public suggest endpoint, no key |
| Reddit and forums | real questions in sellers' own words (r/streetwear, r/printondemand, r/screenprinting, r/smallbusiness) | public search, no key |
| Web search | what already ranks, and what it leaves out | built in |

Google Keyword Planner and AnswerThePublic are left out: both need a
person clicking through a website, and their free data adds little to
the above.

## Writing rules

- **Use what only MerchForm knows.** Real print-area sizes in inches
  (from the app repo's garment data), real export dimensions (4096 px
  stills, 300 dpi print files), how each finish is actually made. The
  app repo (`jamalhas378/merchform-ios-app`, private) and its
  `CLAUDE.md` have the facts; quote them, never guess.
- **Every factual claim about the outside world has a source** linked
  in the PR (printer specs, file requirements, costs). If no source,
  leave it out.
- **Images:** real ones only. The app's render tools need a Mac
  (SceneKit), so a cloud session can't make them; it lists the images
  an article needs in the PR, and Hassan or a session on his Mac adds
  them. No stock photos, no generated garments pretending to be renders.
- **Mention MerchForm only where it truly helps** the reader; the "Get
  MerchForm" box at the end is already on every article. Never a
  feature the app doesn't have (no all-over/sublimation printing, no
  cap front panel yet).
- **Internal links:** link to related articles and to `/support` where
  useful; update older articles to link new ones in the same PR.
- **Plain, friendly English.** Short sentences, real examples, no
  filler intro, no em dashes, no "in today's fast-paced world".
- **No counts that change as the app grows.** An article is a dated
  snapshot nobody rewrites, so it says "the art library", "every
  garment", "on iPhone", never "89 pieces" or "six garments". Garment
  facts that don't change with the catalogue (a hoodie's 12 x 16 in
  front print area, 300 dpi) are fine. Pages pull counts from `FACTS`
  in `src/site.ts`; articles don't quote them at all.
- 1,000-2,000 words when the topic needs it; shorter when it doesn't.
- Title under 60 characters, description under 155, slug short and
  permanent.
- The brand rules in this repo's `CLAUDE.md` apply.

## Setup Hassan does once

1. Bing Webmaster Tools: sign in, import merchform.app from Search
   Console, create an API key (Settings > API access).
2. Google Cloud: create a project, enable the Search Console API,
   create a service account and a JSON key; in Search Console, add the
   service account's email as a user (Restricted is enough).
3. Claude Code on the web: connect the GitHub repo
   `jamalhas378/merchform-site`, and give the environment read access
   to `jamalhas378/merchform-ios-app` for the app's facts; in its cloud environment add the two
   secrets (`GSC_SERVICE_ACCOUNT_JSON`, `BING_WEBMASTER_API_KEY`) and
   allow network access to googleapis.com, bing.com,
   suggestqueries.google.com and reddit.com.
4. Schedule the Monday topic task and the monthly check.

Search Console needs a few weeks of data before it is useful; until
then the topic list leans on Bing, autocomplete and forums.
