# Daily writer

Goal: at most one article a day that passes the quality gate, as a
pull request Hassan can merge from his phone.

## 1. Read instructions first

- Comments on open article PRs since the last run (`gh pr list
  --label article`, then each PR's comments and review comments).
  Revise those first, on their own branches, and reply on the PR with
  what changed.
- The current `weekly-plan` issue: ticked topics, order, and comments.
  The detail for each topic is in `plans/<date>.json` on the `plans`
  branch (`git show origin/plans:plans/<date>.json`).
  A comment `write T2, T1, T5` (sent from the plan page) sets the
  picks and their order, replacing earlier picks; ticks in the issue
  also count, after any `write` list. `use T4` means write T4 today. `find more` means research 3 more
  topics as the planner would, add them to the issue, and write the
  best ticked one if any. `skip today` means stop after revisions.
- If three or more article PRs are open and unmerged, write nothing
  new today: revisions only, and say so in one comment on the issue.

## 2. Choose today's topic

The first picked topic (the latest `write` list, then ticks) not already written (no `blog/<slug>` branch,
no live article). Nothing ticked: comment on the issue that the day is
skipped and why, and stop. Never write a topic Hassan didn't pick.

## 3. Write it

- Skills: `content-brief` (the brief goes in the PR description),
  then write; `on-page-seo`, `internal-linking`, `schema-markup` only
  if needed, `ai-visibility` for answer-first structure.
- Branch `blog/<slug>`, one file `src/content/blog/<slug>.md` with the
  frontmatter in `CLAUDE.md`, `date` today, no `draft` line.
- Facts about MerchForm only from the sources in BLOG-SYSTEM.md
  "Writing rules". Outside facts only with a source.
- Images: reuse `public/assets/` where it truly fits. If the article
  needs a picture that doesn't exist, describe it in the PR and add the
  label `needs-images`; don't fake one.
- Edit one or two existing articles or pages to link to the new one.
- `npm run build` must pass.

## 4. Check the quality gate

Go through BLOG-SYSTEM.md "The quality gate" item by item, honestly.
If it fails and you can't fix it, don't open a PR: comment on the issue
what stopped you and skip the day.

## 5. Open the pull request

Label `article`. Title: the article title. Description:

```
Preview: https://blog-<slug>.merchform.pages.dev/blog/<slug>
Topic: T? from #<issue>

## Check these claims
- <anything Hassan should verify>

## Sources
- <every outside source>

## Brief
<the content brief>

## Quality gate
- [x] each item, one line on how it's met

Merge to publish. Or comment: what to change, `use T4`, `skip today`.
```

Then comment on the weekly issue: "T? is ready: #<PR>". Never merge.
