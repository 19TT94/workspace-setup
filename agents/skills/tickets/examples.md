# Ticket examples

Two or more tickets show as a table; a single ticket is drafted in full (see [SKILL.md](SKILL.md)). Full ticket bodies live in [reference.md](reference.md).

---

## Several tickets — CSV export, from a spec

**Input:** A spec with four acceptance criteria for exporting orders to CSV.

**Output:**

```markdown
Parent: As a manager, I want to export orders to CSV so that I can report on them.

| # | Type | Summary | Covers | Deps |
|---|------|---------|--------|------|
| 1 | Story | As a manager, I want to download orders as CSV… | AC 1, 2 | — |
| 2 | Story | As a manager, I want to filter the export by date range… | AC 3 | #1 |

Not covered: AC 4 (large accounts get the file by email)
```

---

## Single ticket — null-date bug

**Input:** Draft records with a null due date are incorrectly marked overdue by a nightly job.

**Output:**

```markdown
### PROJ-??? — Exclude draft records with null due date from overdue processing (Bug)

…one copy box each for Summary, Steps to Reproduce (marked untested), and
Environment (Actual / Expected omitted: the Summary states them).
```

---

## Too fuzzy — draft asked for anyway

**Input:** Make the editor and saves faster. (After one question and a suggestion to run `grill`, the user asks for a draft.)

**Output:**

```markdown
### PROJ-??? — Which editor/save operations dominate latency for large documents? (Spike)

…one copy box each for Summary, Question (listing what is unknown), Time box,
and Done when.
```
