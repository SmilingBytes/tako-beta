# Configuring Tako

Set everything in the app: in **Settings** (Ctrl+, or Cmd+, on a Mac), **Projects** and **Agents**. A change
applies at once. To set the same values from a terminal, see [the command line](cli.md#settings).

## Where a value comes from

Some settings can be set at more than one level. The nearest one wins:

**global settings › project › type of task › task**

Under each such setting Tako says where its value comes from, like "Balanced, from Shop". One set right there
says so. **Auto** takes the one above, and is where every project, type of task and task starts. Global
settings have nothing above them, so they have no Auto.

## When Tako asks you

![Settings: Automation](../screenshots/settings-automation.png)

**Settings › Automation** has three levels. A project can have its own (**Projects › Config**), and so
can a repo (**Asks you** on its card), a type of task and a task (`A` on its page). They all start on Auto. The
nearest wins: the task, its type, its repo, the project, then the global settings. When a task's repos differ,
the one that asks you most often counts.

| Level | New task | Plan | Merge |
| --- | --- | --- | --- |
| Only when stuck | Starts | Goes on | Merges if the checks pass |
| Before merge (the default) | Starts | Goes on | Asks you |
| At every step | Asks you | Asks you | Asks you |

Questions, permission prompts and problems always reach you. So does a merge that nothing checked (a
check command of `none`), at every level.

Agents don't get the secrets in takod's environment: a variable whose name says it holds one (`GH_TOKEN`,
`AWS_SECRET_ACCESS_KEY`, `DB_PASSWORD`) reaches them empty. The model vendors' keys (`ANTHROPIC_API_KEY`,
`OPENAI_API_KEY`, `GEMINI_API_KEY`) pass. Name any other an agent needs in `TAKO_AGENT_ENV` when takod
starts, e.g. `TAKO_AGENT_ENV=NPM_TOKEN,GH_TOKEN`.

| Row | Default | What it does |
| --- | --- | --- |
| Review tasks from outside | on | Tasks from GitHub, GitLab, Planio and Slack wait for you, unless you trust the source |
| Tell me when a task is done | on | A system notification |
| Fix a failed merge or check by itself | 2 times | How often it goes back to the developer before you hear of it |
| Stage time limit | 2 hours | A stage that runs longer is stopped and tried again |
| Tasks running at once | 2 | Per project. The next task waits |
| Workflow stages at once | 8 | Across all projects |
| Profile for new tasks | Balanced | How thorough the workflow is, and which models and effort it uses. A project, a type of task and a task start on Auto and can have their own |

## Projects and repos

In **Projects** (Ctrl+7), `n` creates a project and `w` adds a repo to this one. Tako calls
a repo a **workspace**. Click a field on its card to change it:

| Field | What it does |
| --- | --- |
| Branch | Tasks start from it and merge into it |
| Verify | The check command. It must pass on a trial merge before Tako asks you. Left empty, Tako finds cargo, npm, pytest, go and make tests |
| About | What the Writer reads to decide which repos a task touches |

**Verify runs the task's own code on your computer, before you approve the merge.** For work you don't
trust, set it to a command that runs in a sandbox. It runs as a plain command, not through a shell.

## Agents

- **Agents** (Ctrl+8) is your team, shared by all projects. An agent has a role, an AI tool, rules and
  permissions. **Auto** runs the default AI tool: `u` in
  **Settings › Agent CLIs** picks it.
- **Model and effort** is a small grid: one of each for Economy, Balanced and Performance tasks. An Auto
  model is the AI tool's own. Auto effort is low, medium and high, where the tool has that level. A tool
  without effort levels has that part greyed out. You pick a model from the list of the agent's
  AI tool. Changing the tool sets its models and efforts back to Auto.
- **A change reaches running tasks** at their next stage. A task keeps the profile it started on.
- **Settings › Agent CLIs** has the AI tools: Claude Code, Codex, Gemini CLI, OpenCode, omp and pi. Each
  has a list of models: `+` adds one, `m` then `x` takes one off, and `t` tests them all. You can add your own
  tools too.
- **Who works:** Tako picks an agent for each role a task needs: one with a free session, then the lowest
  rank, then yours before a built-in one. When no agent has the role, the task stops and asks you.
- **The Writer and the Analyst** do Tako's own work, writing tasks and asking you first. Their page also has
  the profile they run on (Auto is the task's) and the texts they are sent.

## Prompt templates

**Settings › Prompt templates** has every text Tako types into an agent. The seven steps at the top follow a
task, from writing it to messages between agents. Each stage type and each kind of connection in a workflow
has its own text.

![Settings: Prompt templates](../screenshots/settings-templates.png)

- **Find one:** `h` and `l` pick a step, `f` searches names, descriptions and the words in the texts, and `v`
  shows only yours, or Tako's that you changed. `Enter` opens one, `Esc` goes back.
- **What it is for:** each has a purpose, and where and why to use it. Agents don't get these, so they cost no
  tokens.
- **Change one** with `e`; `Tab` goes to the next field. `r` goes back to Tako's text. An empty text is not
  sent.
- **Who gets it:** everyone, a project, one agent, or for the texts that write a task, one type of task. `w`
  goes through them.
- **Variables** stand in the text by name, and `{{` lists the ones that text can use. `p` shows it with an
  example in each.
- **Nothing is sent twice.** A session at work gets only what is new to it. `p` shows that too.
- **Take it with you:** `E` writes every text, workflow, role, stage type, task type and setting to one
  file. `tako config import` reads it on another computer.

## Task sources

Add one in **Projects › Sources**. `p` shows what it would import, and `s` or
**Sync now** brings it in without waiting for the next sync.

| Source | Imports | Sign-in |
| --- | --- | --- |
| GitHub | A repository's issues, pull requests or both | the GitHub CLI (`gh`), signed in |
| GitLab | A project's issues | the GitLab CLI (`glab`), signed in |
| Slack | A channel's messages | a token in `TAKO_SLACK_TOKEN` |
| Planio | Issues on a `*.plan.io` site | a token in `TAKO_PLANIO_TOKEN` |

If Tako doesn't see a token you set in your shell, start Tako from that shell.

**Labels** filter issues: an issue needs every one, and without labels all come in. Pull requests come in
whatever their labels.

Imported items go to **Backlog**, and the Writer turns each into a task. It waits for your yes in **Needs
you** first; **Auto-approve** on a source lets the Writer start right away. A written task then starts by
itself, unless it has a question or its autonomy asks at every step. **Workspaces** sets where a source's
tasks are worked on; by default the Writer picks.

On a public repository, first set a label filter to a label only maintainers can add. Without one, anybody
who opens an issue puts your agents to work. Labels don't hold back pull requests, so leave **Auto-approve**
off on a source that imports them there.

## Delivery

**Projects › Delivery** sets what happens around a merge. An empty row is skipped.

| Row | What it does |
| --- | --- |
| Health check | Runs in each repo after the merge. A failure blocks the task |
| Deploy command | Runs in each repo after the health check |
| Deploy environment | Given to the deploy command as `TAKO_DEPLOY_ENV` |
| Release tag | A tag on each merge commit. `{key}` is the task key |
| Target branch | The branch to merge into. Empty uses each repo's own |

## Task types and workflows

**Settings › Task types** says which workflow and profile each type of task uses, and when Tako
asks you about it. **Settings › Workflows** changes the
workflows themselves; see [Workflows](workflows.md).

## Backups

**Settings › Data and daemon** makes and restores backups (`b` makes one now). Tako removes the activity,
transcripts and automatic backups of finished work after 90 days, unless you change it.
