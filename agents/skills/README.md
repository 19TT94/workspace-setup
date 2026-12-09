# Global skills

Skills installed to every AI agent on this machine (`~/.cursor/skills/`,
`~/.codex/skills/`, `~/.claude/skills/`). One copy of each serves them all, so
changes here apply everywhere.

| Skill | Purpose |
| --- | --- |
| `pr-prepare` | Draft a PR title/body from the repo or shared template, ask before creating, comment the PR; CLI/IDE copy handoff |
| `grill` | Interview you about a plan until there's a shared understanding, then save it as a short spec |
| `trace` | First step for existing code: explain the path of a bug, fix, or feature, one line per step, before tests |
| `quizme` | Quiz you on how a finished implementation was built, one concept at a time, until you understand it before review |
| `narrate` | Opt-in (`/narrate`) build mode: leaves temporary `@@NARRATE` comments and a reading-path map as you build |
| `diagnose` | When `trace` can't pin the cause, or by name: reproduce with a failing check, rank hypotheses, fix with a regression test |
| `handoff` | Compress a session into a short note and stash it (`pstash`) for another agent to continue |
| `tickets` | Write tickets (including bugs and spikes) from a spec or a description; optional |
| `code-review` | Review changes with the project's review rules and the shared `REVIEW.md` (not installed for Claude, which has a built-in `/code-review`) |
| `workspace-setup` | Fix a complaint about agent behavior, share a local config change as a PR, or sync this machine with merged repo changes |

Customize here, not in a single agent's folder. Agent-only skills belong in that
agent's `skills/` directory instead; a name must never exist in both places, or
one copy overwrites the other.

The default PR body and the review rules (`REVIEW.md`) live at `~/.config/agent-templates/`.