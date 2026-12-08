---
name: tickets
description: >-
  Writes tickets (Story/Task/Bug/Spike/Epic) from a spec or a plain
  description. Use when the user asks to write, draft, split, or file tickets,
  issues, stories, a bug report, or a spike. Optional: never a required step
  before building. CLI uses sentinel copy boxes; IDE and GUI use a text fence.
  Project key and templates are in reference.md.
---

# Tickets

This skill only writes tickets. It does not triage, size, recommend what to do
next, or implement code. No other step requires it.

Configure defaults in [reference.md](reference.md) (project key, site URL,
issue-type preferences). Projects may add a local area map; this global skill
stays product-agnostic.

## Input

1. Use the spec when there is one (`~/.config/specs/<project>/<feature>.md`, or
   the project copy it links to). Otherwise use the user's description.
2. Ask **at most one** question. If the request is still too fuzzy, say so and
   suggest `grill`; if the user still wants a draft, write it and list what is
   unknown in it.

## Slicing

- Slice by behavior (something a person or caller can observe), not by layer or
  file.
- With a spec, each ticket lists the acceptance criteria it covers, and any
  criterion no ticket covers is flagged.
- A small feature is **one** ticket that is also the spec: it holds the goal,
  decisions, acceptance criteria, and out of scope.
- A larger feature gets a parent ticket, with each child linked to it.
- Unknown scope is one Spike, not a pile of Tasks.

## Output

| Case | What the user sees |
|------|--------------------|
| One ticket | Its full draft, no table |
| Two or more | The table below. Full drafts when asked (`full drafts`, `copy-paste`, `expand`, `all tickets`, or a number) |

```markdown
Parent: As a manager, I want to export orders to CSV…

| # | Type | Summary | Covers | Deps |
|---|------|---------|--------|------|
| 1 | Task | Add API endpoint for order export by date range | AC 1, 2 | — |
| 2 | Story | As a manager, I want to download orders as CSV… | AC 3 | #1 |

Not covered: AC 4 (row limit)
```

Omit **Covers** and **Not covered** when there is no spec.

### Summaries by issue type

| Type | Summary field |
|------|----------------|
| Story | `As a … I want … so that …` |
| Task / Bug | Short imperative outcome or symptom |
| Spike | Question as summary, or first line of description (team preference) |

A Bug whose steps to reproduce are unknown or untried says so in the ticket.

## Save and create

- Save the drafts beside the spec: `~/.config/specs/<project>/<feature>-tickets.md`.
- Create them in GitHub or Jira only after the user approves, and only if an MCP
  tool or CLI for that tracker is available.

## Full drafts

Each tracker section gets its own copy box. Leave the section heading outside the box.

| Surface | Handoff |
|---------|---------|
| **CLI** (Claude CLI, Cursor CLI) | One sentinel box per section. Copy to the clipboard only when the user names a section |
| **IDE** | One `text` fence per section. The editor copy control is the handoff |
| **GUI** | One `text` fence per section. The user selects and copies |

Section order comes from [reference.md](reference.md). Skip **Out of Scope**, except in a ticket that is also the spec. Use `-` bullets, not checkboxes. Leave a blank line between paragraphs inside a box.

- Task: Description (the unheaded intro), then Scope of Work, Acceptance Criteria, Technical Notes, Testing Notes
- Story, Bug, Spike: each headed section, in template order

Per ticket: chat heading `### PROJ-??? — [summary line] (Type)`, then Summary, then one box per section.

### CLI

Print one sentinel box per section, with no fence. The section name is on the sentinel, not inside the box. Copy a section only when the user names it (`copy summary`, `copy acceptance criteria`).

~~~~
### PROJ-??? — Add API endpoint for order export by date range (Task)

========== COPY BOX: JIRA SUMMARY ==========
Add API endpoint for order export by date range
========== END COPY BOX ==========

========== COPY BOX: DESCRIPTION ==========
Add an API endpoint so managers can export orders filtered by date range.

The endpoint should:

- Accept account id and date range (start/end) in the request
- Return rows using the account timezone for date boundaries
========== END COPY BOX ==========
~~~~

```bash
cat <<'EOF' | pbcopy
…the named section only…
EOF
```

On Linux use `xclip -selection clipboard` or `wl-copy`. On Windows use `clip` when available. Confirm briefly which section was copied.

### IDE and GUI

One `text` fence per section. Do not use a `markdown` fence. The label above the fence is the section name. Do not put that name, or a `##` line, inside the fence.

## Do not

- Triage, size, estimate effort, or recommend a next step
- Create tickets in a tracker without approval
- Commit, open PRs, or guess Story Points / Components
- Use checkboxes (`[]`, `- [ ]`) in full-draft body blocks — use `-` bullets instead
- Put `========== COPY BOX` or `========== END COPY BOX` lines on the clipboard
- Put a section heading inside a copy box
- Wrap a CLI box in a fence
- Use a `markdown` fence for an IDE or GUI copy box (always `text`)
- Merge ticket sections into one payload
- Copy every section to the clipboard at once

## Additional resources

- Templates + placeholders: [reference.md](reference.md)
- Samples: [examples.md](examples.md)
