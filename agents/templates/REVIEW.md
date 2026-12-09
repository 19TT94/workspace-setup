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
  what the build used; the user confirms. Start the review session with it
  and a hold-until-"go" brief, as the build rules describe; it can't be changed
  from inside.

| Change | Model, effort |
| --- | --- |
| Small and reversible | standard, high |
| Normal | strongest, high |
| Risky (unfamiliar, cross-cutting, auth, money, migrations, concurrency) | strongest, extra high |

## What to look for

Be adversarial. Look for missed acceptance criteria, failure cases, and tests
that would still pass on wrong code.

## Presenting findings

One summary, not a walkthrough. The user takes it back to the coordinating
session to decide what happens next.

- One line per finding, most serious first: severity, file, and the fix. Nits
  are marked as nits and go last.
- End with a recommendation: continue in the build session or start a new one,
  and why (how many findings are real work, how small, how many files).
- A built-in reviewer's output is condensed to this form after it finishes.

## No edits, no posting

- The review changes nothing. The coordinator decides, from the summary, where
  the fixes happen, and they are rechecked afterward. With no coordinator (a
  standalone review), ask what to do.
- Post nothing (comments, reviews, approvals) without approval.
