# Needs you

Everything that waits for you, in every project, the longest wait first. Open it with Ctrl+2. [All screens](README.md).

![Needs you, with a merge selected](../screenshots/needs-you.png)

The list is on the left, and what you are deciding is on the right: for a merge, its checks and its files.

## How to answer

| Kind | a | c | x |
| --- | --- | --- | --- |
| Problem: a task is stuck | Try again | Send it back with a note | Cancel the task |
| Question from an agent | Send the answer | | |
| Permission: an agent's tool asks first | Allow once | | Deny |
| Plan | Approve | Ask for changes | |
| Merge | Merge | Ask for changes | Reject |
| Task to review, before it starts | Start | Ask for changes | Reject |
| Stage approval, from your workflow | Approve | Ask for changes | Reject |

| Key | Does |
| --- | --- |
| 1 to 9, n | Pick an answer, or write your own |
| d | On a merge: read the changes |
| g | On a problem: give the work to another agent |
| s | Open the session that asks |
| e, W, b | On a task to review: edit it, have it rewritten, or send it to the backlog |
| v | What you decided before |
| f | The next kind: problems, questions, merges, plans, tasks to review |

## Before a merge asks you

Tako has tried it on a copy and run your check command there. The card says how that went. Your branch hasn't moved
yet. The check command runs the task's own code on your computer, before you approve the merge.

If the merge clashes or the check fails, the work goes back to the developer, up to twice, before you get a
Problem.
