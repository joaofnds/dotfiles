---
name: review-loop
description: Answers the comments on a Trunk code review as they arrive, fixing the code and committing as it goes. Runs only on direction. Review comments on any other surface are outside it.
disable-model-invocation: true
---

# Review loop

The loop runs until the reviewer says to stop, on a thread or in the chat. Run
`trunk review guide` and follow the procedure it prints, since it is written for
the installed Trunk, with these changes:

- Commit each change as you make it, though the guide says to leave it uncommitted,
  so each answered comment is a commit the reviewer can read in the history. Make a
  new commit every time and pass it to `--commit` wherever you claim a thread. Never
  amend, rebase or reset a commit under review, since that moves the comments'
  anchors. Apart from staging and committing your own change, the guide's git rules
  stand.
- Ask nothing in the chat, and keep watching instead of ending the turn on a
  question, though the global rules end a turn on one, because the reviewer answers
  on the thread in Trunk.
