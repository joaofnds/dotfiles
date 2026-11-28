rex.bind("ctrl+alt+h", "pane.split.left")
rex.bind("ctrl+alt+j", "pane.split.down")
rex.bind("ctrl+alt+k", "pane.split.up")
rex.bind("ctrl+alt+l", "pane.split.right")

rex.bind("ctrl+alt+cmd+h", "pane.move.left")
rex.bind("ctrl+alt+cmd+j", "pane.move.down")
rex.bind("ctrl+alt+cmd+k", "pane.move.up")
rex.bind("ctrl+alt+cmd+l", "pane.move.right")

local terminal = "com.superlogical.terminal"
local directions = { h = "left", j = "down", k = "up", l = "right" }

rex.action {
  name = "editor_navigation",
  title = "Navigate Editor or Rex Panes",
  args = { key = "string", direction = "string" },
  run = function(ctx, args)
    local process = ctx.block_id and rex.block.call(terminal, "process", {})
    local name = process and process.foreground and process.foreground.name:lower()

    if name == "nvim" or name == ".nvim-wrapped" or name == "vim" or name == "vi" then
      rex.client.queue("pane.send_key", { key = args.key })
    elseif args.direction == "back" then
      rex.client.queue("client.navigate.back")
    else
      rex.client.queue("pane.focus", { direction = args.direction, wrap = false })
    end
  end,
}

for key, direction in pairs(directions) do
  rex.bind("ctrl+" .. key, "editor_navigation", { key = "ctrl+" .. key, direction = direction })
end
rex.bind("ctrl+[Backslash]", "editor_navigation", { key = "ctrl+[Backslash]", direction = "back" })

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

rex.bind("ctrl+s>ctrl+s", "pane.send_key", { key = "ctrl+s" })
rex.bind("ctrl+s>ctrl+j", "session.switch")
rex.bind("ctrl+s>ctrl+k", "claude_switcher")
rex.bind("ctrl+s>ctrl+l", "pane.send_key", { key = "ctrl+l" })
rex.bind("ctrl+s>r", "client.config.reload")
rex.bind("ctrl+s>c", "client.tab.new")
rex.bind("ctrl+s>b", "pane.move_to_new_tab")
rex.bind("ctrl+s>z", "pane.zoom")
rex.bind("ctrl+s>x", "pane.close")
rex.bind("ctrl+s>shift+x", "session.close")

rex.bind("ctrl+s>shift+[Quote]", "pane.split.right")
rex.bind("ctrl+s>[Quote]", "pane.split.down")
for key, direction in pairs(directions) do
  rex.bind("shift+" .. direction, "pane.resize", { direction = direction })
  rex.bind("ctrl+s>shift+" .. key, "pane.resize", { direction = direction })
end

rex.action {
  name = "arrange_pane",
  title = "Join or Swap a Pane",
  args = { operation = "string", target = "string?" },
  run = function(ctx, args)
    local anchor = assert(ctx.block_id, "Focus a pane first")
    local target = args.target

    if not target then
      local items = {}
      local blocks = assert(rex.session.list_blocks {}).blocks or {}
      for _, block in ipairs(blocks) do
        if block.placement == "placed" and block.block_id ~= anchor then
          table.insert(items, {
            id = block.block_id,
            title = block.label or "Pane",
            detail = block.block_id:sub(-6),
          })
        end
      end
      target = rex.ui.pick { title = args.operation == "join" and "Join pane" or "Swap panes", items = items }
      if not target then return end
    end

    if args.operation == "join" then
      assert(rex.session.move_block {
        block_id = target, anchor_block_id = anchor, direction = "horizontal", side = "after",
      })
    elseif args.operation == "swap" then
      assert(rex.session.swap_blocks { block_id = anchor, other_block_id = target })
    end
  end,
}

rex.bind("ctrl+s>j", "arrange_pane", { operation = "join" })
rex.bind("ctrl+s>s", "arrange_pane", { operation = "swap" })
