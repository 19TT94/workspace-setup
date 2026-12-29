const os = require('os');
const path = require('path');

const isWindows = process.platform === 'win32';
const isMac = process.platform === 'darwin';

function homePath(...segments) {
    return path.join(os.homedir(), ...segments);
}

function displayHome(relativePath) {
    if (isWindows) {
        return `%USERPROFILE%\\${relativePath.replace(/\//g, '\\')}`;
    }
    return `~/${relativePath}`;
}

function getAgentTemplatesPath() {
    return homePath('.config', 'agent-templates');
}

function getPowerShellProfilePath() {
    const documents = path.join(os.homedir(), 'Documents');
    const ps7Profile = path.join(documents, 'PowerShell', 'Microsoft.PowerShell_profile.ps1');
    const ps5Profile = path.join(documents, 'WindowsPowerShell', 'Microsoft.PowerShell_profile.ps1');

    if (process.env.PSModulePath && process.env.PSModulePath.includes('PowerShell')) {
        return ps7Profile;
    }

    return ps5Profile;
}

function getShellConfigPath() {
    if (isWindows) {
        return getPowerShellProfilePath();
    }
    return homePath('.zshrc');
}

function getNeovimConfigPath() {
    if (isWindows) {
        return path.join(process.env.LOCALAPPDATA || homePath('AppData', 'Local'), 'nvim', 'init.lua');
    }
    return homePath('.config', 'nvim', 'init.lua');
}

function getWezTermConfigPath() {
    return homePath('.wezterm.lua');
}

function getVSCodeSettingsPath() {
    if (isWindows) {
        return path.join(process.env.APPDATA || homePath('AppData', 'Roaming'), 'Code', 'User', 'settings.json');
    }
    return homePath('Library', 'Application Support', 'Code', 'User', 'settings.json');
}

function getCursorSettingsPath() {
    if (isWindows) {
        return path.join(process.env.APPDATA || homePath('AppData', 'Roaming'), 'Cursor', 'User', 'settings.json');
    }
    return homePath('Library', 'Application Support', 'Cursor', 'User', 'settings.json');
}

function getGitignoreEntries() {
    if (isWindows) {
        return ['Thumbs.db', 'desktop.ini', 'ehthumbs.db'];
    }
    return ['*.DS_Store'];
}

function getConfigChoices() {
    if (isWindows) {
        return [
            { name: 'gitignore', value: 'gitignore', checked: true },
            { name: 'powershell profile', value: 'powershell profile', checked: true },
            { name: 'nvm', value: 'nvm', checked: true },
            { name: 'vimrc', value: 'vimrc', checked: true },
            { name: 'neovim config', value: 'neovim config', checked: true },
            { name: 'hints', value: 'hints', checked: true },
            { name: 'vscode settings', value: 'vscode settings', checked: true },
            { name: 'cursor settings', value: 'cursor settings', checked: true },
            { name: 'wezterm config (optional)', value: 'wezterm config', checked: false }
        ];
    }

    return [
        { name: 'gitignore', value: 'gitignore', checked: true },
        { name: 'zshrc', value: 'zshrc', checked: true },
        { name: 'nvm', value: 'nvm', checked: true },
        { name: 'tmux.conf', value: 'tmux.conf', checked: true },
        { name: 'vimrc', value: 'vimrc', checked: true },
        { name: 'lf', value: 'lf', checked: true },
        { name: 'hints', value: 'hints', checked: true },
        { name: 'pstash (prompt stash)', value: 'pstash', checked: true },
        { name: 'neovim config', value: 'neovim config', checked: true },
        { name: 'vscode settings', value: 'vscode settings', checked: true },
        { name: 'cursor settings', value: 'cursor settings', checked: true },
        { name: 'wezterm config (optional)', value: 'wezterm config', checked: false },
        { name: 'rex config (optional)', value: 'rex config', checked: false }
    ];
}

function getDevtoolChoices(platform = process.platform) {
    if (platform === 'win32') {
        return [
            { name: 'git', value: 'git', checked: true },
            { name: 'winget', value: 'winget', checked: true },
            { name: 'node', value: 'node', checked: true },
            { name: 'php', value: 'php', checked: true },
            { name: 'python', value: 'python', checked: true },
            { name: 'neovim', value: 'neovim', checked: true },
            { name: 'wezterm (optional terminal)', value: 'wezterm', checked: false },
            { name: 'starship', value: 'starship', checked: true },
            { name: 'nvm-windows', value: 'nvm-windows', checked: true },
            { name: 'npm', value: 'npm', checked: true },
            { name: 'yarn', value: 'yarn', checked: false },
            { name: 'composer', value: 'composer', checked: true },
            { name: 'vue', value: 'vue', checked: true },
            { name: 'laravel', value: 'laravel', checked: true },
            { name: 'docker desktop (optional, engine + compose)', value: 'docker desktop', checked: false },
            { name: 'docker (CLI + compose)', value: 'docker', checked: true },
            { name: 'github cli', value: 'github cli', checked: true },
            { name: 'fzf', value: 'fzf', checked: true },
            { name: 'ripgrep', value: 'ripgrep', checked: true },
            { name: 'claude code (optional CLI)', value: 'claude code', checked: false },
            { name: 'opencode (optional CLI)', value: 'opencode', checked: false },
            { name: 'codex (optional CLI)', value: 'codex', checked: false },
            { name: 'cursor (optional CLI)', value: 'cursor', checked: false }
        ];
    }

    return [
        { name: 'xcode-select', value: 'xcode-select', checked: true },
        { name: 'homebrew', value: 'homebrew', checked: true },
        { name: 'homebrew cask', value: 'homebrew cask', checked: true },
        { name: 'node', value: 'node', checked: true },
        { name: 'php', value: 'php', checked: true },
        { name: 'python', value: 'python', checked: true },
        { name: 'neovim', value: 'neovim', checked: true },
        { name: 'wezterm (optional terminal)', value: 'wezterm', checked: false },
        { name: 'starship', value: 'starship', checked: true },
        { name: 'nvm', value: 'nvm', checked: true },
        { name: 'npm', value: 'npm', checked: true },
        { name: 'yarn', value: 'yarn', checked: false },
        { name: 'composer', value: 'composer', checked: true },
        { name: 'vue', value: 'vue', checked: true },
        { name: 'react', value: 'react', checked: true },
        { name: 'laravel', value: 'laravel', checked: true },
        { name: 'tmux', value: 'tmux', checked: true },
        { name: 'lf', value: 'lf', checked: true },
        { name: 'docker (CLI + compose)', value: 'docker', checked: true },
        { name: 'github cli', value: 'github cli', checked: true },
        { name: 'fzf', value: 'fzf', checked: true },
        { name: 'ripgrep', value: 'ripgrep', checked: true },
        { name: 'claude code (optional CLI)', value: 'claude code', checked: false },
        { name: 'opencode (optional CLI)', value: 'opencode', checked: false },
        { name: 'codex (optional CLI)', value: 'codex', checked: false },
        { name: 'cursor (optional CLI)', value: 'cursor', checked: false }
    ];
}

const AGENT_INSTALL_PATHS = {
    cursor: {
        label: 'Cursor',
        summary: 'global rules + skills',
        paths: [
            {
                type: 'dir',
                source: ['agents', 'cursor', 'rules'],
                target: ['.cursor', 'rules'],
                label: 'cursor rules'
            },
            {
                type: 'file',
                source: ['agents', 'cursor', 'README.md'],
                target: ['.cursor', 'rules', 'README.md'],
                label: 'cursor README'
            },
            {
                type: 'dir',
                source: ['agents', 'skills'],
                target: ['.cursor', 'skills'],
                label: 'shared skills'
            },
            {
                type: 'dir',
                source: ['agents', 'cursor', 'skills'],
                target: ['.cursor', 'skills'],
                label: 'cursor skills'
            },
            {
                // Merged, not copied: keeps your own allow list. Deny entries
                // block production writes and destructive commands.
                type: 'merge-json',
                source: ['agents', 'cursor', 'cli-config.json'],
                target: ['.cursor', 'cli-config.json'],
                label: 'cursor CLI guard (deny list)'
            }
        ]
    },
    codex: {
        label: 'Codex',
        summary: 'AGENTS.md + skills',
        paths: [
            {
                type: 'file',
                source: ['agents', 'codex', 'AGENTS.md'],
                target: ['.codex', 'AGENTS.md'],
                label: 'codex AGENTS.md'
            },
            {
                type: 'dir',
                source: ['agents', 'skills'],
                target: ['.codex', 'skills'],
                label: 'shared skills'
            },
            {
                type: 'dir',
                source: ['agents', 'codex', 'skills'],
                target: ['.codex', 'skills'],
                label: 'codex skills'
            },
            {
                type: 'file',
                source: ['agents', 'codex', 'rules', 'guard.rules'],
                target: ['.codex', 'rules', 'guard.rules'],
                label: 'codex guard rules'
            },
            {
                // Only adds missing top-level keys; values you set are kept.
                type: 'merge-toml',
                source: ['agents', 'codex', 'config.toml'],
                target: ['.codex', 'config.toml'],
                label: 'codex approval settings'
            }
        ]
    },
    claude: {
        label: 'Claude Code',
        summary: 'CLAUDE.md + skills',
        paths: [
            {
                type: 'file',
                source: ['agents', 'claude', 'CLAUDE.md'],
                target: ['.claude', 'CLAUDE.md'],
                label: 'claude CLAUDE.md'
            },
            {
                type: 'dir',
                source: ['agents', 'skills'],
                target: ['.claude', 'skills'],
                label: 'shared skills',
                // Claude Code ships its own /code-review; the global rules point it
                // at project review guides instead of shadowing it with ours.
                skip: ['code-review']
            },
            {
                type: 'dir',
                source: ['agents', 'claude', 'skills'],
                target: ['.claude', 'skills'],
                label: 'claude skills'
            },
            {
                // Merged, not copied: keeps your theme and other settings.
                type: 'merge-json',
                source: ['agents', 'claude', 'settings.json'],
                target: ['.claude', 'settings.json'],
                label: 'claude settings (auto mode + ask list)'
            },
            {
                // The hook is a python3 script, so macOS only for now.
                type: 'merge-json',
                source: ['agents', 'claude', 'settings.hooks.json'],
                target: ['.claude', 'settings.json'],
                label: 'claude guard hook settings',
                platforms: ['darwin']
            },
            {
                type: 'file',
                source: ['agents', 'claude', 'hooks', 'guard.py'],
                target: ['.claude', 'hooks', 'guard.py'],
                label: 'claude guard hook',
                executable: true,
                platforms: ['darwin']
            }
        ]
    }
};

function formatAgentTargetPath(targetSegments, type) {
    const relativePath = targetSegments.join('/');
    if (type === 'dir') {
        return displayHome(`${relativePath}/`);
    }
    return displayHome(relativePath);
}

function getAgentInstallPaths() {
    return AGENT_INSTALL_PATHS;
}

function getAgentChoices() {
    return Object.entries(AGENT_INSTALL_PATHS).map(([value, agent]) => {
        const primaryPath = agent.paths[0];
        const targetDisplay = formatAgentTargetPath(primaryPath.target, primaryPath.type);

        return {
            name: `${agent.label.toLowerCase()} (${agent.summary} -> ${targetDisplay})`,
            value,
            checked: true
        };
    });
}

function getInstallChoices() {
    if (isWindows) {
        return [
            {
                name: 'Install everything (config, devtools, and AI agent files)',
                value: 'all'
            },
            {
                name: 'Install everything except configuration files',
                value: 'no-config'
            },
            {
                name: 'Install devtools and configuration files',
                value: 'devtools-and-config'
            },
            {
                name: 'Install devtools only (node, npm, nvm-windows, ...)',
                value: 'devtools'
            },
            {
                name: 'Install AI agent starter files (Cursor, Codex, Claude)',
                value: 'agents'
            }
        ];
    }

    return [
        {
            name: 'Install everything (config, devtools, apps, and AI agent files)',
            value: 'all'
        },
        {
            name: 'Install everything except configuration files (.zshrc, .nvm, ...)',
            value: 'no-config'
        },
        {
            name: 'Install devtools and configuration files (no extra apps)',
            value: 'devtools-and-config'
        },
        {
            name: 'Install devtools only (node, npm, nvm, ...)',
            value: 'devtools'
        },
        {
            name: 'Install apps only (slack, vscode, sequel-pro, beekeeper studio ...)',
            value: 'apps'
        },
        {
            name: 'Install AI agent starter files (Cursor, Codex, Claude)',
            value: 'agents'
        }
    ];
}

function getCompletionMessage() {
    if (isWindows) {
        return '\n Your workspace is setup. Restart Windows Terminal or run `. $PROFILE` to load new configuration.';
    }
    return '\n Your workspace is setup, please run `source ~/.zshrc`, reopen terminal, or open iTerm to load new configuration.';
}

module.exports = {
    isWindows,
    isMac,
    homePath,
    displayHome,
    getPowerShellProfilePath,
    getAgentTemplatesPath,
    getShellConfigPath,
    getNeovimConfigPath,
    getWezTermConfigPath,
    getVSCodeSettingsPath,
    getCursorSettingsPath,
    getGitignoreEntries,
    getConfigChoices,
    getDevtoolChoices,
    getAgentInstallPaths,
    getAgentChoices,
    getInstallChoices,
    getCompletionMessage
};
