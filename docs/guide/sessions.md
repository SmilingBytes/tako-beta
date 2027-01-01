# Sessions

Your agents' own terminals, as many as nine at once. Open it with Ctrl+4. [All screens](README.md).

![Sessions](../screenshots/sessions.png)

Every agent at work stands on one line at the top, grouped by task, in the order they work. Click one and its
session opens beside the others: up to nine at once, from any task or project.

![Press v to add an agent, and w to watch all of them](../clips/sessions.webp)

The three icons at the top right change what all of them show:

- **Watch** (the eye) reads the session as a page. Nothing you press reaches the agent.
- **Attach** (the hand) is the agent's own terminal. `i` types to it, and **Ctrl+Space** gives the keys back to Tako.
- **Terminal** (the prompt) is a shell of your own in the agent's folder.

A **finished** session opens the same way, and you can attach to it to read it: its terminal is there as it ended,
nothing runs and nothing is sent. Only **Resume** starts the agent again. Scrolling stays in the view you are in.

| Key | With the mouse | Does |
| --- | --- | --- |
| h l, Enter | Click an agent | Pick an agent on the line, and show it beside the others |
| v | **Add** | Search for any agent, running or finished, and add it |
| p, o | Drag it onto a pane | Put it in the focused pane's place, or show only this one |
| T | Click the task's name | Show every agent of the task |
| 1 to 9 | Click a pane | Go to that pane |
| < > | Drag its title | Move the pane |
| Ctrl+arrows, = | Drag a border, double-click it | Resize, or the same size for all |
| L | The four layout icons | Tiles, main and side, rows, columns |
| Z | Double-click its title | Zoom one session. h l go on to the next |
| M | The screen icon | Zen: only the session, over the whole window. Esc goes back |
| w, t, S | The three icons | Watch, attach or terminal, for all |
| m | Shift-click an icon | The next view, for this pane only |
| Ctrl+U, Ctrl+D, / | Wheel, the magnifier | Scroll, search |
| s, r, R | ••• on a zoomed session | Stop, resume or restart |
| q | × | Take it off the screen. The agent keeps working |

**Space** shows all of these keys on the page itself.

## Watch mode

![Watch mode](../screenshots/sessions-watch.png)

Watch reads the same for every agent CLI. A stage starts with a blue card: what it is for, what the stage before
passed on, and the prompt templates it was put together from (click one to read it). Messages between agents are
bubbles in their colours, your own words stand on the right, and each file, command and failure has its own line.

`f` picks what shows, as many kinds as you like, on every page at once. **1** to **4** take a ready-made choice:
the conversation, the work, only failures, or everything.

| Key | Does |
| --- | --- |
| f | Choose what shows |
| [ ] | The part before or after: a stage, a message, a failure |
| g g, G | The first and the newest entry |
| z, Enter | Open an entry, or fold it |
| e | The next failure |
| /, y | Search, copy the entry |
| n | Answer the agent's question |
| F | Follow what is new, or pause |
