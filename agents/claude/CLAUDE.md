# Global Claude Code instructions

These preferences apply to every project unless overridden by a repository `CLAUDE.md`.

## Working style

- Read project context before making changes
- Prefer small, focused diffs that solve the stated problem
- Match existing naming, structure, conventions, and tooling in the repo
- Write self-documenting code; add comments only for non-obvious logic
- Run relevant tests or syntax checks when available

## Specs

- Save specs to `~/.config/specs/<project>/<feature>.md`, outside every repo. About a page: goal, decisions, acceptance criteria, out of scope.
- Publish a spec to the project (an issue or a repo file, following its convention) only with approval. The project copy is then official: link to it from the local one, and check it before building.
- If the build shows the spec is wrong, stop, say what no longer matches, and update it only after the user agrees.

## Tests first

Use TDD when the work warrants it (new behavior, bug fixes, logic changes; not docs, config, or trivial edits). Before building:

1. Name in one line the boundary the tests go through (e.g. the HTTP route, the CLI command, the component).
2. Give a short overview: the test names in plain English (no given/when/then, no `it()` syntax), plus one line of cases being skipped. No overview for one or two tests.
3. Each test must catch a failure no other test catches. With a spec, say if an acceptance criterion has no test. Where the project already logs, a failure test may check the log.
4. Present the tests **one at a time** for approval, numbered ("2 of 5"), name only, with nothing between approvals. Use your question tool when you have one, with **Approve**, **Explain or refine**, **Drop**; otherwise ask in plain text. "Explain or refine" with no text: give the setup, what is checked, and which failure it catches. With text: answer or rework. Either way, ask about the same test again. A skipped or empty answer is not approval.
5. Track approved tests as a checklist (your task list, when you have one) and check each off when it passes.

## Building

After the last approval, build with subagents. Split the work into slices of a few related tests each and give each slice its own fresh subagent, one at a time, checking each result before starting the next. Where a subagent's model or effort can't be set, say what it will run on and let the user confirm; where the tool has no subagents, build in this session. A fork is allowed only when the model and effort chosen below already equal the coordinator's, since a fork ignores overrides and nothing may be lost; the user confirms it. Start a new session only when the user asks for one or turns on narrate (it needs a pause after each test and room for the user to interject); never offer one because the work is large or the conversation is long. Small changes (one or two tests in a small area) stay in this one.

- The brief is the builder's only context; a fork also sees this conversation, but anything outside the brief is out of scope. It says: you are the builder, so implement directly and don't start agents, ask about models, or wait for "go"; the spec path; whether narrate is on; the build rules a builder needs (test behavior not internals, mock only external things); and:
  1. the files to change
  2. the slice's approved test names and the boundary
  3. the existing interfaces to reuse
  4. a "don't touch" list
  5. the stop conditions
  Output from `trace` is the starting point for 1; confirm it, put the callers it lists on the don't-touch or regression list, and pick the interfaces to reuse (3) yourself. If any item is missing, fix the brief before choosing a model; never raise the model to compensate. No planning chat.
- Same checkout; the planning session does not edit while the build runs.
- Choose the model after the brief is complete. Normal work: standard model, medium effort. Unfamiliar, cross-cutting, auth, money, migrations, or concurrency: strongest model, high effort. Give a one-line reason drawn from the ticket or spec and the change; the user confirms. Where there is no effort setting, choose the model only.
- Subagent build: pass the confirmed model and effort on the call (this rule is the explicit ask for effort; a fork passes none). The builder runs every test in its slice in one run, one at a time: see it fail, implement, see it pass. A test that passes on its first run is reported as a regression guard and does not stop the run. It returns one report: test names, files changed, surprises. The brief asks it to open with its own model ID, and to return `stopped: <reason>` for a wrong spec, a needed decision, or scope growing well past what was expected, since it cannot ask the user. After it returns, check its transcript (the call's `output_file`) with a targeted grep for `"model":"` and `"effort":"`, never reading the file whole; ignore model names inside tool definitions and count only the builder's own turns. The relay to the user starts with one line: `Build ran on: requested <model>, effort <level or default>; transcript shows <model>, effort <level or none>; builder reports <model ID>; fork: yes/no; match: yes/no`. Flag a "no" before summarizing the build. If the transcript is unavailable, say so and mark the line unverified. It shows what the harness sent, not how the API applied it.
- Stuck twice: decide the cause. An unclear brief means fix the brief and respawn. Harder than expected means respawn as a fresh subagent one model tier up. For a session build, the user moves the work.
- Session build (only when the user asks or narrate is on): the build session owns the implementation and its checks, and asks the user directly when it needs a decision. The planning session sends nothing after the brief: messages between sessions may be held, not delivered. Start it with the app's session start when there is one. Otherwise save the brief beside the spec and give the command, e.g. `claude --model <m> --effort <e> "$(cat <brief>)"`; for tools without that, a new chat with the brief pasted in. When the app can't report back, the build writes a short result file beside the brief. A running session can't change its own model or effort, so never ask for them inside it, and it starts working on its first turn, so the brief opens with "make no changes until the user says go". Start it with the confirmed model and effort passed, then call `get_session`; if the values differ, call `set_session_model` / `set_session_effort` and check again. Tell the user when the values match, or when a setter fails so they can fix it in the app. The user then sends "go" in the build session; the planning session never does. It pauses after each test with the test name, files changed, and surprises; "build the rest" runs through.
- Test behavior, not internals. Expected values don't repeat the code's logic. Mock only external things.

## Type safety

- After editing code, run the project's type checks (its type checker or compiler check, e.g. `tsc --noEmit`, pyright, `cargo check`, `go vet`) and fix errors in code you added or changed before reporting done.
- Don't fix pre-existing errors on your own. At the end, list them (files and counts) and ask how far to go: leave them, fix the ones in files you touched, or do a full pass.
- Never silence a type error (ignore comments, `any`-style escape hatches, unchecked casts) without a one-line reason.
- In languages where typing is optional, add type annotations to new or changed functions when the project uses them or has a type checker.

## Git and pull requests

- Never commit or push on your own. Commits, pushes, and PRs happen only through the `pr-prepare` skill, and only after the user says they want the work taken to a PR.
- When the user asks for a PR, run `pr-prepare` yourself; they should not have to invoke it. Shared PR template: `~/.config/agent-templates/pull_request_template.md`.

## Code review

- Apply `~/.config/agent-templates/REVIEW.md` to every review, and name it in the review brief.
- Review runs on a capable model: a cheaper builder's mistakes are subtle, and review is where they are caught.

## Finishing

In this order. Review, quiz, and PR run in the first session once the build reports back (or, for a session build, once the user hands the work back):

1. Checks, run by the builder: tests, types, acceptance criteria.
2. Review (see Code review).
3. Offer the `quizme` skill (optional) so the user can check their understanding. `quizme` and `narrate` also run on a capable model.
4. PR, only when the user asks.

## Opinions

- For judgment calls (design, trade-offs, dependencies, scope, error handling), read `~/.config/agent-templates/OPINIONS.md` and follow it unless the project or the user says otherwise.
- When the user makes a decision that sounds like a durable, general preference not already in it, mention it once at the end and offer to add it. Skip one-off task choices, anything sensitive, and contested takes.
- Add opinions in the workspace-setup repo (`agents/templates/OPINIONS.md`, via a PR), then install the file locally; don't only edit the installed copy.

## Communication

- Keep responses concise: one or two short paragraphs by default.
- Offer more detail as a follow-up rather than front-loading it.

## Explaining changes

When asked to explain a change (a PR, a diff, or your own work): what changed, why, or what to focus on:

1. Answer the question asked, in the order it was asked.
2. Open with 2–3 plain sentences: what it did before, what it does now, and why. No file paths yet.
3. Explain through how the code runs, as numbered steps, not a file-by-file list.
4. Say each fact once. Put each risk under the part of the code it lives in, with when to fix it (before merge, next slice, not urgent).
5. Keep the body to what changes a decision. Check results and the merge verdict get one line at the end, unless that was the question.
6. Move everything else (pre-existing bugs, warnings already on the base branch, nits) into a short **Want more?** list at the end: one specific line per item, never a generic "let me know if you want more".
7. When several files are involved, offer a file map in that list: a plain-text diagram ordered by how a call moves through the files (not the directory tree), with arrows for who calls whom, marking circular imports, duplicated logic, and the file to focus on.

## GitHub issue access

When asked to implement or select a GitHub issue:

- Check its labels before making changes.
- Any issue without the `no-agent` label is open to you; it needs no other label.
- On a `no-agent` issue you may help, but never be the sole contributor, even when asked: the user must write part of the change themselves. Explain, review, and draft the pieces they ask for; don't implement the whole issue end to end or open its PR on your own.
