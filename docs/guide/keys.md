# Keys and moving around

Everything works with the mouse and with the keyboard. These are the keys of the Vim preset, the default.
On a Mac, press Cmd in place of Ctrl, except with G, U, D, H, J, K, L and Space. [All screens](README.md).

## Find a key

Press **Space**. It shows the keys of this screen, then those that work everywhere.

![Space shows the keys](../screenshots/keys.png)

**Settings › Keybindings** lists every key, changes them and has a [Mac preset](settings.md#keybindings).

## Find anything

Press **Ctrl+P** and type: a screen, a task, an agent or a command.

![The command palette](../screenshots/palette.png)

## Everywhere

| Key | Does |
| --- | --- |
| j k h l | Move |
| 0, $ | First, last |
| Enter, Esc | Open, go back |
| a | Yes, or start |
| x | No, or remove (asks first when work would be lost) |
| n | Something new, or write an answer |
| Ctrl+H J K L | Move between the parts of the window |
| Ctrl+B | Make the sidebar smaller, or hide it |
| Ctrl+G | Write the text field in your own editor (`$EDITOR`) |
| Ctrl+Shift+A | Show or hide archived items |
| Ctrl+1 to Ctrl+8, Ctrl+, | [Go to a screen](README.md#screens) |
| Ctrl+N | [A new task](new-task.md) |

With the mouse, click to select and click again to open. Drag over any text to copy it.

## On your desktop

- **Notifications:** Tako tells you when something needs you or a task is done. The app icon shows how
  many items wait.
- **Links:** `tako://task/SHOP-12` opens a task, `tako://needs` opens Needs you and `tako://new` starts a
  new task.
- **In the background:** close the window and the agents keep working. The daemon, `takod`, runs them. To
  stop it, and them, run `tako daemon stop`.
