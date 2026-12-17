rex.action {
  name = "focus",
  title = "Focus Neovim or Rex Pane",
  args = { key = "string", direction = "string" },
  run = function(ctx, args)
    local process = ctx.block_id and rex.block.call("com.superlogical.terminal", "process", {})
    local name = process and process.foreground and process.foreground.name:lower()

    if name == "nvim" then
      rex.client.queue("pane.send_key", { key = args.key })
    elseif args.direction == "back" then
      rex.client.queue("client.navigate.back")
    else
      rex.client.queue("pane.focus", { direction = args.direction, wrap = false })
    end
  end,
}

local directions = { h = "left", j = "down", k = "up", l = "right" }
for key, direction in pairs(directions) do
  rex.bind("ctrl+" .. key, "focus", { key = "ctrl+" .. key, direction = direction })
  rex.bind("ctrl+alt+" .. key, "pane.split", { direction = direction })
  rex.bind("ctrl+alt+cmd+" .. key, "pane.move", { direction = direction })
  rex.bind("ctrl+alt+" .. direction, "pane.resize", { direction = direction })
end
rex.bind("ctrl+[Backslash]", "focus", { key = "ctrl+[Backslash]", direction = "back" })

rex.action {
  name = "claude_switcher",
  title = "Switch Claude Session",
  run = function(ctx)
    local block = assert(rex.session.describe_block { block_id = ctx.block_id }).block

    assert(rex.session.new_layer {
      window_id = block.window_id,
      bounds = { 0.05, 0.10, 0.90, 0.80 },
      focus = true,
      layout = rex.layout.block {
        flavor = "com.superlogical.terminal.shell",
        options = {
          shell = "none",
          command = {
            "/bin/zsh", "-lic", 'exec "$HOME/.scripts/rex-claude-switcher" "$@"',
            "rex-claude-switcher", ctx.block_id, ctx.client_id,
          },
        },
      },
    })
  end,
}

rex.bind("cmd+shift+k", "claude_switcher")
