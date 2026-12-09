# Sunday planner

Goal: one issue that gives Hassan everything for his Sunday hour.

## 1. Know where we are

- Live articles: `src/content/blog/*.md` without `draft: true`.
- Open article PRs (`gh pr list --label article`) and their topics.
- Last week's issue (`gh issue list --label weekly-plan`): which topics
  were ticked, written, merged, skipped, and Hassan's comments. Unticked
  topics that still score well may carry over, marked as such.
- `marketing/links.md`: what has been done and what is next.

## 2. Research

- `npm install` once, then `npm run research` (seeds in
  `scripts/keyword-seeds.txt`; add seeds you find worth tracking, in
  the same PR as nothing else, or list them in the issue for Hassan).
- For every candidate: web search the exact phrase and read what
  ranks; search `site:reddit.com <phrase>` for real questions.
- Use the skills `content-strategy` and `keyword-clustering`.

## 3. Pick about 10 topics to the mix

Score each as BLOG-SYSTEM.md "Choosing a topic" says (demand, can we
win it, brand fit). Fill the week: 4-5 guides, 1-2 product posts, and
one comparison only if 10 or more articles are live. Order them in the
order you would write them. Give each an id: T1, T2...

## 4. Find this week's community replies (3-5)

Recent threads (last ~30 days, still open to replies) on Reddit or
forums where one of our *live* pages genuinely answers the question.
For each: the link, why it fits, and a drafted reply that helps on its
own; the link to our page only if it adds something, never as the
point. Respect each subreddit's self-promotion rules (read them). No
thread where we'd only be advertising.

## 5. This week's link item (one)

The next not-done line in `marketing/links.md`: draft everything Hassan
needs to submit it (listing text, category, short and long description,
which screenshots from `public/assets/`). If the list is done, suggest
new candidates instead.

## 6. Post the issue

`gh issue create --label weekly-plan --title "Week of <Monday date>"`.
Body, in this order:

```
## Topics (tick the ones to write; order = writing order)
- [ ] **T1 · Guide · <working title>**
  Search: "<keyword>" · Demand: <evidence, linked> · Ranking now: <top
  results, one line each> · Verdict: easy|possible|hard · Fit: high|medium
  · What only we can add: <one line> · Links to/from: <our pages>
...

## Today's pick
T? — why.

## Community replies (post from your account)
1. <thread link> — <why> 
   > drafted reply

## Link item
<the prepared submission>

## Next tool idea (only if one stands out)

## Reply here
Tick topics, reorder by editing, or comment. The daily writer reads
this issue every morning: `use T4`, `find more`, `skip today`.
```

Plain English, no em dashes. Then stop: the planner writes no articles.
