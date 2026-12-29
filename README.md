# Workspace Setup

Interactive CLI for bootstrapping a new Mac or Windows machine with dotfiles, devtools, AI agent starter files, and (on macOS) desktop apps.

The installer is prompt-driven: you pick a flow, uncheck anything you do not want, and confirm overwrites when target files already exist.

## Purpose

This repository is a **starting template for organization developer onboarding** or **personal developer setup**, not a one-size-fits-all installer you run as-is forever.

Fork it for you or your team, then customize the seed files and install lists to match how your org works:

- **`tools/`** — shell profiles, Vim/Neovim config, terminal config, and other dotfiles every developer should get
- **`agents/`** — global Cursor, Codex, and Claude rules and skills that reflect your coding standards
- **`scripts/install.js`** and **`scripts/installers/`** — which devtools and apps are offered during setup

New hires clone **your fork**, run the bootstrap script once, and get a consistent baseline environment without IT hand-installing the same packages on every machine. Teams can still uncheck items in the prompts when a role does not need everything (e.g. skip mobile tooling or specific apps).

Typical workflow for an organization:

1. Fork this repo into your org’s GitHub (or equivalent)
2. Edit `tools/`, `agents/`, and installer choices for your stack and policies
3. Document your fork’s clone URL in internal onboarding docs
4. Point new developers at `./run.sh` (macOS) or `.\run.ps1` (Windows) on day one

Use `npm run dry-run` while customizing so you can verify flows before asking anyone to run a real install.

## What it does

- **Configuration files** — copies shell profiles, gitignore rules, and editor config into your home directory
- **Devtools** — installs common CLI tools via Homebrew (macOS) or winget (Windows)
- **AI agent starter files** — seeds Cursor, Codex, and Claude global config from `agents/`
- **Desktop apps** — installs selected GUI apps via Homebrew Cask (**macOS only**)
- **Dry run** — walk through every prompt and preview actions without changing anything

## Prerequisites

### macOS

- Terminal access
- `run.sh` bootstraps Xcode Command Line Tools, Homebrew, and Node if they are missing

### Windows

- PowerShell 5.1+ or PowerShell 7
- [App Installer](https://apps.microsoft.com/detail/9nblggh4nns1) / winget (Windows 10 1709+ or Windows 11)
- `run.ps1` bootstraps Node via winget if it is missing

### Both platforms

- Node.js and npm (installed automatically by the bootstrap scripts above if needed)

## Quick start

### macOS

```bash
git clone git@github.com:YOUR-ORG/workspace-setup.git
cd workspace-setup
./run.sh
```

### Windows (PowerShell)

```powershell
git clone git@github.com:YOUR-ORG/workspace-setup.git
cd workspace-setup
.\run.ps1
```

Replace `YOUR-ORG` with your fork’s org or username. The examples below use the upstream repo.

### Already have Node?

```bash
npm install
npm start
```

Preview a run without making changes:

```bash
npm run dry-run
```

## Interactive flows

If you launch without CLI flags, you choose one of these flows:

| Flow                                          |                macOS                 |            Windows            |
| --------------------------------------------- | :----------------------------------: | :---------------------------: |
| Install everything                            | config + devtools + apps + AI agents | config + devtools + AI agents |
| Install everything except configuration files |           devtools + apps            |         devtools only         |
| Install devtools and configuration files      |                 yes                  |              yes              |
| Install devtools only                         |                 yes                  |              yes              |
| Install apps only                             |                 yes                  |               —               |
| Install AI agent starter files                |                 yes                  |              yes              |

Each flow uses checkbox prompts so you can unselect individual items before anything runs.

## CLI flags

| Flag             | Description                                                                |
| ---------------- | -------------------------------------------------------------------------- |
| `-a, --all`      | Run the full platform-supported install without the main menu              |
| `-t, --devtools` | Install devtools only, without the main menu                               |
| `-d, --dry-run`  | Show prompts and log `[dry-run]` actions; no files or packages are changed |
| `-v, --version`  | Print version                                                              |

Examples:

```bash
# Preview the interactive experience safely
node ./index.js --dry-run

# Non-interactive full install (platform-specific scope)
node ./index.js --all

# Devtools only, preview mode
node ./index.js --dry-run --devtools
```

**Note:** `--all` includes AI agent files on both platforms (each agent is still a checkbox you can unselect). Apps are macOS-only, so Windows `--all` skips them.

## Project layout

```text
workspace-setup/
  index.js                 # CLI entry point
  run.sh / run.ps1         # Platform bootstrap scripts
  agents/                  # AI agent starter files (shared skills/templates + Cursor, Codex, Claude)
  tools/                   # Dotfile templates (zshrc, vimrc, nvim/, wezterm.lua, starship, ...)
  scripts/
    install.js             # Install orchestration and file-copy helpers
    platform.js            # OS detection and platform-specific menus
    dry-run.js             # Dry-run mode
    seed-map.js            # Seed -> home mapping (shared by audit and sync)
    audit-seeds.js         # Diff installed home files vs repo seeds (npm run audit)
    sync.js                # Merge repo seed changes into installed files (npm run sync)
    installers/
      brew.js              # macOS Homebrew installs
      winget.js            # Windows winget installs
  shells/                  # Legacy shell scripts (not used by index.js)
```

Seed files in `tools/` and `agents/` are copied into your home directory. Edit them in this repo first if you want to change defaults for future machines.

`agents/skills/` holds skills installed to **every** agent; `agents/<agent>/skills/` holds skills only that agent gets. A skill name must live in exactly one of them.

## Configuration files

Prompts let you pick which dotfiles to install. Existing files trigger an overwrite confirmation.

### macOS

| Option    | Source            | Target                                             |
| --------- | ----------------- | -------------------------------------------------- |
| gitignore | generated         | `~/.gitignore` (`*.DS_Store`)                      |
| zshrc     | `tools/zshrc`     | `~/.zshrc` (+ git shell completions in `~/.zsh/`)  |
| nvm       | —                 | creates `~/.nvm`                                   |
| tmux.conf           | `tools/tmux.conf`         | `~/.tmux.conf`                                        |
| vimrc               | `tools/vimrc`             | `~/.vimrc` (+ vim-plug, fzf, and ripgrep when selected) |
| lf                  | `tools/lfrc`              | `~/.config/lf/lfrc` (Enter/l opens files in nvim; `q`, `:q`, or `exit` quits; the `lf` devtool installs lf itself) |
| hints               | `tools/hints.md`          | `~/.config/shell/hints.md` (open with `hint`, print with `hintcat`, `:Hints` in Vim; `rfind` searches this dir) |
| pstash              | `tools/pstash`            | `~/.local/bin/pstash` (stash prompts for later: `pstash`, `pstash list`, `pstash pop`; stored in `~/.config/shell/prompts.md`) |
| Neovim              | `tools/nvim/init.lua`     | `~/.config/nvim/init.lua` (plugin setup bootstraps on first launch) |
| vscode settings     | `tools/vscode-settings.json` | VS Code `User/settings.json` (Cursor Dark via the "Anysphere Dark" port + Spline Sans Mono 14; installs `hkeric.theme-anysphere`) |
| cursor settings     | `tools/cursor-settings.json` | Cursor `User/settings.json` (built-in "Cursor Dark"; Spline Sans Mono 14) |
| wezterm (optional)  | `tools/wezterm.lua`       | `~/.config/wezterm/wezterm.lua`                       |
| rex (optional)      | `tools/rex-init.lua`, `tools/rex-theme-cursor-dark` | `~/.config/rex/init.lua` (same tmux-style `Ctrl+b` bindings as wezterm/tmux) and `~/.config/rex/themes/cursor-dark`; also imports the theme and sets Monaco 13 in a running Rex (needs Settings > General > Remote Control) |

### Windows

| Option             | Source                         | Target                                                       |
| ------------------ | ------------------------------ | ------------------------------------------------------------ |
| gitignore          | generated                      | `%USERPROFILE%\.gitignore` (`Thumbs.db`, `desktop.ini`, ...) |
| PowerShell profile  | `tools/powershell-profile.ps1` | `$PROFILE`                                             |
| nvm                 | —                              | prepares `%LOCALAPPDATA%\nvm` for NVM for Windows      |
| vimrc               | `tools/vimrc`                  | `%USERPROFILE%\.vimrc` (+ vim-plug, fzf, and ripgrep when selected) |
| Neovim              | `tools/nvim/init.lua`          | `%LOCALAPPDATA%\nvim\init.lua` (plugin setup bootstraps on first launch) |
| hints               | `tools/hints.md`               | `%USERPROFILE%\.config\shell\hints.md`                                  |
| vscode settings     | `tools/vscode-settings.json`   | `%APPDATA%\Code\User\settings.json` (Cursor Dark via "Anysphere Dark" + Spline Sans Mono 14) |
| cursor settings     | `tools/cursor-settings.json`   | `%APPDATA%\Cursor\User\settings.json` (same appearance)                |
| wezterm (optional)  | `tools/wezterm.lua`            | `%USERPROFILE%\.config\wezterm\wezterm.lua`           |

### Portable terminal workflow

The portable workflow is **Neovim + tmux**. The included tmux configuration owns
pane navigation, resize keys, scrollback, and vi-style copy mode, so it works in
macOS Terminal, iTerm2, Windows Terminal, WezTerm, and most remote shells. The
`.vimrc` seed installs vim-plug and, when selected, symlinks vim to the Neovim
keymap via fzf and ripgrep.

The `init.lua` seed is plugin-based (via [lazy.nvim](https://lazy.folke.io)) with
a Cursor-style workflow: an inline Cursor Dark colorscheme (editor canvas
`#181818`, teal keywords, pink strings, cream numbers, blue identifiers — the
same palette as WezTerm and the editors), Mason-installed LSP servers
(TypeScript/Vue via `vtsls`, Terraform, YAML with GitHub Actions schemas, Python,
JSON/CSS, Lua), nvim-cmp autocomplete with LuaSnip + friendly-snippets (React),
Prettier/StyLua/terraform-fmt on save via conform, Telescope pickers for
definition candidates (`<leader>gd`) and modified files (`<leader>gm`), and
TODO/FIXME highlighting.
The first `nvim` launch needs git + network once to bootstrap plugins and LSP
servers; after that it works offline. nvim-treesitter compiles its parsers with
the tree-sitter CLI and a C compiler, so the `neovim` devtool also installs
`tree-sitter-cli` (Homebrew's `tree-sitter` formula is only the library). On
macOS, `xcode-select` provides the compiler; on Windows the installer warns if
the MSVC Build Tools are missing and prints the winget command to add them. Update plugins with `:Lazy`, servers with
`:MasonInstallAll`.

WezTerm is offered as an **unchecked optional** devtool/config — install it when
you want a consistent, Lua-configured terminal. If you don't install it, the same
tmux and Neovim workflow works in the built-in terminal.

## AI agent starter files

Available on both platforms as a standalone flow or as part of `--all`.

Shared seeds install once for every selected agent:

| Seed | Target (macOS) | Target (Windows) |
| --- | --- | --- |
| `agents/skills/` | `~/.cursor/skills/`, `~/.codex/skills/`, `~/.claude/skills/` | `%USERPROFILE%\.cursor\skills\`, `%USERPROFILE%\.codex\skills\`, `%USERPROFILE%\.claude\skills\` |
| `agents/templates/` | `~/.config/agent-templates/` | `%USERPROFILE%\.config\agent-templates\` |

Agent-specific seeds add to the same target afterwards:

| Agent        | Source                      | Target (macOS)                    | Target (Windows)                                      |
| ------------ | --------------------------- | --------------------------------- | ----------------------------------------------------- |
| Cursor rules  | `agents/cursor/rules/`     | `~/.cursor/rules/`                 | `%USERPROFILE%\.cursor\rules\`                         |
| Cursor docs   | `agents/cursor/README.md`  | `~/.cursor/rules/README.md`        | `%USERPROFILE%\.cursor\rules\README.md`                |
| Cursor skills | `agents/cursor/skills/`    | `~/.cursor/skills/`                | `%USERPROFILE%\.cursor\skills\`                        |
| Codex         | `agents/codex/AGENTS.md`   | `~/.codex/AGENTS.md`               | `%USERPROFILE%\.codex\AGENTS.md`                       |
| Codex skills  | `agents/codex/skills/`     | `~/.codex/skills/`                 | `%USERPROFILE%\.codex\skills\`                         |
| Claude Code   | `agents/claude/CLAUDE.md`  | `~/.claude/CLAUDE.md`              | `%USERPROFILE%\.claude\CLAUDE.md`                      |
| Claude skills | `agents/claude/skills/`    | `~/.claude/skills/`                | `%USERPROFILE%\.claude\skills\`                        |

`agents/skills/` holds skills that work for every agent; `agents/<agent>/skills/` holds skills only that agent needs. A skill name must live in exactly one of them, or one copy overwrites the other — the installer warns when it detects that.

Customize the files under `agents/` before running the installer to change what gets copied. Edit `agents/templates/pull_request_template.md` to change the global PR default (it installs once to `~/.config/agent-templates/`; the `pr-prepare` skill prefers a repo `.github/pull_request_template.md` when present). Edit `agents/skills/tickets/reference.md` to set your tracker project key and browse URL. Edit `agents/templates/REVIEW.md` to change how every agent reviews code; each project's own review rules apply on top of it. The shared `code-review` skill is not installed for Claude Code, whose built-in `/code-review` is pointed at the same file by the global rules.

`tickets` replaces the earlier `feature-planning` skill. Neither install nor sync deletes the old `skills/feature-planning/` folders: move any changes you made to its `reference.md` into `skills/tickets/reference.md`, then delete them.

The agent flow also installs a **guard**: agents run without asking (Claude in auto mode, where a classifier reviews each action), except production writes and destructive commands (AWS writes, Terraform, migrations, remote `psql`, Supabase/Netlify deploys, pushes to deploy branches, `rm -rf`, …), which ask first. Claude also gets a deny list: it cannot read `.env*`, `secrets/`, `~/.aws`, `~/.ssh`, or run `curl`/`wget`. It is merged into your existing `~/.claude/settings.json`, `~/.codex/config.toml`, and `~/.cursor/cli-config.json` rather than replacing them; see `agents/cursor/README.md` for the Cursor IDE step.

## Devtools

Installed only when selected in the devtools checkbox. The installer checks whether each tool is already present before attempting installation.

### macOS (Homebrew)

`xcode-select`, `homebrew`, `homebrew cask` (verification only), `node`, `php`, `python`, `neovim` (+ `tree-sitter-cli`), `wezterm` (optional), `starship`, `nvm`, `npm`, `yarn`, `composer`, `vue`, `laravel`, `tmux`, `lf`, `docker` (CLI + compose), `github cli`, `fzf`, `ripgrep`, `claude code` (optional), `opencode` (optional), `codex` (optional), `cursor` (optional)

`react` appears in the menu but has no install step yet.

### Windows (winget)

`git`, `winget` (verification only), `node`, `php`, `python`, `neovim` (+ `tree-sitter-cli`), `wezterm` (optional), `starship`, `nvm-windows`, `npm`, `yarn`, `composer`, `vue`, `laravel`, `docker desktop` (optional), `docker` (CLI + compose), `github cli`, `fzf`, `ripgrep`, `claude code` (optional), `opencode` (optional), `codex` (optional), `cursor` (optional)

Optional AI CLIs are unchecked by default:

| Tool | macOS | Windows |
| ---- | ----- | ------- |
| Claude Code | `brew install --cask claude-code` | `winget` `Anthropic.ClaudeCode` |
| OpenCode | `brew install anomalyco/tap/opencode` | `npm install -g opencode-ai` |
| Codex | `brew install --cask codex` | `npm install -g @openai/codex` |
| Cursor CLI | `brew install --cask cursor-cli` | `powershell -NoProfile -Command "irm 'https://cursor.com/install?win32=true' \| iex"` |

Starter config files under `agents/` are still a separate install flow from installing these CLIs.

`docker` installs the Docker CLI plus the Compose plugin (`docker-compose`
formula / `Docker.DockerCompose`) and adds the plugin's directory to
`cliPluginsExtraDirs` in `~/.docker/config.json`, so `docker compose` works.
The CLI alone has no engine: to run containers, pick **Docker Desktop**
(unchecked by default because it is a large download). It is in the apps list
on macOS and in the devtools list on Windows, and it ships its own CLI and
Compose, so Windows skips the separate CLI when both are selected.

## Desktop apps (macOS only)

Installed via `brew install --cask` when selected:

`virtualbox`, `vagrant`, `docker desktop`, `slack`, `atom`, `vscode`, `sublime text`, `sequel pro`, `beekeeper studio`, `postman`, `cyberduck`, `spotify`, `android studio`, `google chrome`, `firefox`, `brave`, `mark text`, `wezterm`, `iterm2`

## After installation

### macOS

```bash
source ~/.zshrc
```

Or restart Terminal / iTerm.

### Windows

Restart Windows Terminal, or reload your profile:

```powershell
. $PROFILE
```

## Dry run

Use dry run to explore flows on a machine you do not want to change yet:

```bash
npm run dry-run
```

- All menus and overwrite prompts still appear
- Package installs, file copies, and directory creation are logged as `[dry-run] Would ...`
- Read-only checks (e.g. whether `node` is installed) still run so summaries are realistic
- Choosing to delete the repo at the end logs the action instead of removing files

Dry run is enforced in two places. Every mutating helper in `scripts/shell.js`
(`exec`, `mkdir`, `cp`, `rm`, `ShellString.toEnd`) refuses to run and logs
`Would ... (blocked by dry run)` when dry run is active, so a call site that
forgets its own check still cannot change the machine. Read-only probes go
through `shell.execProbe` / `shell.execCapture` and keep running.

Two safety defaults also apply in both modes: the `expand` prompts list
**Keep/Skip first**, so pressing Enter never overwrites a file or deletes the
repo, and heavy apps (VirtualBox, Vagrant, Docker Desktop, Postman) are
unchecked by default so `--all` does not queue multi-GB downloads.

> **Do not script the installer with `yes`.** Piping `yes ""` into a pty
> (`yes "" | script -q /dev/null node ./index.js --all --dry-run`) makes the
> terminal echo every injected newline while inquirer re-renders a full screen
> per keypress. The feedback loop saturates the CPU and can freeze the machine.
> Use bounded keystrokes instead: `printf '\n\n\n' | node ./index.js --dry-run`.

## Contributing / local development

```bash
git clone git@github.com:19tt94/workspace-setup.git
cd workspace-setup
npm install
npm run dry-run   # safe way to test prompt changes
```

The global `setup` bin is registered in `package.json` and points at `index.js`.

### Auditing local drift

After a machine has been running for a while, its installed dotfiles and agent files may have been edited locally. Compare them against the repo seeds:

```bash
npm run audit         # or: node scripts/audit-seeds.js
npm run audit:agents  # agent files only, drift only (--agents --quiet)
```

The audit classifies each seeded file as `identical`, `DIFFERS` (local drift), `NOT INSTALLED`, or `LOCAL ONLY`. It is a read-only report — it never overwrites files. Flags: `--quiet` hides identical files, `--agents` / `--tools` limit the report to one section, `--full` shows untruncated diffs. Use the `audit-local-config` skill in `.cursor/skills/` (also visible to Claude Code via `.claude/skills`) to decide which local changes belong back in `agents/` or `tools/`.

### Syncing a machine

The seeded `workspace-setup` skill keeps machines in step: ask any agent to "share" a local change (it opens a PR against the seeds) or to "sync" this machine after changes are merged. It works from a clone at `~/.config/workspace-setup/repo`. Under the hood:

```bash
npm run sync               # preview seed changes since this machine's last sync
npm run sync -- --apply    # write clean merges and new files
npm run sync -- --mark     # record the current commit (after a first sync)
```

Sync three-way merges each changed seed with the installed file (`git merge-file`), so local edits are kept. Overlapping edits are reported as conflicts and left untouched, and files this machine never installed stay uninstalled. The last synced commit is kept in `~/.config/workspace-setup/last-sync` and only advances once every change is applied. It also lists devtools added since the last sync, without installing them.

## Legacy scripts

The `shells/` directory contains older bash installers (`settings.sh`, `devtools.sh`, `apps.sh`). They are **not** called by `index.js`. Prefer `run.sh` / `run.ps1` and the Node installer.

## Limitations

- **Linux** is not supported yet (macOS and Windows only)
- **Windows apps** are out of scope; only devtools and config are supported there
- **WSL** is not a separate install target; run the Windows or Linux flow manually as needed
- Some menu items (e.g. macOS `react`) are placeholders without install logic
- Package installs may require admin rights or manual approval (especially winget on Windows)

## License

ISC — see [package.json](package.json).
