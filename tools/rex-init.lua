-- Rex config, migrated from tmux (~/.tmux.conf) and WezTerm (~/.config/wezterm/wezterm.lua).

-- Repeat mode for tmux's `bind -r` bindings: ctrl+b>r enters it, enter/escape leaves.
rex.mode("repeat", { exclusive = true })
rex.bind("ctrl+b>r", "client.mode.enter", { name = "repeat" })
rex.bind("repeat/enter", "client.mode.exit")
rex.bind("repeat/escape", "client.mode.exit")

-- Splits (tmux: prefix % / prefix "; WezTerm: leader % / ")
rex.bind("ctrl+b>shift+5", "pane.split", { direction = "right" })
rex.bind("ctrl+b>shift+'", "pane.split", { direction = "down" })

-- New tab / window (tmux: prefix c; WezTerm: leader c)
rex.bind("ctrl+b>c", "client.tab.new")

-- Pane focus (tmux: prefix h/j/k/l, repeatable; WezTerm: leader h/j/k/l)
rex.bind("ctrl+b>h", "pane.focus", { direction = "left" })
rex.bind("repeat/h", "pane.focus", { direction = "left" })
rex.bind("ctrl+b>j", "pane.focus", { direction = "down" })
rex.bind("repeat/j", "pane.focus", { direction = "down" })
rex.bind("ctrl+b>k", "pane.focus", { direction = "up" })
rex.bind("repeat/k", "pane.focus", { direction = "up" })
rex.bind("ctrl+b>l", "pane.focus", { direction = "right" })
rex.bind("repeat/l", "pane.focus", { direction = "right" })

-- Pane resize (tmux: prefix H/J/K/L, repeatable; WezTerm: leader H/J/K/L)
rex.bind("ctrl+b>shift+h", "pane.resize", { amount = 5, direction = "left" })
rex.bind("repeat/shift+h", "pane.resize", { amount = 5, direction = "left" })
rex.bind("ctrl+b>shift+j", "pane.resize", { amount = 5, direction = "down" })
rex.bind("repeat/shift+j", "pane.resize", { amount = 5, direction = "down" })
rex.bind("ctrl+b>shift+k", "pane.resize", { amount = 5, direction = "up" })
rex.bind("repeat/shift+k", "pane.resize", { amount = 5, direction = "up" })
rex.bind("ctrl+b>shift+l", "pane.resize", { amount = 5, direction = "right" })
rex.bind("repeat/shift+l", "pane.resize", { amount = 5, direction = "right" })

-- WezTerm-only: Cmd+P sends Ctrl+P to the shell's fuzzy finder (replaces Rex default: cmd+p opened the session/tab/pane tree)
rex.bind("cmd+p", "pane.send_key", { key = "ctrl+p" })

-- WezTerm-only: Cmd+/ sends Ctrl+_ (toggle comment in nvim) (replaces Rex default: cmd+/ toggled the sidebar)
rex.bind("cmd+/", "pane.send_key", { key = "ctrl+shift+-" })

-- WezTerm-only: leader n/p cycle tabs
rex.bind("ctrl+b>n", "client.tab.next")
rex.bind("ctrl+b>p", "client.tab.previous")

-- WezTerm-only: leader 1-9 go to tab by index
rex.bind("ctrl+b>1", "client.tab.goto", { index = 1 })
rex.bind("ctrl+b>2", "client.tab.goto", { index = 2 })
rex.bind("ctrl+b>3", "client.tab.goto", { index = 3 })
rex.bind("ctrl+b>4", "client.tab.goto", { index = 4 })
rex.bind("ctrl+b>5", "client.tab.goto", { index = 5 })
rex.bind("ctrl+b>6", "client.tab.goto", { index = 6 })
rex.bind("ctrl+b>7", "client.tab.goto", { index = 7 })
rex.bind("ctrl+b>8", "client.tab.goto", { index = 8 })
rex.bind("ctrl+b>9", "client.tab.goto", { index = 9 })

-- WezTerm-only: leader z/x zoom/close pane
rex.bind("ctrl+b>z", "pane.zoom")
rex.bind("ctrl+b>x", "pane.close")
