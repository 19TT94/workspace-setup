const fs = require('fs');
const os = require('os');
const path = require('path');
const { prompt } = require('inquirer');
const shell = require('./shell');
const {
    isWindows,
    homePath,
    displayHome,
    getConfigChoices,
    getDevtoolChoices,
    getAgentChoices,
    getAgentInstallPaths,
    getAgentTemplatesPath,
    getGitignoreEntries,
    getPowerShellProfilePath,
    getNeovimConfigPath,
    getVSCodeSettingsPath,
    getCursorSettingsPath
} = require('./platform');
const { installSelectedDevtools: installBrewDevtools, installSelectedApps } = require('./installers/brew');
const { installSelectedDevtools: installWingetDevtools } = require('./installers/winget');
const { isDryRun, log, promptMessage } = require('./dry-run');
const { mergeJson, allowDenyOverlaps, ensureTomlKeys, parseTomlFragment } = require('./merge-config');

const REPO_ROOT = path.resolve(__dirname, '..');

module.exports = {
    install_config,
    install_agents,
    install_apps,
    install_devtools
};

function expandHome(filepath) {
    if (filepath === '~') {
        return os.homedir();
    }
    if (filepath.startsWith('~/')) {
        return path.join(os.homedir(), filepath.slice(2));
    }
    return filepath;
}

function ensureDir(dirPath) {
    const resolved = typeof dirPath === 'string' && (dirPath.startsWith('~') || path.isAbsolute(dirPath))
        ? expandHome(dirPath)
        : dirPath;
    if (isDryRun()) {
        log(`Would create directory ${resolved}`);
        return resolved;
    }
    shell.mkdir('-p', resolved);
    return resolved;
}

function dryRunExec(description) {
    if (isDryRun()) {
        log(`Would run: ${description}`);
        return { code: 0 };
    }
    return null;
}

function shellQuote(filepath) {
    return `"${String(filepath).replace(/"/g, '\\"')}"`;
}

function printOverwriteDiff(existingPath, incomingPath, label) {
    console.log(`\nDiff for ${label} (existing → incoming):`);

    const existing = shellQuote(existingPath);
    const incoming = shellQuote(incomingPath);
    const colorFlag = process.stdout.isTTY ? '-c color.ui=always ' : '';
    let result = shell.execCapture(
        `git ${colorFlag}--no-pager diff --no-index -- ${existing} ${incoming}`
    );

    const gitMissing = result.code === 127
        || /command not found|not recognized|is not recognized/i.test(result.stderr);

    if (gitMissing && !isWindows) {
        result = shell.execCapture(`diff -u ${existing} ${incoming}`);
    }

    if (result.code === 0 && !result.stdout.trim()) {
        console.log('(no differences)\n');
        return;
    }

    if (result.stdout.trim()) {
        console.log(result.stdout.replace(/\n$/, ''));
        console.log('');
        return;
    }

    console.log('(could not generate diff)\n');
}

async function promptOverwrite(message, diffOptions = null) {
    if (diffOptions) {
        const { existingPath, incomingPath, incomingContent, label } = diffOptions;
        let tempPath = null;

        try {
            if (incomingContent != null) {
                tempPath = path.join(
                    os.tmpdir(),
                    `workspace-setup-incoming-${Date.now()}-${path.basename(existingPath)}`
                );
                fs.writeFileSync(tempPath, incomingContent, 'utf8');
                printOverwriteDiff(existingPath, tempPath, label || message);
            } else if (existingPath && incomingPath) {
                printOverwriteDiff(existingPath, incomingPath, label || message);
            }
        } finally {
            if (tempPath && fs.existsSync(tempPath)) {
                fs.unlinkSync(tempPath);
            }
        }
    }

    // Skip is listed first so a bare Enter can never overwrite a real file.
    const response = await prompt([
        {
            type: 'expand',
            message: promptMessage(message),
            name: 'overwrite',
            choices: [
                {
                    key: 'n',
                    name: isDryRun() ? 'Skip (no changes)' : 'Skip',
                    value: 'skip'
                },
                {
                    key: 'Y',
                    name: isDryRun() ? 'Preview overwrite (no changes)' : 'Overwrite',
                    value: 'overwrite'
                }
            ]
        }
    ]);

    return response.overwrite === 'overwrite';
}

async function copyFileWithPrompt(source, target, label) {
    const resolvedSource = path.resolve(source);
    const resolvedTarget = typeof target === 'string' ? expandHome(target) : target;

    if (!fs.existsSync(resolvedSource)) {
        console.log(`Skipping ${label}: source not found at ${resolvedSource}`);
        return false;
    }

    ensureDir(path.dirname(resolvedTarget));

    if (fs.existsSync(resolvedTarget)) {
        if (!await promptOverwrite(`File exists: Overwrite ${label}?`, {
            existingPath: resolvedTarget,
            incomingPath: resolvedSource,
            label
        })) {
            if (isDryRun()) {
                log(`Would skip ${label}`);
            } else {
                console.log(`Skipped ${label}`);
            }
            return false;
        }
    }

    if (isDryRun()) {
        log(`Would copy ${resolvedSource} -> ${resolvedTarget}`);
        return true;
    }

    const result = shell.cp(resolvedSource, resolvedTarget);
    if (result.code !== 0) {
        console.error(`Failed to copy ${label}`);
        return false;
    }

    console.log(`Installed ${label} -> ${resolvedTarget}`);
    return true;
}

// Merge a seed fragment into a config file the user already has (JSON or the
// top-level keys of a TOML file), showing the resulting diff before writing.
async function mergeFileWithPrompt(source, target, label, kind) {
    const resolvedSource = path.resolve(source);
    if (!fs.existsSync(resolvedSource)) {
        console.log(`Skipping ${label}: source not found at ${resolvedSource}`);
        return false;
    }

    const exists = fs.existsSync(target);
    const current = exists ? fs.readFileSync(target, 'utf8') : '';
    let merged;
    let warnings = [];

    if (kind === 'json') {
        let currentObj = {};
        if (current.trim()) {
            try {
                currentObj = JSON.parse(current);
            } catch (error) {
                console.error(`Skipping ${label}: ${target} is not valid JSON (${error.message})`);
                return false;
            }
        }
        const mergedObj = mergeJson(currentObj, JSON.parse(fs.readFileSync(resolvedSource, 'utf8')));
        merged = `${JSON.stringify(mergedObj, null, 2)}\n`;
        if (mergedObj.permissions) {
            warnings = allowDenyOverlaps(mergedObj.permissions)
                .map((entry) => `${entry} in permissions.allow: some of its uses are now denied by the guard`);
        }
    } else {
        ({ text: merged, warnings } = ensureTomlKeys(current, parseTomlFragment(fs.readFileSync(resolvedSource, 'utf8'))));
    }

    for (const warning of warnings) {
        console.warn(`Note (${label}): ${warning}`);
    }

    if (merged === current) {
        console.log(`${label} already up to date -> ${target}`);
        return false;
    }

    if (exists && !await promptOverwrite(`Merge ${label} into ${displayHome(target)}?`, {
        existingPath: target,
        incomingContent: merged,
        label
    })) {
        if (isDryRun()) {
            log(`Would skip ${label}`);
        } else {
            console.log(`Skipped ${label}`);
        }
        return false;
    }

    if (isDryRun()) {
        log(`Would merge ${label} -> ${target}`);
        return true;
    }

    ensureDir(path.dirname(target));
    fs.writeFileSync(target, merged, 'utf8');
    console.log(`Merged ${label} -> ${target}`);
    return true;
}

async function copyDirContentsWithPrompt(sourceDir, targetDir, label, skip = []) {
    const resolvedSource = path.resolve(sourceDir);
    const resolvedTarget = ensureDir(targetDir);

    if (!fs.existsSync(resolvedSource)) {
        console.log(`Skipping ${label}: source not found at ${resolvedSource}`);
        return false;
    }

    const entries = fs.readdirSync(resolvedSource, { withFileTypes: true });
    if (entries.length === 0) {
        console.log(`Skipping ${label}: source directory is empty`);
        return false;
    }

    let copied = 0;
    for (const entry of entries) {
        if (skip.includes(entry.name)) {
            continue;
        }
        const sourcePath = path.join(resolvedSource, entry.name);
        const targetPath = path.join(resolvedTarget, entry.name);
        const entryLabel = `${label}/${entry.name}`;

        if (entry.isDirectory()) {
            if (fs.existsSync(targetPath)) {
                if (!await promptOverwrite(`Directory exists: Overwrite ${entryLabel}?`, {
                    existingPath: targetPath,
                    incomingPath: sourcePath,
                    label: entryLabel
                })) {
                    if (isDryRun()) {
                        log(`Would skip ${entryLabel}`);
                    } else {
                        console.log(`Skipped ${entryLabel}`);
                    }
                    continue;
                }
                if (isDryRun()) {
                    log(`Would remove directory ${targetPath}`);
                } else {
                    shell.rm('-rf', targetPath);
                }
            }

            if (isDryRun()) {
                log(`Would copy directory ${sourcePath} -> ${targetPath}`);
                copied++;
                continue;
            }

            const result = shell.cp('-r', sourcePath, targetPath);
            if (result.code !== 0) {
                console.error(`Failed to copy ${entryLabel}`);
                continue;
            }

            console.log(`Installed ${entryLabel} -> ${targetPath}`);
            copied++;
            continue;
        }

        if (await copyFileWithPrompt(sourcePath, targetPath, entryLabel)) {
            copied++;
        }
    }

    return copied > 0;
}

function setupGitignore(overwrite = false) {
    const gitignorePath = homePath('.gitignore');
    const entries = getGitignoreEntries();
    const content = `${entries.join('\n')}\n`;

    if (fs.existsSync(gitignorePath) && !overwrite) {
        return false;
    }

    if (isDryRun()) {
        log(`Would write .gitignore -> ${gitignorePath} (${entries.join(', ')})`);
        log(`Would run: git config --global core.excludesfile "${gitignorePath}"`);
        return true;
    }

    if (overwrite && fs.existsSync(gitignorePath)) {
        fs.unlinkSync(gitignorePath);
    }

    fs.writeFileSync(gitignorePath, content, 'utf8');
    shell.exec(`git config --global core.excludesfile "${gitignorePath}"`);
    console.log(`Installed .gitignore -> ${gitignorePath}`);
    return true;
}

async function installGitignore() {
    const gitignorePath = homePath('.gitignore');
    if (!fs.existsSync(gitignorePath)) {
        setupGitignore(false);
        return;
    }

    const proposed = `${getGitignoreEntries().join('\n')}\n`;
    if (await promptOverwrite('File exists: Overwrite .gitignore?', {
        existingPath: gitignorePath,
        incomingContent: proposed,
        label: '.gitignore'
    })) {
        setupGitignore(true);
    }
}

async function installMacShellConfig() {
    ensureDir(homePath('.zsh'));
    dryRunExec(`curl git-completion.bash -> ${homePath('.zsh', 'git-completion.bash')}`);
    dryRunExec(`curl git-completion.zsh -> ${homePath('.zsh', '_git')}`);
    if (!isDryRun()) {
        shell.exec(`curl -o "${homePath('.zsh', 'git-completion.bash')}" https://raw.githubusercontent.com/git/git/master/contrib/completion/git-completion.bash`);
        shell.exec(`curl -o "${homePath('.zsh', '_git')}" https://raw.githubusercontent.com/git/git/master/contrib/completion/git-completion.zsh`);
    }
    await copyFileWithPrompt(
        path.join(REPO_ROOT, 'tools/zshrc'),
        homePath('.zshrc'),
        '.zshrc'
    );
}

async function installWindowsShellConfig() {
    const profilePath = getPowerShellProfilePath();
    await copyFileWithPrompt(
        path.join(REPO_ROOT, 'tools/powershell-profile.ps1'),
        profilePath,
        'PowerShell profile'
    );
}

async function installNvmConfig() {
    if (isWindows) {
        const nvmHome = homePath('AppData', 'Local', 'nvm');
        ensureDir(nvmHome);
        if (isDryRun()) {
            log(`Would prepare NVM for Windows directory -> ${nvmHome}`);
        } else {
            console.log(`Prepared NVM for Windows directory -> ${nvmHome}`);
        }
        return;
    }

    ensureDir(homePath('.nvm'));
}

async function installTmuxConfig() {
    if (await copyFileWithPrompt(
        path.join(REPO_ROOT, 'tools/tmux.conf'),
        homePath('.tmux.conf'),
        '.tmux.conf'
    )) {
        dryRunExec(`tmux source-file "${homePath('.tmux.conf')}"`);
        if (!isDryRun()) {
            shell.exec(`tmux source-file "${homePath('.tmux.conf')}"`);
        }
    }
}

async function installWeztermConfig() {
    await copyFileWithPrompt(
        path.join(REPO_ROOT, 'tools/wezterm.lua'),
        homePath('.config', 'wezterm', 'wezterm.lua'),
        'wezterm.lua'
    );
}

async function installRexConfig() {
    ensureDir(homePath('.config', 'rex'));
    await copyFileWithPrompt(
        path.join(REPO_ROOT, 'tools/rex-init.lua'),
        homePath('.config', 'rex', 'init.lua'),
        'rex init.lua'
    );

    const themePath = homePath('.config', 'rex', 'themes', 'cursor-dark');
    ensureDir(path.dirname(themePath));
    const themeInstalled = await copyFileWithPrompt(
        path.join(REPO_ROOT, 'tools/rex-theme-cursor-dark'),
        themePath,
        'rex Cursor Dark theme'
    );
    if (!themeInstalled) {
        return;
    }

    const rexActions = [
        `client.theme.import path="${themePath}"`,
        'client.setting.terminal.typography.font value=Monaco',
        'client.setting.terminal.typography.size value=13'
    ];
    const applied = rexActions.every(action => shell.exec(`rex do ${action}`, { silent: true }).code === 0);
    if (!applied && !isDryRun()) {
        console.log('Rex theme and font were not applied. Open Rex, turn on Settings > General > Remote Control, then rerun.');
    }
}

async function installLfConfig() {
    ensureDir(homePath('.config', 'lf'));
    await copyFileWithPrompt(
        path.join(REPO_ROOT, 'tools/lfrc'),
        homePath('.config', 'lf', 'lfrc'),
        'lfrc'
    );
}

async function installHintsConfig() {
    ensureDir(homePath('.config', 'shell'));
    await copyFileWithPrompt(
        path.join(REPO_ROOT, 'tools/hints.md'),
        homePath('.config', 'shell', 'hints.md'),
        'hints.md'
    );
}

async function installPstash() {
    const target = homePath('.local', 'bin', 'pstash');
    if (await copyFileWithPrompt(path.join(REPO_ROOT, 'tools/pstash'), target, 'pstash')) {
        dryRunExec(`chmod +x "${target}"`);
        if (!isDryRun()) {
            shell.exec(`chmod +x "${target}"`);
        }
    }
}

async function installVimConfig() {
    if (await copyFileWithPrompt(
        path.join(REPO_ROOT, 'tools/vimrc'),
        homePath('.vimrc'),
        '.vimrc'
    )) {
        ensureDir(homePath('.vim', 'autoload'));
        dryRunExec(`curl vim-plug -> ${homePath('.vim', 'autoload', 'plug.vim')}`);
        if (!isDryRun()) {
            shell.exec(`curl -fsSLo "${homePath('.vim', 'autoload', 'plug.vim')}" https://raw.githubusercontent.com/junegunn/vim-plug/master/plug.vim`);
        }
        dryRunExec(`vim +PlugInstall`);
        if (!isDryRun()) {
            shell.exec(`vim -es -u "${homePath('.vimrc')}" -i NONE -c 'silent! PlugInstall --sync' -c qa`);
        }
    }
}

async function installNeovimConfig() {
    await copyFileWithPrompt(
        path.join(REPO_ROOT, 'tools', 'nvim', 'init.lua'),
        getNeovimConfigPath(),
        'Neovim config'
    );
}

async function installThemeExtension(cliName, extension) {
    if (!extension) {
        return;
    }
    const check = shell.execCapture(`command -v ${cliName} >/dev/null 2>&1 && echo found`);
    if (check.code !== 0 || check.stdout.trim() !== 'found') {
        console.log(`Skipped theme extension for ${cliName}: command not found`);
        return;
    }
    dryRunExec(`${cliName} --install-extension ${extension}`);
    if (!isDryRun()) {
        const result = shell.exec(`${cliName} --install-extension ${extension}`);
        if (result.code !== 0) {
            console.error(`Failed to install theme extension for ${cliName}`);
        }
    }
}

async function installEditorSettings(seedName, targetPath, cliName, extension, label) {
    const installed = await copyFileWithPrompt(
        path.join(REPO_ROOT, 'tools', seedName),
        targetPath,
        label
    );
    if (installed) {
        await installThemeExtension(cliName, extension);
    }
}

async function installVSCodeSettings() {
    await installEditorSettings(
        'vscode-settings.json',
        getVSCodeSettingsPath(),
        'code',
        'hkeric.theme-anysphere',
        'vscode settings'
    );
}

async function installCursorSettings() {
    await installEditorSettings(
        'cursor-settings.json',
        getCursorSettingsPath(),
        'cursor',
        null,
        'cursor settings'
    );
}

async function install_config() {
    const response = await prompt([
        {
            type: 'checkbox',
            name: 'config',
            message: promptMessage('Unselect any config files to skip'),
            choices: getConfigChoices()
        }
    ]);

    for (const item of response.config) {
        if (item === 'gitignore') {
            await installGitignore();
        }

        if (item === 'zshrc') {
            await installMacShellConfig();
        }

        if (item === 'powershell profile') {
            await installWindowsShellConfig();
        }

        if (item === 'nvm') {
            await installNvmConfig();
        }

        if (item === 'tmux.conf') {
            await installTmuxConfig();
        }

        if (item === 'lf') {
            await installLfConfig();
        }

        if (item === 'hints') {
            await installHintsConfig();
        }

        if (item === 'pstash') {
            await installPstash();
        }

        if (item === 'vimrc') {
            await installVimConfig();
        }

        if (item === 'neovim config') {
            await installNeovimConfig();
        }

        if (item === 'wezterm config') {
            await installWeztermConfig();
        }

        if (item === 'rex config') {
            await installRexConfig();
        }

        if (item === 'vscode settings') {
            await installVSCodeSettings();
        }

        if (item === 'cursor settings') {
            await installCursorSettings();
        }
    }
}

function listDirNames(dirPath) {
    if (!fs.existsSync(dirPath)) {
        return [];
    }
    return fs.readdirSync(dirPath, { withFileTypes: true })
        .filter((entry) => entry.isDirectory())
        .map((entry) => entry.name);
}

// agents/skills/ is copied to every agent, so a skill name present in both the
// shared dir and an agent-specific dir means one copy silently overwrites the
// other.
function warnOnSkillNameCollisions(agent, targetSegments) {
    const shared = listDirNames(path.join(REPO_ROOT, 'agents', 'skills'));
    const specific = listDirNames(path.join(REPO_ROOT, 'agents', agent, 'skills'));
    const collisions = shared.filter((name) => specific.includes(name));

    for (const name of collisions) {
        const target = [...targetSegments, name].join('/');
        console.warn(`\nWarning: skill "${name}" exists in both agents/skills/ and agents/${agent}/skills/.`);
        console.warn(`Both install to ${displayHome(`${target}/`)} - one will overwrite the other.`);
        console.warn(`Keep the skill in exactly one location.\n`);
    }
}

async function install_agent_templates() {
    await copyDirContentsWithPrompt(
        path.join(REPO_ROOT, 'agents', 'templates'),
        getAgentTemplatesPath(),
        'agent templates'
    );
}

async function install_agents() {
    const response = await prompt([
        {
            type: 'checkbox',
            name: 'agents',
            message: promptMessage('Unselect any AI agent starter files to skip'),
            choices: getAgentChoices()
        }
    ]);

    if (response.agents.length === 0) {
        console.log('No AI agent starter files selected.');
        return;
    }

    const agentInstallPaths = getAgentInstallPaths();

    await install_agent_templates();

    for (const agent of response.agents) {
        const config = agentInstallPaths[agent];
        if (!config) {
            continue;
        }

        const skillsTarget = config.paths
            .filter((entry) => entry.source[0] === 'agents' && entry.source[1] === agent && entry.source[2] === 'skills')
            .map((entry) => entry.target)[0];

        if (skillsTarget) {
            warnOnSkillNameCollisions(agent, skillsTarget);
        }

        for (const entry of config.paths) {
            if (entry.platforms && !entry.platforms.includes(isWindows ? 'win32' : 'darwin')) {
                continue;
            }
            const source = path.join(REPO_ROOT, ...entry.source);
            const target = homePath(...entry.target);

            if (entry.type === 'dir') {
                await copyDirContentsWithPrompt(source, target, entry.label, entry.skip);
            } else if (entry.type === 'merge-json') {
                await mergeFileWithPrompt(source, target, entry.label, 'json');
            } else if (entry.type === 'merge-toml') {
                await mergeFileWithPrompt(source, target, entry.label, 'toml');
            } else if (await copyFileWithPrompt(source, target, entry.label) && entry.executable) {
                dryRunExec(`chmod +x "${target}"`);
                if (!isDryRun()) {
                    shell.exec(`chmod +x "${target}"`);
                }
            }
        }
    }
}

async function install_devtools() {
    const response = await prompt([
        {
            type: 'checkbox',
            name: 'config',
            message: promptMessage('Unselect any devtools to skip'),
            choices: getDevtoolChoices()
        }
    ]);

    const helpers = { copyFileWithPrompt };

    if (isWindows) {
        await installWingetDevtools(response.config, helpers);
        return;
    }

    await installBrewDevtools(response.config, helpers);
}

async function install_apps() {
    if (isWindows) {
        console.log('App installation is only available on macOS in this installer.');
        return;
    }

    const response = await prompt([
        {
            type: 'checkbox',
            name: 'config',
            message: promptMessage('Unselect any apps to skip'),
            // Hypervisors, Docker, and API clients are opt-in so `--all` never
            // queues multi-GB downloads without an explicit selection.
            choices: [
                { name: 'virtualbox', value: 'virtualbox', checked: false },
                { name: 'vagrant', value: 'vagrant', checked: false },
                { name: 'docker desktop (engine + compose)', value: 'docker desktop', checked: false },
                { name: 'slack', value: 'slack', checked: true },
                { name: 'atom', value: 'atom', checked: false },
                { name: 'vscode', value: 'vscode', checked: true },
                { name: 'sublime text', value: 'sublime text', checked: false },
                { name: 'sequel pro', value: 'sequel pro', checked: true },
                { name: 'beekeeper studio', value: 'beekeeper studio', checked: false },
                { name: 'postman', value: 'postman', checked: false },
                { name: 'cyberduck', value: 'cyberduck', checked: true },
                { name: 'spotify', value: 'spotify', checked: true },
                { name: 'android studio', value: 'android studio', checked: false },
                { name: 'google chrome', value: 'google chrome', checked: true },
                { name: 'firefox', value: 'firefox', checked: true },
                { name: 'brave', value: 'brave', checked: false },
                { name: 'mark text', value: 'mark text', checked: false },
                { name: 'wezterm', value: 'wezterm', checked: false },
                { name: 'iterm2', value: 'iterm2', checked: false }
            ]
        }
    ]);

    await installSelectedApps(response.config);
}
