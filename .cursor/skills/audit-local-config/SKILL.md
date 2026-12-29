---
name: audit-local-config
description: >-
  Audits the locally installed workspace-setup files (dotfiles in tools/ targets plus the
  Cursor/Codex/Claude agent files in agents/ targets) against the seed templates in THIS repo.
  Use when the user asks what has drifted on their machine, whether a local config change should
  be committed back to the repo, or to reconcile installed files with the seed templates.
---

# Audit local config vs repo seeds

Workspace-setup is a template: `agents/` and `tools/` are seeds that the installer copies into the home directory. Over time the installed copies drift (users edit `~/.zshrc`, `~/.codex/AGENTS.md`, `~/.claude/CLAUDE.md`, etc.). This skill finds that drift and decides what belongs back in the repo.

The goal is for a new machine built from this repo to get the latest working environment. So by default, local edits flow **back into the seeds**. The exceptions are machine-local content and secrets.

## Steps

1. **Run the audit.** From the repo root:

   ```bash
   npm run audit:agents                   # agents/ only, drift only (--agents --quiet)
   node scripts/audit-seeds.js --quiet    # both sections, drift only
   node scripts/audit-seeds.js --full     # full unified diffs
   node scripts/audit-seeds.js            # compact report, every file
   ```

   Flags combine: `--agents` / `--tools` limit the report to one section, `--quiet` hides identical files, and `--full` shows untruncated diffs.

   `scripts/seed-map.js` is the source of truth for the seed → home mapping. Keep this skill’s table in sync with it.

2. **Read each status.**

   | Status | Meaning |
   |--------|---------|
   | `identical` | Installed file matches the seed — nothing to do. |
   | `DIFFERS` | Installed file exists and was edited locally. Review the diff. |
   | `NOT INSTALLED` | Seed is in the repo but not present in the home directory (e.g. an agent flow was never run on this machine). |
   | `LOCAL ONLY` | File exists in the home directory with no repo seed (e.g. Codex’s `~/.codex/skills/.system/` built-ins are skipped). Usually machine-local. |

3. **Classify every `DIFFERS` file** using the drift policy in the repo-root `AGENTS.md`:

   - **Machine-local** — personal paths, secrets, machine-specific preferences. Do **not** touch the seed. Leave the installed file as-is.
   - **Template-worthy** — a fix or improvement that benefits any new machine built from this repo. Propose copying the installed file back into the matching seed. This is the default for agent rules and skills.
   - **Undetermined** — ask the user before acting.

   **LOCAL ONLY skills** (a skill created on the machine, e.g. `~/.claude/skills/foo/`) are candidates to promote. Decide where the seed goes:
   - `agents/skills/foo/` if it works for every agent and names no agent-specific home path.
   - `agents/<agent>/skills/foo/` if it relies on one agent's behavior.
   - A skill name must live in exactly one seed. Check that `foo` doesn't already exist in the other location.

   **Repo newer than local** (the seed changed after the last install): offer to copy seed → home, but ask before overwriting each file, matching the installer's prompt.

4. **Pull a template-worthy change back into the repo** (reverse of the install direction):

   - Dotfile → write its content into the matching file under `tools/` (e.g. `~/.zshrc` → `tools/zshrc`).
   - Agent file → write into the matching file under `agents/` (e.g. `~/.codex/AGENTS.md` → `agents/codex/AGENTS.md`, `~/.cursor/rules/*.mdc` → `agents/cursor/rules/`).
   - Only copy files already mapped in the audit. Do **not** bulk-copy, and never commit unless the user asks.

5. **Verify nothing broke.** After editing a seed, run `npm run dry-run` to confirm the installer still walks cleanly, and `node --check` on any edited JS. For non-code seeds there is no compile step — confirm the mapping row still points at the file.

## Seed → home mapping

| Repo seed | Installed target |
| --- | --- |
| `tools/zshrc` | `~/.zshrc` |
| `tools/bash_profile` | `~/.bash_profile` |
| `tools/powershell-profile.ps1` | PowerShell `$PROFILE` |
| `tools/starship.toml` | `~/.config/starship.toml` |
| `tools/tmux.conf` | `~/.tmux.conf` |
| `tools/wezterm.lua` | `~/.config/wezterm/wezterm.lua` |
| `tools/rex-init.lua` | `~/.config/rex/init.lua` (macOS) |
| `tools/rex-theme-cursor-dark` | `~/.config/rex/themes/cursor-dark` (macOS) |
| `tools/lfrc` | `~/.config/lf/lfrc` |
| `tools/vimrc` | `~/.vimrc` |
| `tools/nvim/init.lua` | `~/.config/nvim/init.lua` |
| `tools/hints.md` | `~/.config/shell/hints.md` |
| `tools/pstash` | `~/.local/bin/pstash` (prompts in `~/.config/shell/prompts.md` are personal, not a seed) |
| `tools/vscode-settings.json` | VS Code User `settings.json` |
| `tools/cursor-settings.json` | Cursor User `settings.json` |
| `agents/cursor/rules/` (dir) | `~/.cursor/rules/` |
| `agents/cursor/README.md` | `~/.cursor/rules/README.md` |
| `agents/skills/` + `agents/cursor/skills/` (dirs) | `~/.cursor/skills/` |
| `agents/codex/AGENTS.md` | `~/.codex/AGENTS.md` |
| `agents/skills/` + `agents/codex/skills/` (dirs) | `~/.codex/skills/` |
| `agents/claude/CLAUDE.md` | `~/.claude/CLAUDE.md` |
| `agents/skills/` + `agents/claude/skills/` (dirs) | `~/.claude/skills/` |
| `agents/templates/` (dir) | `~/.config/agent-templates/` |
| `agents/claude/settings.json` (+ `settings.hooks.json` on macOS) | merged into `~/.claude/settings.json` (auto mode, ask list, guard hook) |
| `agents/claude/hooks/guard.py` | `~/.claude/hooks/guard.py` (macOS) |
| `agents/codex/rules/guard.rules` | `~/.codex/rules/guard.rules` |
| `agents/codex/config.toml` | missing top-level keys merged into `~/.codex/config.toml` |
| `agents/cursor/cli-config.json` | merged into `~/.cursor/cli-config.json` (deny list) |

Each agent skills dir has two seeds; the agent-specific one wins on conflict, matching install order. A local edit to a shared skill should go back into `agents/skills/`, not one agent's folder.

Not seed-backed (not audited as diffs): `~/.gitignore` is generated; `~/.nvm` and `~/.zsh/` git completions are created/downloaded; `~/.codex/skills/.system/` is Codex built-in content; `~/.claude/skills/synced/` holds skills synced from claude.ai.

## Output format

```markdown
## Drift summary
- N seeded files identical, M differ, K not installed, L local-only
- Template-worthy candidates: <files>

| File | Target | Status | Action |
| --- | --- | --- | --- |
| tools/zshrc | ~/.zshrc | DIFFERS | Copy local → seed (template-worthy) |
| ... | | | |

## Recommended changes
- tools/zshrc: adopt local NVM guard + starship init
- tools/tmux.conf: adopt vi mode + pane binding block
- (each with a 1-line rationale)
```

## Do not

- Write local files into seeds without classifying them first.
- Commit secrets, machine paths, or editor-specific personalization into seeds.
- Overwrite installed home files with seeds without prompting (match the installer’s behavior).
- Run a real `npm start` to test anything — use `npm run dry-run`.