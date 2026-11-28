return {
	"joaofnds/neorex.nvim",
	cmd = "Neorex",
	keys = {
		{ "<C-h>", "<cmd>Neorex focus left<cr>" },
		{ "<C-j>", "<cmd>Neorex focus down<cr>" },
		{ "<C-k>", "<cmd>Neorex focus up<cr>" },
		{ "<C-l>", "<cmd>Neorex focus right<cr>" },
		{ "<C-\\>", "<cmd>Neorex focus back<cr>" },

		{ "<leader>xa", "<cmd>Neorex runner attach<cr>", desc = "Pick Rex runner" },
		{ "<leader>x-", "<cmd>Neorex runner open below<cr>", desc = "Open runner below" },
		{ "<leader>x=", "<cmd>Neorex runner open right<cr>", desc = "Open runner right" },
		{ "<leader>xg", "<cmd>Neorex runner focus<cr>", desc = "Focus Rex runner" },
		{ "<leader>xs", "<cmd>Neorex runner resize<cr>", desc = "Resize Rex runner" },
		{ "<leader>xh", "<cmd>Neorex runner hide<cr>", desc = "Hide Rex runner" },
		{ "<leader>xq", "<cmd>Neorex runner close<cr>", desc = "Close Rex runner" },

		{ "<leader>xr", "<cmd>Neorex runner run<cr>", desc = "Run command in Rex" },
		{ "<leader>xR", "<cmd>Neorex runner run once<cr>", desc = "Run a one-off command in Rex" },
		{ "<leader>xf", "<cmd>Neorex runner forget<cr>", desc = "Forget Rex runner command" },
		{ "<leader>xl", "<cmd>Neorex runner send<cr>", mode = { "n", "x" }, desc = "Send to Rex" },
		{ "<leader>xc", "<cmd>Neorex runner clear<cr>", desc = "Clear Rex runner screen" },
		{ "<leader>xi", "<cmd>Neorex runner interrupt<cr>", desc = "Interrupt Rex runner" },
	},
}
