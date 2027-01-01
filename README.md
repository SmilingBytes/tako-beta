<h1 align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/images/tako-on-dark.svg">
    <img src="docs/images/tako-on-light.svg" alt="Tako beta" width="340">
  </picture>
</h1>

<p align="center">
  <b>Your own AI dev team on the desktop.</b><br>
  Assign tasks, orchestrate coding agents, automate workflows,<br>
  and deliver reviewed, tested code — with you in control.
</p>

<p align="center">
  <img src="docs/images/banner.png" alt="Tako: your AI dev team on the desktop">
</p>

<p align="center">
  <a href="#install">Install</a> ·
  <a href="#set-up">Set up</a> ·
  <a href="#use-it">Use it</a> ·
  <a href="docs/guide/README.md">User guide</a> ·
  <a href="https://smilingbytes.github.io/tako-beta/">Try it in your browser</a>
</p>

## Install

This beta is by invitation. Put the token from yours in place of `your-token`.

**Linux and macOS,** in a terminal:

```sh
curl -fsSL https://raw.githubusercontent.com/smilingbytes/tako-beta/HEAD/install.sh | TAKO_TOKEN=your-token sh
```

**Windows,** in PowerShell:

```powershell
$env:TAKO_TOKEN = "your-token"; irm https://raw.githubusercontent.com/smilingbytes/tako-beta/HEAD/install.ps1 | iex
```

You also need [Git](https://git-scm.com) and one AI tool, installed and signed in: Claude Code, Codex, Gemini CLI,
OpenCode, omp or pi.

<details>
<summary>Which computers it runs on, updates and your token</summary>

- **Linux:** 64-bit Intel or AMD, glibc 2.35 or newer (Ubuntu 22.04, Debian 12 and later) and a Vulkan driver.
- **macOS:** 11 or newer, Apple silicon or Intel.
- **Windows:** 10 or 11.
- **Updates:** Tako installs them by itself when no agent works. **Settings › Updates** turns that off.
- **Your token:** keep it to yourself, and don't put `TAKO_TOKEN` in your shell's settings. Tako uses that name for
  its agents.
- **Releases:** the files there are locked, so use the command.
  [What is new](https://github.com/smilingbytes/tako-beta/releases) is there too.

</details>

## Set up

Open **Tako**. The setup runs once and has two steps.

![The setup: how agents work, then where they work](docs/clips/setup.webp)

1. **How agents work:** pick your AI tool. The other two choices are fine as they are.
2. **Where agents work:** pick your project folder, then press **Save project**.

To check your AI tool, press **Test** in **Settings › Agent CLIs**.

## Use it

### 1. Say what you want

Press **Ctrl+N**, write it in a line or two, and press **Ctrl+Enter**.

![A new task: one line, and the Writer starts on it](docs/clips/task.webp)

### 2. Watch your team work

Agents plan, build, test and review by themselves. You can close the window: they keep going.

![The dashboard: who works on what, and what waits for you](docs/clips/dashboard.webp)

### 3. Approve

Questions and merges wait in **Needs you**. Press **d** to read the changes and **a** to merge.

![Needs you: read the changes, then merge](docs/clips/approve.webp)

On a Mac, press **Cmd** in place of **Ctrl**.

## Good to know

- **Start small:** try one small task in a repo you have a copy of. Tako has had little testing with real AI tools.
- **Agents run as you,** without a sandbox. Your project's tests run on your computer before you approve a merge.
- **AI tools use your own accounts** and may cost money.
- **The clips show sample work:** a made-up shop, and a script in place of the AI tool.

## Help

- **[User guide](docs/guide/README.md):** every screen, with pictures. New here? Start with
  [Getting started](docs/guide/getting-started.md).
- **[Report a problem](https://github.com/smilingbytes/tako-beta/issues):** say what you did and what happened, with
  your system and Tako's version. Issues are public, so leave out your token and your code.

<details>
<summary>Remove Tako</summary>

- **Linux:** `~/.local/lib/tako/install.sh --uninstall`
- **macOS:** quit Tako and move it from Applications to the Trash.
- **Windows:** **Settings › Apps › Installed apps › Tako › Uninstall**.

Your tasks and settings stay until you delete them: `~/.local/share/tako` on Linux,
`~/Library/Application Support/Tako` on a Mac and `%LOCALAPPDATA%\Tako` on Windows.

</details>
