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
   without approval. While Search Console is not connected (setup step
   3), use Bing's numbers instead and say so in the issue, and remind
   Hassan to try adding the service account again.

Cadence: one or two articles a week at most. More is not better here.

## Free data sources, all automatable

Everything is free. No paid SEO tools: exact Google search volume is
paid everywhere (Semrush, Ahrefs, OpenSEO all buy it), so we rank topics
with the free signals below and let Search Console say what works.

`node scripts/keyword-research.mjs` (seeds in `scripts/keyword-seeds.txt`)
pulls the automatable ones in one go and prints a Markdown report; a
source without its key is skipped and named in the report's notes.

| Source | What it gives | Access | In the script |
|---|---|---|---|
| Google autocomplete | what people actually type after a phrase ("puff print vs", "hoodie mockup for") | none | yes |
| Bing Webmaster Tools | search volume (Bing's audience: compare topics, never quote as Google's) and related keywords | free account, API key | yes, with `BING_WEBMASTER_API_KEY`; untested until the key exists |
| Google Search Console | the real searches the site shows for, impressions, clicks, position; the best signal once there is traffic | service account, read-only | yes, with `GSC_SERVICE_ACCOUNT_JSON` (and `GSC_SITE` if the property is not `sc-domain:merchform.app`); untested until the key exists |
| Reddit and forums | real questions in sellers' own words (r/printondemand, r/streetwear, r/screenprinting, r/smallbusiness) | Claude's web search, `site:reddit.com "<seed>"`: Reddit refuses anonymous API calls | no |
| Google Trends | whether a topic is growing or seasonal | trends.google.com through web search when a topic's timing matters; there is no stable free API | no |
| Web search | what already ranks, and what it leaves out | built in | no |

Google Keyword Planner and AnswerThePublic are left out: both need a
person clicking through a website.

## Skills in this repo

`.claude/skills/` holds SEO method, adapted from SearchFit SEO (MIT; its
ads removed). Each opens with a note that this file and `CLAUDE.md` win
where they disagree. Which one when:

- **Monday topics:** `content-strategy` and `keyword-clustering` turn the
  research report into ranked topics, one cluster per article, none
  overlapping an existing page.
- **Writing a pick:** `content-brief` first (in the PR description), then
  the article; `on-page-seo` checks title, description, headings and
  alt text; `internal-linking` adds links to and from existing pages;
  `schema-markup` only if the article needs more than the Article schema
  the layout already adds (a HowTo, an FAQ).
- **AEO and GEO:** `ai-visibility`. In practice: answer the question in
  the first two sentences under each heading, plain facts an assistant
  can quote, a short FAQ of real questions, comparison tables where they
  help. `/llms.txt` describes the app for AI crawlers and lists every
  article on its own.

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

Only step 1 is needed to start; autocomplete and web search need no keys.

1. Claude Code on the web: connect the GitHub repo
   `jamalhas378/merchform-site`, and give the environment read access
   to `jamalhas378/merchform-ios-app` for the app's facts. Allow network
   access to suggestqueries.google.com (and, once their keys exist,
   ssl.bing.com, oauth2.googleapis.com and www.googleapis.com).
2. Bing Webmaster Tools (whenever there are 5 minutes): sign in, import
   merchform.app from Search Console, create an API key (Settings > API
   access), add it to the cloud environment as `BING_WEBMASTER_API_KEY`.
3. Search Console. Done on 9 Dec 2026 except the last step: Google
   Cloud project `merchform-seo`, Search Console API enabled, service
   account `merchform-seo@merchform-seo.iam.gserviceaccount.com`, its
   JSON key in the cloud environment as `GSC_SERVICE_ACCOUNT_JSON`.
   **Not done:** adding that email in Search Console (Settings > Users
   and permissions > Add user, Restricted). Search Console answers
   "email not found" for every service account created since about
   23 Apr 2026, a Google bug it has acknowledged with no fix date.
   Decided 9 Dec: wait for the fix rather than let the service account
   verify the domain itself (a DNS workaround that would make it a full
   owner). Retry monthly; until it works the script reports a
   Search Console error and the rest still runs.
4. Schedule the Monday topic task and the monthly check.

Keys go only into the cloud environment's secrets, never into the repo
or a chat.
