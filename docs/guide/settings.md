# Settings

Open it with Ctrl+,. Every change applies at once, except in workflows. [All screens](README.md).

Press the key of a section, or click it. A setting with several values shows three at a time; click a value or an
arrow, turn the mouse wheel over it, or press `h` and `l`.

| Key | Section |
| --- | --- |
| 1 | [General](#general) |
| 2 | [Automation](#automation) |
| 3 | [Sessions](#sessions) |
| 4 | [Keybindings](#keybindings) |
| 5 | [Themes](#themes) |
| 6 | [Data and daemon](#data-and-daemon) |
| U | [Updates](#updates) |
| 7 | [Task types](#task-types) |
| 8 | [Workflows](#workflows) |
| 9 | [Prompt templates](#prompt-templates) |
| C | [Agent CLIs](#agent-clis) |

`r` puts the selected setting back to its default, and `/` finds one on the page.

## General

Fonts, size (8 to 24, for the whole window), the glass effect, and whether Tako opens at login.

![General](../screenshots/settings-general.png)

## Automation

[When Tako asks you](configuration.md#when-tako-asks-you), and how much runs at once. `g` changes between all
projects and this one.

![Automation](../screenshots/settings-automation.png)

## Sessions

How sessions come back after a restart, and when Tako calls one failed.

![Sessions](../screenshots/settings-sessions.png)

## Keybindings

Every key. `/` finds one by name, and `?` by pressing it. `n` adds a key to an action, and `p` changes between the
Vim and the Mac preset.

![Keybindings](../screenshots/settings-keybindings.png)

## Themes

Click a theme, or press Enter on it. `s` follows your system's light and dark, and `c` picks the accent colour.

![Themes](../screenshots/settings-themes.png)

## Data and daemon

How takod, the part that runs your agents, is doing. `b` makes a backup, `e` exports your settings and `T` restarts
takod. Old activity is kept for 90 days unless you change it.

![Data and daemon](../screenshots/settings-data.png)

## Updates

New versions of Tako come from its GitHub page. Tako looks for one when it starts and every 6 hours, tells you on the
Dashboard and in Settings, and gets it in the background. It installs it when no agent works and you haven't used
Tako for 10 minutes. The window closes and opens again, and your sessions come back as they were.

![Updates](../screenshots/settings-updates.png)

| Key | Does |
| --- | --- |
| u | Update now, where the news shows. When agents work, Tako asks whether to wait for them |
| i | Ignore this version; the next one shows up again |
| Space | Automatic updates on or off. Off, Tako only tells you and waits for your click |
| c | Look for a new version now |
| t | Change the invite token |

Tako installs only what its maker signed, and backs your data up first. When a new version doesn't start, the old
one comes back with your data as it was. A Tako from a `.deb` package, or one you built yourself, only tells you
about a new version: update it the way you installed it.

## Task types

Which [workflow](workflows.md) and profile each type of task uses, and when Tako asks you about it. `n` makes a type
of your own.

![Task types](../screenshots/settings-task-types.png)

## Workflows

![Workflows](../screenshots/settings-workflows.png)

The page opens on your first workflow with its three profiles under each other; `j` `k` go through the rest.
What it all means is in [Workflows](workflows.md). In a workflow:

| Key | Does |
| --- | --- |
| Enter | Into the workflow, then write the template of what is selected; Esc goes back |
| Tab | From the template to the details, and back |
| c, o | Pick another template; pick the profiles a change goes to |
| h j k l | Move over stages, groups and arrows, up and down into the next profile too |
| n, e | Add a stage, add a hand-off |
| Space, then g | Mark stages, then group them (G splits a group) |
| x | Delete it |
| u, Ctrl+R | Undo, redo (Ctrl+Z and Ctrl+Shift+Z too) |
| Ctrl+Enter | Save, for you only |
| Ctrl+Shift+Enter | Publish to new tasks, saving first |
| p | The template with an example in it, or with its variables' names |
| r | Back to the default template |
| [ ] | The profile before or after |
| = | Make this profile the same as Balanced, or give it its own graph |
| t | Dry run |
| d, D | Copy the workflow, for everything or for this project |
| R | Rename it |
| X | Drop the changes since the published version |

## Prompt templates

Every text Tako types into an agent, in the order a task needs them. `e` changes one and `r` goes back to Tako's.
[More about templates](configuration.md#prompt-templates).

![Prompt templates](../screenshots/settings-templates.png)

## Agent CLIs

The AI tools Tako can run, and their models. `t` tests the selected one in a real short session and says what is
wrong, `u` makes it the default and `+` adds a model.

![Agent CLIs](../screenshots/settings-clis.png)
