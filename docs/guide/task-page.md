# A task's page

One task, from its goal to its merge. Press Enter on a task to open it. [All screens](README.md).

The ring at the top is how much of it is done, and beside it is who does what now. When the task waits for you, a
bar says for what: a question's offered answers are buttons there, and `a`, `c` and `x` answer the rest. What the
buttons leave out (rewrite, worktree, editor, cancel) is under •••.

| Key | Does |
| --- | --- |
| 1, 2, 3, 4 | Overview, Progress, Changes, Activity |
| t, w, S | Attach to its agents, watch them, open its terminals |
| A | When Tako asks you, for this task |
| P | Its profile, until it starts |
| W | Have the Writer rewrite it, until it starts |
| X | Cancel the task |

## Overview

![Overview](../screenshots/task-overview.png)

It has the goal, the acceptance criteria, the repos and agents, and the results of tests and reviews. Agents mark
each criterion they found met, and a task ends only when all are marked. You can change the list at any time:
click a box to mark it, or edit, delete and add criteria. New words start unmarked.

## Progress

![Progress](../screenshots/task-detail.png)

It has a card for each repo and one for the delivery. Pick a card to see its stages, and a stage to
see below them what happens in it.

| Key | On Progress |
| --- | --- |
| h, l | The stage before or after |
| j, k | The next card, or the one before |
| r | Retry the stage |
| R | Give it to another agent |
| > | Skip an optional stage |
| u | Resume a blocked repo |
| v | Show the stages as a line or a graph |

## Changes

![Changes](../screenshots/task-git.png)

It has every commit, with the agent that made it. j and k move over the commits, and the picked one
opens under its row. J and K go over its files, and Enter shows the changed lines.

## Activity

![Activity of a task](../screenshots/task-activity.png)

It shows who worked when, and under it everything that happened, newest first. Click a bar to go to
its stage. j and k open the entries, f goes through their kinds, and g shows the stage or commit an entry is
about.

## Attach and terminals

`t` opens the terminals of the task's agents. With more than one, you pick which:

![Pick the agents](../screenshots/attach-picker.png)

`S` opens a shell of your own in the task's copy of each repo:

![Pick the repos](../screenshots/terminals-picker.png)

Both open in [Sessions](sessions.md).
