---
name: demo
description: Records a short cursor-driven video for engineering review or a ticket. Use when a product interaction and its result need to be seen in motion.
---

# Record a UI demo

Use the project's documented app driver on a build that contains the change.
Use a fixture or test account and check the app for private data before capture.
Frame it at a readable size and keep the pointer movement within the capture
surface so the user's mouse stays free.

Record the live interaction when the available recorder can show the app and
the pointer and make clicks visible. Start with the state that makes the action
meaningful. Move the pointer smoothly to the control, perform the gesture, and
hold the result long enough to inspect. Keep the clip to the app window and
trim setup and dead time.
If the driver supplies stills or the recorder cannot show the pointer or click,
read [Frame capture](references/frame-capture.md).

When the user supplies a clip covering the interaction, go straight to
verification and delivery.

Verify the starting state, pointer, gesture, and result at playback size.
Inspect successive frames around each gesture when playback is unavailable.
Save the verified MP4 outside the source tree unless the task names a destination.
Reuse a supplied clip in place if it passes verification.

If the clip was assembled from snapshots, say so in the reply and identify what
was composed, such as cursor motion, pauses, or click-to-result timing.

In T3 Code, embed the verified MP4 directly in the final reply.

```markdown
![UI demo](/absolute/path/ui-demo.mp4)
```

In another host, use its inline attachment format when available or link to the
verified MP4.
