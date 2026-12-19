# Monthly link pass

Goal: one pull request, `Links: <month year>`, label `links`, that adds
the internal links the site is missing now that newer articles exist.
At most 5 edits. Small, natural, worth a reader's click. If nothing is
worth adding, open no PR and say so in one comment on this month's
`Review:` issue.

The daily writer already links each new article to two or three older
ones and edits one or two to link back. This pass catches what that
misses: an older article that should now point to a newer one, or a
page that has become hard to reach.

## Keep it cheap

The site grows every week; this pass must not. Read the index, not the
site.

1. Find the date of the last link pass:
   `gh pr list --label links --state all --limit 1 --json createdAt`.
   None yet: use 35 days ago.
2. Run `npm run links -- --since <that date>`. It prints a short index
   of every published page: title, description, section headings, links
   out and links in, with new articles marked `(new)`. It costs no
   tokens to make; read only that.
3. Do not open every article. Open a file only once you have decided a
   link probably belongs in it, and then only read the section where it
   would go.

## What to look for, in this order

1. **Broken internal links** (listed at the top of the index). Fix each:
   point it at the right page, or remove the link and keep the words.
2. **New articles that older ones should point to.** For each `(new)`
   article, which older articles cover something it explains in more
   depth, or the next step a reader of that article would want? One
   link from the best one or two of them.
3. **Articles fewer than two others link to** (listed in the index):
   the one or two most related articles get a link to it.
4. **Pages that deserve links from articles**: `/print-size-calculator`
   and `/tools` from articles about sizes and print files,
   `/t-shirt-mockup` and `/hoodie-mockup` where an article shows that
   task. Only where it genuinely helps the reader.

## How a link goes in

- In an existing sentence where it reads naturally, or one new short
  sentence when nothing fits ("For the exact sizes, see [how big a
  hoodie print should be](/blog/hoodie-print-size).").
- Anchor text says what the reader gets, in plain words. Never "click
  here", never the same exact keyword over and over.
- At most one new link per article per pass, and never a second link
  to a page the article already links to.
- Never in the first two sentences (the answer goes there), never in a
  heading.
- Change nothing else: no rewording, no new claims, no `updated:` date
  (a link is not an update), no slug changes.
- Writing rules in `BLOG-SYSTEM.md` apply: no em dashes.

## The pull request

- Branch `links/<yyyy-mm>`, title `Links: <month year>`, label `links`.
- Description: a table, one row per edit: the article, the sentence as
  it now reads, the page it links to, and why a reader of that article
  wants it. Then broken links fixed, if any.
- `npm run build` must pass. Run `npm run links` again and paste the
  "fewer than two" section, before and after.
- Never merge. Hassan reviews and merges.
