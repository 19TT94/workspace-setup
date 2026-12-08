---
name: narrate
description: >-
  Opt-in build mode where the agent justifies and explains its work as it
  implements. Adds temporary, uncommittable "@@NARRATE" comments in front of
  impactful changes (what it does, context from other files, why) and keeps a
  reading-path map with test descriptions, so the developer is fully up to
  speed before quizme or a PR. Use only when the user invokes /narrate or
  explicitly asks to build with narration, explanations, or a review map. Do
  not trigger on ordinary build requests.
---

# Narrate

The developer wants to understand the implementation as well as the agent
does before `quizme` or a PR. While implementing, leave temporary flagged
comments on impactful changes and maintain a map to follow them. Both are
scaffolding: they must never be committed.

This skill adds to the normal build process and replaces none of it.
Test-first and the build rules stay standing rules: test approval, one test at
a time (fail, implement, pass), test checklist. Run all of that unchanged, and
narrate alongside it. When the build happens in a new session, the build brief
says narrate is on.

Narrate is opt-in only. Never suggest it for a small change.

## Setup (once, at the start)

1. Pick a slug: the ticket key if there is one (`ecv-1234`), otherwise the
   branch name with `/` replaced by `-`.
2. Create `<slug>-map.md` and `<slug>-manifest.txt` in
   `~/.config/specs/<project>/`. They live outside the repo, so they can't be
   committed by accident (and this works in worktrees).
3. Tell the developer narrate is on and where the map lives.

## Marker format

Place a marker directly above each impactful change, using the file's own
comment syntax. Never insert blank lines with it, so deleting the block
restores the original file exactly.

```
// @@NARRATE[N<n>]
// WHAT: <what this change does, 1-2 lines>
// CONTEXT: <what to know from other files: callers, contracts, data shape, with path:line>
// WHY: <why the change is made this way, including the alternative not taken if there was one>
// @@/NARRATE[N<n>]
```

Rules that keep markers useful:

- IDs (`N1`, `N2`, ...) are stable and never renumbered. Reading order lives
  in the map, so reordering never touches code.
- Mark only impactful changes: behavior changes, public interfaces, schema
  or migration changes, auth or permissions, control flow, error handling,
  and any non-obvious decision. Skip renames, formatting, imports, and
  mechanical edits. A map with 40 entries gets skimmed, so aim for the few
  places where understanding matters.
- Keep each field to one or two lines. CONTEXT pointers must be real: read
  the file, don't recall it.
- Put no markers in test files. Test descriptions belong in the map, which
  keeps tests clean for the commit.
- Record every file that holds a marker in the manifest, one path per line.

## Narrate as you build

The reasoning is freshest when a test passes, so narrate then, not at the end.

1. A test passes. Add markers for its impactful changes and append the
   matching map entries.
2. Include the new entries in that test's report (a short block, not the whole
   map), so the developer can follow along or interject.
3. If later work edits code under an existing marker, update that marker
   and its map entry in the same step. A stale marker is worse than none.
4. Log decisions as you make them (a rejected approach, a constraint found
   in another file). They become the WHY lines.

## The map (`<slug>-map.md`)

Final form is a reading path: entry point first, then follow the call path.
One row per step:

| Step | Marker | Where | What to understand | Tests |
| --- | --- | --- | --- | --- |

- **Where**: `path:line` at the time of writing.
- **Tests**: test name, test `path:line`, and one line on what it
  proves. If a change has no test (config, docs, or another exempt case),
  write `none (exempt: <reason>)`.
- Add a short header: the ticket, one-sentence summary, and the test
  checklist status.

## Reconcile (end of build, before handing over)

1. Order the map into a reading path. Don't renumber markers.
2. Check consistency: every marker ID in the code is in the map and the
   manifest, and vice versa
   (`git grep --untracked -nE '@@/?NARRATE\[N[0-9]+\]'`).
3. Check that line references are still correct.
4. Present the full map in chat and tell the developer to read it before
   cleanup.

## Cleanup (before the review)

Markers come out before the review session starts, once the developer says
clean.

1. Remove every `@@NARRATE[...]` through `@@/NARRATE[...]` block (inclusive)
   from each file in the manifest.
2. Verify: the `git grep` above returns nothing, and `git diff` shows no
   leftover blank-line or whitespace changes caused by markers.
3. Keep the map for reference unless the developer asks to delete it. A later
   `quizme` can draw its questions from the WHAT and WHY entries.
4. Report what was removed and the verification result.

## Guardrails

- Never commit, push, or open a PR. Commits and PRs go through
  `pr-prepare`, which asks before every write.
- If the developer asks to commit or prepare a PR while markers exist, stop
  and ask them to run cleanup first (`pr-prepare` checks this too).
- Markers describe the change and its reasons. Write nothing in them that
  you wouldn't say to the developer directly.
