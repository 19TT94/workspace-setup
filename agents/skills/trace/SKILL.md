---
name: trace
description: >-
  Explains, in plain language, the path through the code that a bug, fix, or
  existing feature takes, with a file and line or function for every step, so
  the user understands the system before writing tests or building. The default
  first step for existing code. Use when the user says "trace" or "walk me
  through", reports something broken, throwing, failing, or slow, or starts
  work on an existing bug, fix, or feature. Read-only: finds the entry point,
  follows the flow, flags where it breaks or where the change lands, and hands
  off to tests.
---

# Trace

The existing-code counterpart to `grill`: grill shapes something new; trace
explains something that already exists, so the user can onboard to that part
of the system fast. Nothing is changed during a trace: no fixes, no tests, no
files.

## Trace

1. **State the symptom or change in one line.** For a bug, what should happen
   and what happens instead. For a feature or an existing fix, what it does (or
   did) for the user. If this is unclear, ask one question; otherwise move on.
2. **Find the entry point.** Start where the user starts: the page, button,
   route, command, or job that sets this off. Search the code for it; never
   guess a path. For an existing fix, read the diff or PR first and trace
   both the before and after paths.
3. **Follow the flow**, step by step, through everything the symptom
   touches: handlers, hooks, state, API calls, backend routes, data stores.
   Read each file at the point you cite. Stop at the boundary the problem
   lives in; don't tour the whole system.
4. **Flag the break or change point.** For a bug, the step where reality
   departs from expectation. For a fix or feature, the step the change lands
   on. If you can't tell from reading, flag the likely steps and say what would
   confirm it (a log, a network call, a failing run).
5. **Never present an inference as fact.** Mark any step you assumed from
   names, types, or docs as *inferred*, and never invent a line number.

## Write it up

Use the simplest words that are still correct, in this order:

> **Opening the Settings modal should load the banner text, but the banner
> stays empty.**
>
> **Files:** `app/page.tsx`, `components/Modal.tsx`, `api/banner.ts`
>
> **Reproduce** (untested): 1. Open the app. 2. Click **Edit profile**.
>
> 1. Click **Edit profile** → `app/page.tsx:42` sets `isOpen`.
> 2. `<Modal>` renders → `components/Modal.tsx:18`.
> 3. ⚠️ **Breaks here:** the `useEffect` at `Modal.tsx:31` has `[]`, so
>    `fetchBanner()` runs at page load, not on each open.
> 4. `fetchBanner()` → `api/banner.ts:9` → `GET /api/banner`.
> 5. The response fills the banner → `Modal.tsx:36`. *(inferred)*
>
> **Unconfirmed:** whether the API returns text. Check the network call.

- **Files** is a plain list, before anything else about the path.
- **Reproduce** is for bugs only. Say whether you tried the steps.
- The path is one line per step.
- **Unconfirmed** is anything inferred or unknown, and how to confirm it.
- Add definitions of terms or what each file does only when asked.

### For changes

A feature or planned change also gets:

- **Also uses this code**: other callers and users of what would change, found
  by searching, never guessed.
- **Open decisions**, asked one at a time. When they pile up, suggest `grill`.

## Hand off

Offer the next step, and let the user choose:

- **Tests** (the default): follow the global tests-first rules. The trace's
  file and line references are the starting point for the build brief's files
  to change, and its "Also uses this code" list names callers to keep working
  (the don't-touch or regression list). Confirm both, and correct them if the
  build's scope differs. For a
  bug, carry the reproduction steps over; the break point becomes the first
  test. Cover the new behavior, plus real and untested risk to existing
  behavior.
- **`diagnose`** when the cause is still unclear after tracing: it builds a
  failing check and ranks hypotheses. Carry over the symptom, the reproduction
  steps, the break point or likely steps, and what is unconfirmed.
- A smaller or deeper trace: another branch of the flow, or one step
  explained further.

## Do not

- Change code, add logging, or run anything that mutates state
- Cite a file or line you haven't read in this session
- Explain the whole system when the symptom touches only part of it
- Move to tests before the user says the trace makes sense
