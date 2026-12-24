---
name: handoff
description: >-
  Compresses the current session into a short handoff note so another agent or
  a fresh session can continue the work, and stashes it with pstash. Use when
  the user says "hand off" or "handoff", wants to move work to another agent or
  a new session, or is about to end a session mid-task. Optional argument: what
  the next session should focus on.
---

# Handoff

Adapted from Matt Pocock's `handoff` skill
(https://github.com/mattpocock/skills, MIT).

Write a note a fresh agent can act on without this conversation. If the user
named a focus for the next session, shape the note around it.

## Contents

Use the same sections every time, writing "None" in an empty one. Keep it short;
reference artifacts by path or URL instead of repeating them (specs, tickets,
PRs, commits, diffs, OPINIONS.md). Link the spec; don't restate it.

```markdown
# Handoff: <task in a few words>

**Repo / branch:** <path>, <branch> (PR #<n> if any)
**Spec:** <path or URL>
**Goal:** <one or two sentences>

## Reproduce
- <bugs: the steps, and whether they were tried>

## Done
- <what is finished and verified>

## In progress / next
- <the exact next step first>

## Build brief
- <for build work: whether narrate is on; files to change; approved test names and boundary; existing interfaces to reuse; don't-touch list; stop conditions. Otherwise "None">

## Decisions
- <decision> — <why> (only ones not already recorded elsewhere)

## Open questions
- <anything waiting on the user>

## Watch out for
- <gotchas, failing checks, things that looked right but weren't>

## Suggested skills
- <e.g. diagnose, grill, pr-prepare>
```

## Save it

Do this unless the user asks for something else.

1. Redact secrets and personal data.
2. Stash it so the next session can pick it up with `pstash pop`:
   `printf '%s' "<note>" | pstash -` (run from the repo, so it's tagged).
   If `pstash` isn't installed, copy it to the clipboard instead (`pbcopy`,
   `clip` on Windows, `xclip -selection clipboard` or `wl-copy` on Linux).
   Never write it into the repo.
3. Tell the user where it went and how to resume (`pstash pop` or paste, into
   the next agent).

## After the handoff

The session that receives the note owns the work from then on. It asks the user
directly when it needs a decision, and the session that wrote the note sends no
follow-up messages: messages between sessions may be held, not delivered. Put
anything the next session will need in the note.
