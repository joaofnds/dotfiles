#!/usr/bin/env zsh

# @raycast.schemaVersion 1
# @raycast.title Speak Selection
# @raycast.mode silent
# @raycast.icon 🔊
# @raycast.packageName Speak
# @raycast.description Read the selected text aloud, or stop reading

path=(~/.scripts ~/.local/share/mise/shims $path)

coproc speak --selection 2>&1
read -r -p outcome
print -r -- "$outcome"
[[ $outcome != Error:* ]]
