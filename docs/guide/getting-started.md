# Getting started

From an open Tako to a merged task, with no commands. To install Tako, see the
[README](../../README.md#install). The pictures show sample work: a made-up shop, and a script in place of
the AI tool.

## Your first task

### 1. Choose how agents work

Start Tako (from your launcher, or `tako` in a terminal). The first run opens the setup: two short steps.

![Setup, how agents work](../screenshots/first-run.png)

| Card | You choose |
| --- | --- |
| **Agent CLI** | The AI tool your agents run on. Sign in to it once in a terminal |
| **Token use** | Economy, Balanced or Performance. Balanced is the default |
| **When Tako asks you** | Only when stuck, before each merge (the default) or at every step |

Use `h` and `l` for the card, `j` and `k` for the choice, then Enter. A tool that isn't installed yet shows
its install page, and appears here by itself once it is there. You can change all three later in Settings.

### 2. Choose your project folder

![Setup, where agents work](../screenshots/setup-project.png)

Press Ctrl+O to choose the folder, or type it. The folder's name becomes the project's name.

| The folder | You get |
| --- | --- |
| Is a git repo | A project with one workspace |
| Holds git repos, such as `api` and `web` | A project with a workspace for each. Folders without git are left out |
| Has no git, and neither do the folders directly inside it | A message to choose another one |

Tako fills in each workspace's name, short code, branch and check command. Open one to change it, remove
the ones you don't want, or **Add** a repo from elsewhere. Then press **Ctrl+Enter** to save. Nothing is
made before that.

The **check command** (such as `cargo test` or `npm test`) must pass before a merge. It runs the task's
own code on your computer, before you approve the merge.

Once saved, the **Dashboard** opens, with your agents ready for their first task. Until then only
**Projects**, **Agents** and **Settings** open beside the setup. Press Alt+1 to go back to the first step.
If you close Tako halfway, the setup is where you left it.

### 3. Say what you want

Press **Ctrl+N**, type the task in your own words and press **Ctrl+Enter** (Cmd+Enter on a Mac):

> Add CSV export to the orders page: a button that downloads the day as a file.

The Writer, one of the agents, turns it into a short task with a goal and acceptance criteria, and asks
you when something is missing. Then work starts by itself. Turn on **Ask me first** to go through the goal
before that.

### 4. Watch, or do something else

The **Dashboard** shows what runs and what needs you. Open a task with Enter and press `2` to see its
steps:

![A task's Progress](../screenshots/task-detail.png)

You can close the window. The agents keep working, and Tako notifies you when it needs you.

### 5. Answer in Needs you

Questions, permission prompts, problems and merges all wait in **Needs you** (Ctrl+2).

![Needs you](../screenshots/needs-you.png)

When the work is done, Tako tries the merge on a copy, runs the check command and asks you:

| Key | Does |
| --- | --- |
| `d` | Read the changes |
| `a` | Merge. Your branch moves and the task is **Done** |
| `c` | Ask for changes, with a note to the developer |
| `x` | Reject. Nothing is merged and the task is archived |

If the merge clashes or the check fails, the work goes back to the developer by itself, up to twice.
After that you get a **Problem**, with what went wrong and what you can do.

## A project with a backend and a frontend

One task can change several repos. They are merged only when all of them are ready.

1. **Add the second repo.** If both are in one folder, choose that folder when you create the project and
   both are there. Else open **Projects** (Ctrl+7), press `w` and pick the folder. Give each repo
   its check command, such as `cargo test` and `npm test`.
2. **Fill in About** for each, such as "Rust API that serves the orders". The Writer reads it to
   decide which repos a task touches.
3. **Create the task** as before. The Writer picks the repos, or you pick them under **More**.

![Projects](../screenshots/projects.png)

Each repo goes through the steps on its own, side by side. If the backend's tests fail, only the backend
goes back to Build.

## Make it yours

Everything works without these. Change them when you need to.

| To | Go to |
| --- | --- |
| Add an agent, or change its tool, model or rules | **Agents** (Ctrl+8) |
| Choose when Tako asks you | **Settings › Automation** |
| Change the steps of a task | **Settings › Workflows**, see [Workflows](workflows.md) |
| Deploy or tag a release after a merge | **Projects › Delivery** |
| Bring in issues from GitHub, GitLab or Planio, or Slack messages | **Projects › Sources** |

[Configuration](configuration.md) explains each one.

## Words you will see

| Word | Meaning |
| --- | --- |
| **Project** | The product you work on, with a short key (`SHOP`) that names its tasks (`SHOP-12`) |
| **Workspace** | One git repo in a project |
| **Agent** | An AI worker with one job, such as Developer or Tester |
| **Workflow** | The stages a task goes through, such as Plan, Build, Test and Review |
| **Profile** | Economy, Balanced or Performance: how thorough the workflow is, and which models it uses |
| **Session** | An agent's terminal for one task |
| **Delivery** | The end of a task: trial merge, your approval, merge and, if you set them, deploy and tag |
