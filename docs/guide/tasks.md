# Tasks

All your tasks, on a board or in a list. Open it with Ctrl+3. [All screens](README.md).

![Tasks board](../screenshots/tasks.png)

## The columns

| Column | What is in it |
| --- | --- |
| Backlog | Not started, or still being written |
| Queued | Starts by itself when there is room, or when the task it waits for is done |
| Running | Agents are at work |
| Needs you | It can't go on without you. The card says why |
| Done | Merged, or finished with nothing to merge |

A card shows the task's key, priority and repos, how far each repo is, and who is on it. The colours follow your
[theme](settings.md#themes):

![The board in Tako Light](../screenshots/tasks-light.png)

## How to use it

- **Start a task:** select it and press `a`, or drag it to **Queued**.
- **Change the order:** `J` and `K` move it in the queue, and `=` and `-` change its priority. The most urgent one
  starts first.
- **Find one:** `/` filters by key, title or note.

| Key | Does |
| --- | --- |
| h j k l, Enter | Move, open the task |
| a, b | Start it, or put it back in the backlog |
| J K | Later or earlier in the queue |
| = - | Raise or lower the priority |
| t, w, S | Attach to its agents, watch them, open its terminals |
| v, / | Board or list, filter |
| x | Archive it |
| A | Show only active tasks, or all |
| o | In the list: sort it |
