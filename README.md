<h1>
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/images/tako-on-dark.svg">
    <img src="docs/images/tako-on-light.svg" alt="Tako beta" width="340">
  </picture>
</h1>

![Tako: your AI dev team on the desktop](docs/images/banner.png)

**Your own AI dev team on the desktop. Assign tasks, orchestrate coding agents, automate workflows, and deliver
reviewed, tested code — with you in control.**

![The dashboard, moving: who works on what, and what waits for you](docs/clips/dashboard.webp)

**[Try Tako in your browser](https://smilingbytes.github.io/tako-beta/).** Nothing to install: watch the agents of a made-up
shop, answer their questions and approve a merge.

This beta is by invitation. You need the token that came with yours. Please keep it to yourself.

## Install

You need [Git](https://git-scm.com) and one of these, installed and signed in: Claude Code, Codex, Gemini CLI,
OpenCode, omp or pi. In both commands, put your token in place of `your-token`.

**Linux and macOS,** in a terminal:

```sh
curl -fsSL https://raw.githubusercontent.com/smilingbytes/tako-beta/HEAD/install.sh | TAKO_TOKEN=your-token sh
```

**Windows,** in PowerShell:

```powershell
$env:TAKO_TOKEN = "your-token"; irm https://raw.githubusercontent.com/smilingbytes/tako-beta/HEAD/install.ps1 | iex
```

It installs for your own user, without root or an administrator. Run it again to update. Don't keep `TAKO_TOKEN` in
your shell's settings: Tako uses that name for its agents.

| System | Needs |
| --- | --- |
| Linux | A 64-bit Intel or AMD computer, glibc 2.35 or newer (Ubuntu 22.04, Debian 12 and later) and a Vulkan driver |
| macOS | macOS 11 or newer, Apple silicon or Intel |
| Windows | Windows 10 or 11 |

The files on [Releases](https://github.com/smilingbytes/tako-beta/releases) are locked, so downloading them by hand
doesn't help. What is new and what doesn't work yet is there too.

## Your first task

1. Open **Tako**. Choose your agent CLI, how many tokens it may use and when Tako asks you.
2. Choose your project folder: a git repo, or a folder that holds some. Start with one you have a copy of.
3. In **Settings › Agent CLIs**, press **Test**. It runs a short real session and says what is wrong.
4. Press **Ctrl+N**, say what you want in a line or two, and send it with **Ctrl+Enter**
   (**Cmd+Enter** on a Mac).
5. Watch on the **Dashboard**. Everything that waits for you is in **Needs you**.

[Getting started](docs/guide/getting-started.md) shows each step with pictures.

**Sit beside your agents.** See up to nine of their terminals at once, and type to any of them.

![Adding Claude Code sessions side by side](docs/clips/sessions.webp)

**See how they work together.** Agents ask each other, and Activity shows it as it happens.

![A question flies from the developer to the lead](docs/clips/activity.webp)

**Say yes or no in one place.** A merge is tried on a copy first, and your tests run there.

![Needs you: a merge, checked and waiting for a yes](docs/screenshots/needs-you.png)

The pictures and clips show sample work: a made-up shop, and a script in place of the AI tool.

## User guide

**[Every screen](docs/guide/README.md)**, what it is for and how to use it, with pictures.

- **Start:** [Getting started](docs/guide/getting-started.md), [Keys](docs/guide/keys.md)
- **Every day:** [Dashboard](docs/guide/dashboard.md), [A new task](docs/guide/new-task.md),
  [Tasks](docs/guide/tasks.md), [A task's page](docs/guide/task-page.md), [Needs you](docs/guide/needs-you.md),
  [Sessions](docs/guide/sessions.md), [Activity and usage](docs/guide/activity.md)
- **Set up:** [Projects](docs/guide/projects.md), [Agents](docs/guide/agents.md), [Settings](docs/guide/settings.md)
- **In depth:** [Configuration](docs/guide/configuration.md), [Workflows](docs/guide/workflows.md),
  [Command line](docs/guide/cli.md)

## Report a problem

Open an [issue](https://github.com/smilingbytes/tako-beta/issues). Say what you did, what you expected and what
happened, with your system, your agent CLI and the version in the bottom right corner of Tako. Issues are public:
leave out your token, your code and anything else private.

## Remove it

- **Linux:** `~/.local/lib/tako/install.sh --uninstall`
- **macOS:** quit Tako and move it from Applications to the Trash.
- **Windows:** **Settings › Apps › Installed apps › Tako › Uninstall**.

Your tasks and settings stay until you delete them: `~/.local/share/tako` on Linux, `~/Library/Application
Support/Tako` on a Mac and `%LOCALAPPDATA%\Tako` on Windows.
