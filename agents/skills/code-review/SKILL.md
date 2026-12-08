---
name: code-review
description: >-
  Reviews the current changes (branch diff, uncommitted work, or a named PR,
  branch, or path) against the project's own review rules when it has them. Use
  when the user asks for a code review, PR review, pre-push review, or findings
  before opening a PR.
---

# Code review

One review entry point for every project, for agents with no built-in reviewer
or alongside one. How to review (layers, fresh context, how findings are
presented, no edits, no posting) is in
`~/.config/agent-templates/REVIEW.md`: read it first and follow it.

## 1. Scope

- Default: the current branch against its base (the PR base, else the repo's
  default branch) — `git diff <base>...HEAD` — plus uncommitted changes.
- If the user names a PR, branch, commit, or path, review that instead.
- List the changed files; they decide which rules apply.

## 2. Load the project's review rules

Look in every place; none of them is the only source. Check the repo root, and
any submodule or package directory the diff touches.

- Whatever `AGENTS.md` / `CLAUDE.md` points to
- The project's own review skill or guide
- `.github/CODE_REVIEW.md`
- `.cursor/review/*.md`: each guide has a `paths:` list of globs in its
  frontmatter, relative to the directory that holds `.cursor/`. Load a guide
  when any changed file matches; a guide without `paths` applies to every
  change.
- `.cursor/BUGBOT.md`, `.cursor/bugbot/*.md`, and `.cursor/rules/`

Read the files a loaded rule points to. Name what you applied in the summary, so
a missing guide is visible. No project rules is fine: say so in one line.

## 3. Work alongside built-in reviewers

If the agent also has a built-in reviewer (for example `/review`), this review
complements it: lead with what the project's rules require, then general bugs.
Do not report the same finding twice.

## 4. Review

- Read the surrounding code before flagging anything. Report only issues you
  can tie to a line and a concrete failure or project rule.
- Order by seriousness: correctness bugs and missed acceptance criteria, then
  project rules, then simplification.
- Run the cheap checks the rules list (lint, targeted tests, syntax checks)
  and report the results. Never run deploys, migrations, or installs.

## Output

First a summary, then the findings one at a time as `REVIEW.md` describes.

```markdown
## Summary
[1–2 sentences] · Rules: `api.md`, `client.md` · 3 findings
Checks: `yarn lint` passed

**1 of 3 (blocker):** `path:line` — issue — suggested fix
Agree, discuss, or dismiss?
```

Group nits at the end, skipping anything tooling already enforces. No findings
is a valid result — say so in one line.

## Review guide format

Projects can add one guide per area under `.cursor/review/`:

```markdown
---
description: API review rules
paths:
  - api/**
---

# API review

Priority areas, project-specific checks, and the commands to run.
```

Guides are plain files, so they never show up as extra slash commands.
