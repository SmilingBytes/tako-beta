# Projects

Your repos, where tasks come from and what happens after a merge. Open it with Ctrl+7. [All screens](README.md).

![Projects](../screenshots/projects.png)

## Its tabs

| Tab | What it holds |
| --- | --- |
| Overview | The name, the key that starts each task's number, and a card for each repo |
| Sources | [Where tasks come from](configuration.md#task-sources): GitHub, GitLab, Planio or Slack |
| Delivery | [What happens around a merge](configuration.md#delivery): health check, deploy, release tag |
| Config | The profile of new tasks, and when Tako asks you |

## Create a project

![Where agents work](../screenshots/setup-project.png)

A project is a git repo, or a folder that holds some: each repo directly inside becomes a workspace. The
first run asks for the folder ([Getting started](getting-started.md)); later, press Space O, or `n` in
Projects: the folder picker opens at once. Tako fills in the rest from the folder, and nothing is made
until you save.

| Key | Does |
| --- | --- |
| Tab | Next field |
| Ctrl+O | Choose the folder |
| Ctrl+Enter | Save the project |
| Alt+1, Alt+2 | The first and second step, in the first setup |
| Esc | Leave it. What you typed is still there next time |

## Add a repo

Press `w`, choose the folder and save. Empty fields are filled in from the repo.

![Add a workspace](../screenshots/add-workspace.png)

Click a field on a repo's card to change it. [Configuration](configuration.md#projects-and-repos) explains each.

## Keys

| Key | Does |
| --- | --- |
| t | Next tab: Overview, Sources, Delivery, Config |
| n | Create a project (on Sources: add a source) |
| w | Add a repo |
| e | Edit the name and, until the first task, the key |
| + - | More or fewer tasks at once |
| h l | On Config: the profile of new tasks, and when Tako asks you |
| x | Archive it. Your folders and branches stay |
| v | The check command |
| p, s | On Sources: what it would import, and sync it now |
