# Agents

Your team, shared by every project. Open it with Ctrl+8. [All screens](README.md).

Lead, Writer, Analyst, Developer, Tester and Reviewer come with Tako. The Writer and the Analyst are **Task
assistants**: they write tasks and are never put on one. You can add agents of your own.

## Team structure

![Team structure](../screenshots/agents-org-chart.png)

Tako is at the top. An agent stands by its rank, the lower the higher up, and reports to the nearest one above it
with its role, else to the lead. A light runs down the arm of an agent that is working. Click an agent in the
chart, the list or the sidebar to open its details, and **Agents** to come back.

## An agent's page

![An agent](../screenshots/agents.png)

| Section | What you set |
| --- | --- |
| Profile | Name, title, role, colour and rank |
| Model and CLI | The AI tool it runs on, and a model and effort for each [profile](workflows.md#three-graphs-one-per-profile) |
| Rules | What it should always do. Sent when it starts |
| Permissions | Whether it may message you. Other limits are its AI tool's own |
| Work | Its sessions and tasks |

For each role a task needs, Tako picks the agent with a free session; with several, the one with the lowest
rank, and at the same rank yours before a built-in one. When no agent has the role, the task stops and asks you.

## Avatars

Press `p`, or click the picture. There are twenty characters, each drawn in the agent's colour, or upload your own
picture with `u`.

![Choose an avatar](../screenshots/agents-avatars.png)

## Keys

| Key | Does |
| --- | --- |
| h j k l, Enter | In Team structure: move along it, open the agent |
| n, e | Add an agent, edit it |
| 1 to 5 | Its sections: profile, model and CLI, rules, permissions, work |
| m | Into the models and efforts: arrows move, h l change a cell, Enter lists the models, Backspace goes back to Auto |
| p | Pick an avatar, or upload a picture |
| [ ] | Fewer or more sessions at once |
| - + | Its rank: the lower one is picked first and stands higher on the chart |
| o t w | On the Writer and the Analyst: the profile it runs on, and its two texts |
| d | Disable it, so it gets no new work |
| b | Reset a built-in agent |
