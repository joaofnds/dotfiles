---
name: show-me
description: Explains the topic under discussion with the smallest visual that makes its point, such as a call tree, a file tree, a diff of such a shape, a diagram, or a rendered HTML page. Runs only when typed.
argument-hint: "What to show, and optionally the form (defaults to the point under discussion)"
disable-model-invocation: true
---

Show the point under discussion, or the one the invocation names, as the smallest
visual that makes it clear, because a reader takes in a shape faster than prose
describing it. Put each visual beside the sentence or two it supports, and keep only
the calls, files, props, states, and boundaries the point needs. One visual usually
answers the question. Add another only where it answers a part the first leaves open.

Typing this skill asks for detail, so a visual carries the code, names, and paths its
point needs. The prose around it follows the reply style, and only that prose counts
against the style's length.

Draw existing code from what this session read, with its real names, and label a
sketch of code that does not exist as a proposal, because a diagram reads as fact more
readily than prose does.

Pick the form by the shape of the question:

- Write an algorithm or a rule as pseudocode.
- Write runtime control flow as an indented call tree, one call per line.
- Write UI structure as a component tree that shows the state hooks and module
  boundaries that matter, with the path that defines each component.
- Write responsibility across files, or a broad refactor, as a shallow file tree with
  a one-line comment per entry.
- Write the shape of code that does not exist yet as its types and signatures,
  without bodies.
- Draw interaction between parts over time, or the states a thing moves through, as a
  Mermaid sequence or state diagram.
- Write a change to any of these shapes as that same shape in a `diff` block, as
  below. Show the whole block instead where most of it is new, or where leaving out
  the unchanged lines would hide who owns a piece or the order things run in.
- Build a layout, a comparison of states, or a concept too dense for text as one
  focused HTML page, whether a diagram, an infographic, or a short deck.

```diff
 submitForm
   createSession
     persistPrompt
+    expandSkillMention
     launchAgent
```

Give an HTML page the real labels and data, the product's colors, type, and spacing
when the subject is that product's interface, and a layout that reads at phone width.
Show it in the conversation through the harness's HTML render tool where the harness
has one. Otherwise write it into a new `mktemp -d` directory and give its `file://` URL
in the reply, so the reader can open it in a browser tab.
