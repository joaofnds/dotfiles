# Frame capture

Capture the app at a fixed size. Place a visible pointer in the capture surface
or composite it onto the frames. Locate the target from the live control's
bounds and map those bounds into the frame when scale or crop differs.

Move the pointer across successive frames. Show a brief press or ring for a
click, perform the actual gesture through the app driver, and capture the
result. Repeat settled frames for readable holds. Use continuous capture to
show animation or response timing, since assembled frames can hide a delay. If
continuous capture is unavailable, show the observed result and name the timing
that the clip leaves unverified.

Use a fresh scratch directory for each frame sequence and encode it with an
available tool.
