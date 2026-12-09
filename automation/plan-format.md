# The weekly plan page

The Sunday planner writes the week's plan as `plans/<monday date>.json`
on the `plans` branch, never on `main`. Cloudflare builds that branch as
a preview, and `src/pages/plan/[week].astro` turns each file into a page
Hassan skims on his phone:

    https://plans.merchform.pages.dev/plan/<monday date>

On `main` there are no plan files, so the route builds nothing on the
live site; the page is `noindex` and `robots.txt` disallows `/plan/`.

## Publishing a plan (the planner does this)

```sh
git fetch origin
git checkout -B plans origin/plans 2>/dev/null || git checkout -B plans origin/main
git merge --no-edit origin/main          # pick up page and doc changes
# write plans/<date>.json
npm run build                            # must pass; the page must build
git add plans && git commit -m "Plan: week of <date>" && git push origin plans
```

Never open a pull request from `plans`, never merge it into `main`.

## The file

Copy the shape of the newest file in `plans/`. Fields:

- `week` (`2026-12-14`, the Monday), `weekLabel` ("Week of 14 December"),
  `issue` (the weekly-plan issue number), `generated` (when and by what).
- `summary`: two or three plain sentences on the week.
- `facts`: three or four `{label, value}` tiles (topics researched,
  articles live, the biggest Bing number, Search Console state).
- `pick`: `{id, why}`, today's recommendation.
- `topics[]`: `id` (T1...), `type` (`guide` | `product` | `comparison`),
  `title`, `keyword` (the searches, ` · ` between), `why` (one sentence:
  the opening), `demand` (`high` | `medium` | `low`), `demandEvidence[]`
  (`{label, url?}`), `competition` (`easy` | `possible` | `hard`),
  `ranking[]` (`{label, url?}`, what ranks now), `fit` (`high` |
  `medium` | `low`), `angle` (what only we can add), optional `links[]`,
  `images` (what's missing), `note`, `reserve: true` (listed, not
  recommended this week). The page scores each out of 9 from demand,
  competition and fit, so set those three honestly.
- `dropped[]`: `{label}`, candidates left out and why.
- `community`: `{summary, items[]}`, each item `{url, why, reply}`.
- `linkItem`: `{name, note?, fields[]}`, each field `{label, value,
  copy?}`; `copy: true` gives it a Copy button.
- `mac[]`, `seeds[]`, `tool`: optional strings.

Plain English, no em dashes: Hassan reads every word of it.
