# How to review

Applies to every review, in any tool, including a standalone "review this PR".

## What to apply

Three layers, all of them:

1. The tool's built-in reviewer, or the `code-review` skill where there is none.
2. Whatever review rules the project has: anything `AGENTS.md` / `CLAUDE.md`
   points to, its own review skill or guide, `.github/CODE_REVIEW.md`, and files
   under `.cursor/` (a guide in `.cursor/review/` applies when its `paths` match
   a changed file). None is fine; say so in one line.
3. This file.

## Fresh context

- Review in its own session, given the spec, the diff, and the project rules,
  not the builder's reasoning. Very small changes may be reviewed in place.
- Suggest a model and effort from the ticket and the actual diff, never below
  what the build used; the user confirms.

| Change | Model, effort |
| --- | --- |
| Small and reversible | standard, high |
| Normal | strongest, high |
| Risky (unfamiliar, cross-cutting, auth, money, migrations, concurrency) | strongest, extra high |

## What to look for

Be adversarial. Look for missed acceptance criteria, failure cases, and tests
that would still pass on wrong code.

## Presenting findings

- One at a time, most serious first; for each, the user picks agree, discuss, or
  dismiss. Nits are grouped at the end.
- A built-in reviewer's output is presented this way after it finishes.

## No edits, no posting

- The review changes nothing. Agreed fixes go back to the build session, then
  recheck them. With no build session (a standalone review), ask what to do.
- Post nothing (comments, reviews, approvals) without approval.
