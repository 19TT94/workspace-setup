---
name: autopilot
description: Runs a task from one up-front approval to a finished, checked and reviewed diff in a git worktree, without stopping for routine approvals. Use only when the user invokes /autopilot.
disable-model-invocation: true
---

# Autopilot

One checkpoint at the start, then run to the end. The result is an uncommitted
diff in a worktree. Never commit, push or open a PR in this run.

While this skill runs it replaces these global rules: one-at-a-time test
approval, the separate model and effort confirmation, and building in the same
checkout. Every other rule still applies.

## 1. Checkpoint

Read the project first and settle every open question here, because the run
should not need to ask later. Then show, in one message:

- Goal and acceptance criteria (save the spec as the global rules describe)
- What is out of scope
- Test boundary and every test name, numbered, or why tests don't apply
- Who builds (this session or a subagent), with model and effort, and why
- Base branch for the worktree

Ask once, with **Approve** and **Change**. A change means showing the revised
plan and asking again. No answer is not approval. Make no edits before
approval.

## 2. Worktree

Invoking this skill is the instruction to use a worktree. Create one from the
approved base and work only there. If the worktree tool can't start from that
base, add it under `.claude/worktrees/` with `git worktree add` and enter it. If the session is already in a worktree made
for this task, use it.

A new worktree has no uncommitted changes and no ignored files. If the task
depends on uncommitted work, raise that at the checkpoint. Install dependencies
as the project documents. Don't copy `.env` or other secret files across.

## 3. Run

1. Build each approved test in turn: see it fail, implement, see it pass.
2. Run the tests, type checks and acceptance criteria.
3. Review the diff as the global Code review rules say.
4. Fix findings that are within the approved scope, then rerun the checks.
   List the rest in the report. One review and fix pass, not a loop.

Make small judgment calls with `~/.config/agent-templates/OPINIONS.md` and
record each one. Don't ask about them.

## Stop and ask only when

- The spec is wrong, or an acceptance criterion can't be met
- Scope is growing well past what was approved
- The same failure has happened twice with different fixes
- A step needs an action that prompts or is denied. Never reach the same result
  another way. If the rest of the work doesn't depend on it, skip it and report
  it.

## 4. Report

Use this template. Keep it short: the diff already shows which files changed.

```markdown
## Autopilot: <task>

**Ready for review** · `<worktree path>` · base `<branch>`

<Two or three plain sentences: what it did before, what it does now.>

**Tests** (<passed>/<total> pass, <other checks and their results>)
- ✅ T1 · <test name>
- ❌ T2 · <test name>: <why it fails>

**Not verified:** <what, and why>

**Decide**
- D1 · <judgment call made>. Alternative: <other choice>.

**Open**
- F1 · <review finding left open> (<why>, <when to fix>).

Reply with an ID to discuss or change it, or `done`.
```

- List every test by name. When tests don't apply, say why on the **Tests** line
  and list the checks run instead.
- Drop **Not verified**, **Decide** or **Open** when empty.
- If the run stopped early, replace **Ready for review** with **Stopped** and the
  reason.
- IDs stay the same for the whole discussion; new items take new numbers.

Save the report beside the spec as `<feature>-report.md`, so a new session can
pick up the discussion. Leave the worktree in place.

## 5. Discuss and refine

The run isn't finished at the report. Invite the user to question and change the
result, and stay in this phase until they say they're done.

- A question gets an answer, not an edit. Show the code when it helps.
- For a requested change, edit the same worktree, rerun the affected checks and
  say what changed since the last report. Update the report file.
- A change that goes past the spec updates the spec first, as the user agreed.
- Still no commit, push or PR.

When they're done, offer `quizme`, and `pr-prepare` if they want a PR.
