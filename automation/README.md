# Automation

The scheduled tasks in Claude Code on the web are one line each:
"Follow automation/<file>.md in this repository." What they do lives
here, so a change is a pull request like any other. `BLOG-SYSTEM.md`
explains the system; these files are the steps.

| File | Task | When (Pakistan time) |
|---|---|---|
| `sunday-planner.md` | Sunday planner | Sundays 8:00 |
| `daily-writer.md` | Daily writer | every day 6:00 |
| `monthly-review.md` | Monthly review | 1st of the month, 9:00 |
| `link-pass.md` | Monthly link pass | 2nd of the month, 9:00 |

`plan-format.md`: the weekly plan page (`plans` branch, previewed at
`plans.merchform.pages.dev/plan/<date>`) and its JSON.

Every task: read `CLAUDE.md` and `BLOG-SYSTEM.md` first. Never merge,
never push to `main`, never close an issue Hassan opened, never post
anywhere but this repository's issues and pull requests. If something
needed is missing (a key, GitHub access, a page that won't load), say so
in the task's issue or PR rather than working around it.

GitHub from a task: `gh` against `jamalhas378/merchform-site`. Labels:
`weekly-plan`, `article`, `needs-images`, `review`, `links`.
