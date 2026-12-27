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

## The rhythm

Four scheduled tasks in Claude Code on the web do the work, each
following its own file in `automation/` (edit the file, not the task,
to change what a task does). Times are Pakistan time (UTC+5).

| Task | When | Follows | Produces |
|---|---|---|---|
| Sunday planner | Sundays 8:00 | `automation/sunday-planner.md` | a plan page at `plans.merchform.pages.dev/plan/<date>` (scored topics, community replies, this week's link item) and a short issue, `Week of <date>`, linking it |
| Daily writer | every day 6:00 | `automation/daily-writer.md` | one article as a pull request with a preview, or revisions Hassan asked for, or nothing |
| Monthly review | 1st of the month, 9:00 | `automation/monthly-review.md` | one issue, `Review: <month>`: what worked and what to fix, from Search Console |
| Monthly link pass | 2nd of the month, 9:00 | `automation/link-pass.md` | one pull request, `Links: <month>`, of at most 5 internal links older pages now need, or nothing |

**Hassan's week** is about an hour on Sunday and a few minutes a day:

- **Sunday, ~60 min,** from the week's plan page: tick topics in the
  order to write them and press Send picks (it copies `write T1, T3...`
  to paste on the issue);
  post the drafted replies from his own accounts; submit the week's
  directory listing or journalist answer; anything flagged for a session
  with Claude on his Mac (new screenshots, the next tool).
- **Each day, 5-10 min:** read the article's preview. Merge it to
  publish. Or comment on the PR what to change, or one of:
  `use T4` (write topic T4 instead), `find more` (research more
  topics), `skip today`. The next morning's run acts on it.

**Claude never merges, never posts outside GitHub, never creates
accounts.** Merging publishes; posting in communities and directories
is Hassan's, from his own accounts (those sites ban automated posting).

### The mix

The planner fills each week to this mix, so nobody decides it daily:

- **Guides (4-5 a week):** a real question a seller asks, answered
  properly ("What DPI should a print file be?", "Puff print vs
  embroidery"). These build rankings and trust. MerchForm appears only
  where it truly helps.
- **Product posts (1-2 a week):** a task done in MerchForm ("How to make
  a hoodie mockup on iPhone"), real steps, real screenshots.
- **Comparisons (at most 1 a week, only once 10 articles are live):**
  "Best 3D mockup apps for iPhone", "MerchForm vs Placeit". Every claim
  about another product comes from that product's own page, linked.
  Lead with MerchForm (see "Selling MerchForm" below). No invented ratings or reviews.
- **Tools (about one a month, built with Hassan, not by a task):** a
  free page that does a job, like the print size and DPI calculator.
  Tools earn links that articles don't. The planner suggests the next
  one when it sees a question asked again and again.

### Choosing a topic

Every topic in the issue is scored on three things, and must pass the
first two:

1. **Demand.** It appears in autocomplete, has Bing impressions, or real
   people ask it on Reddit or forums (linked). Nobody searches it, no
   article.
2. **Can we win it.** Search it and read the top 10. Hard: the results
   are Canva, Placeit, Printful, Freepik, Adobe and the like, with good
   pages. An opening: Reddit or Quora threads, thin or old pages,
   off-topic pages, or nobody answering the exact question. List what
   ranks and give a verdict: easy, possible, hard. Long-tail first; a
   hard keyword only if it matches the brand exactly, at most one a week.
3. **Brand fit.** High: MerchForm solves it. Medium: our audience cares
   (starting a brand, print on demand). Low: skip unless it is easy.

No topic may overlap a live article or an open PR; one search, one page.

### The quality gate

The writer checks every article against this before opening a PR; if
it can't pass, it says why on the issue and skips the day.

1. The answer is in the first two or three sentences. No warm-up.
2. Something only we can say: real print sizes, real export facts, real
   screenshots, what we tested. Not a rewrite of what already ranks.
3. Every outside claim has a source, linked in the article or the PR.
4. As long as the answer needs. No padding.
5. Links to two or three related pages, and at least one existing page
   links back (edited in the same PR).
6. Would a seller bookmark it? If not, it isn't ready.
7. The writing rules below.

At most one article a day, never a quota: a day with no good topic is
skipped. Three unmerged article PRs open means no new article until
Hassan catches up; that day only revisions.

### Links (backlinks)

`marketing/links.md` is the tracker: every directory, community thread,
journalist answer and partner, with its status, so nothing is done
twice. The planner drafts; Hassan posts. Never buy links or swap them
in bulk.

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
| Google Search Console | the real searches the site shows for, impressions, clicks, position; the best signal once there is traffic | service account, read-only | yes, with `GSC_SERVICE_ACCOUNT_JSON` (and `GSC_SITE` if the property is not `sc-domain:merchform.app`); working since 19 Dec 2026 |
| Reddit and forums | real questions in sellers' own words (r/printondemand, r/streetwear, r/screenprinting, r/smallbusiness) | Claude's web search, `site:reddit.com "<seed>"`: Reddit refuses anonymous API calls | no |
| Google Trends | whether a topic is growing or seasonal | trends.google.com through web search when a topic's timing matters; there is no stable free API | no |
| Web search | what already ranks, and what it leaves out | built in | no |

Google Keyword Planner and AnswerThePublic are left out: both need a
person clicking through a website.

## Skills in this repo

`.claude/skills/` holds SEO method, adapted from SearchFit SEO (MIT; its
ads removed). Each opens with a note that this file and `CLAUDE.md` win
where they disagree. Which one when:

- **Sunday topics:** `content-strategy` and `keyword-clustering` turn the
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
  `CLAUDE.md` have the facts; quote them, never guess. Without the app
  repo, the facts on this site are the source: `FACTS` in `src/site.ts`,
  `src/components/PrintSizes.astro`, `/llms.txt`, the product pages.
- **Every factual claim about the outside world has a source** linked
  in the PR (printer specs, file requirements, costs). If no source,
  leave it out.
- **Images:** real ones only. The app's render tools need a Mac
  (SceneKit), so a cloud session can't make them; it lists the images
  an article needs in the PR, and Hassan or a session on his Mac adds
  them. Existing images in `public/assets/` (garment renders, finish
  close-ups, `device-*.png` app screenshots) may be reused. No stock photos, no generated garments pretending to be renders.
- **Mention MerchForm only where it truly helps** the reader; the "Get
  MerchForm" box at the end is already on every article. Never a
  feature the app doesn't have (no all-over/sublimation printing, no
  cap front panel yet).
- **Selling MerchForm** (Hassan's rule, 27 Dec 2026). Whenever an
  article or page describes MerchForm, above all beside other products,
  sell it and never talk it down:
  - Make it our pick in the opening, and show its full range: design,
    every finish, real print size, 4K photos, Listing Kit, videos,
    print files. Never reduce it to one or two features.
  - No "better than MerchForm for", no "look elsewhere if", no list of
    what it lacks, no "we are not neutral" or "we have not tested".
  - Describe other products briefly and factually, and don't send
    readers to them in the opening.
  - Selling is not inventing: claims about MerchForm and others stay
    true and sourced, "our app" is said once, Pro is stated plainly,
    and we never claim to have tested something we didn't.
- **Internal links:** link to related articles and to `/support` where
  useful; update older articles to link new ones in the same PR.
  Once a month the link pass catches what that misses, reading
  `npm run links` (an index of every page and its links, made by a
  script, no AI) rather than the whole site, so its cost stays small
  as the site grows.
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
3. Search Console. Done: Google Cloud project `merchform-seo`, Search
   Console API enabled, service account
   `merchform-seo@merchform-seo.iam.gserviceaccount.com` added as a
   Restricted user (19 Dec 2026, once Google's "email not found" bug
   let it), its JSON key in the cloud environment as
   `GSC_SERVICE_ACCOUNT_JSON`. Checked the same day from a cloud run:
   `npm run research` returned 28 days of real queries.
4. The scheduled tasks (above): the first three created 10 Dec 2026 on Opus 5.5
   with the `merchform-site` repository and environment.

Keys go only into the cloud environment's secrets, never into the repo
or a chat.
