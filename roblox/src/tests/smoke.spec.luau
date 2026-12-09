-- Proves the bridge end to end: this file reached Studio, ran there, and reported back.
local expect = require(script.Parent.expect)

return {
	["Luau adds decimals the way JavaScript does"] = function()
		expect.near(0.1 + 0.2, 0.3, 1e-12)
	end,
}
