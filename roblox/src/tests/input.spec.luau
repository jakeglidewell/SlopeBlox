-- The keys, read as src/rider/controls.js reads them, with what the touch controls
-- send added in the way src/rider/index.js adds it.

local expect = require(script.Parent.expect)
local input = require(script.Parent.Parent.SlopeBloxClient.input)

local Key = Enum.KeyCode

local function keys()
	return input.create({ listen = false })
end

return {
	["a held key reads 1 for as long as it is held"] = function()
		local held = keys()
		held.keyDown(Key.D)
		expect.equal(held.read().carve, 1)
		expect.equal(held.read().carve, 1)
		held.keyUp(Key.D)
		expect.equal(held.read().carve, 0)
	end,

	["each key is the one the browser game uses"] = function()
		local held = keys()
		for _, case in {
			{ Key.Left, "steer", -1 }, { Key.Right, "steer", 1 }, { Key.A, "carve", -1 }, { Key.D, "carve", 1 },
			{ Key.Down, "crouch", 1 }, { Key.W, "press", -1 }, { Key.S, "press", 1 }, { Key.Up, "stretch", 1 },
		} do
			held.keyDown(case[1])
			local read = held.read()
			for _, name in { "steer", "carve", "crouch", "press", "stretch" } do
				expect.equal(read[name], if name == case[2] then case[3] else 0, `{case[1].Name}: {name}`)
			end
			held.keyUp(case[1])
		end
	end,

	["a jump press reads 1 once, then 0 while the key stays down"] = function()
		local held = keys()
		held.keyDown(Key.Space)
		expect.equal(held.read().jump, 1)
		expect.equal(held.read().jump, 0)
		held.keyDown(Key.Space) -- the key repeating while held is not a new press
		expect.equal(held.read().jump, 0)
		held.keyUp(Key.Space)
		held.keyDown(Key.Space)
		expect.equal(held.read().jump, 1)
	end,

	["Space and Up both jump, and a press let go before it is read still jumps"] = function()
		local held = keys()
		held.keyDown(Key.Up)
		held.keyUp(Key.Up)
		local read = held.read()
		expect.equal(read.jump, 1)
		expect.equal(read.stretch, 0)
		held.keyDown(Key.Space)
		expect.equal(held.read().jump, 1)
	end,

	["opposite keys cancel"] = function()
		local held = keys()
		for _, key in { Key.Left, Key.Right, Key.A, Key.D, Key.W, Key.S } do
			held.keyDown(key)
		end
		local read = held.read()
		expect.equal(read.steer, 0)
		expect.equal(read.carve, 0)
		expect.equal(read.press, 0)
	end,

	["losing the window lets go of every key and forgets a jump not yet read"] = function()
		local held = keys()
		held.keyDown(Key.D)
		held.keyDown(Key.Space)
		held.blur()
		local read = held.read()
		expect.equal(read.carve, 0)
		expect.equal(read.jump, 0)
	end,

	["a key that is not the game's changes nothing"] = function()
		local held = keys()
		held.keyDown(Key.Q)
		held.keyDown(Key.Return)
		local read = held.read()
		for _, name in { "steer", "carve", "crouch", "press", "stretch", "jump" } do
			expect.equal(read[name], 0, name)
		end
	end,

	["what the touch controls send is added to the keys and held to the same limits"] = function()
		local held = keys()
		held.setExternal({ carve = 0.4, steer = -3, crouch = 0.5, press = 0.25, stretch = 2 })
		held.keyDown(Key.D)
		local read = held.read()
		expect.near(read.carve, 1, 1e-12, "carve is held to 1")
		expect.equal(read.steer, -1)
		expect.equal(read.crouch, 0.5)
		expect.equal(read.press, 0.25)
		expect.equal(read.stretch, 1)
		held.keyUp(Key.D)
		expect.near(held.read().carve, 0.4, 1e-12, "and stays until the touch controls say otherwise")
	end,

	["a jump from the touch controls is read once"] = function()
		local held = keys()
		held.setExternal({ jump = 1 })
		expect.equal(held.read().jump, 1)
		expect.equal(held.read().jump, 0)
		held.setExternal({ jump = 0 })
		expect.equal(held.read().jump, 0)
	end,

	["destroyed, it reads nothing"] = function()
		local held = keys()
		held.keyDown(Key.D)
		held.setExternal({ steer = 1, jump = 1 })
		held.destroy()
		local read = held.read()
		expect.equal(read.carve, 0)
		expect.equal(read.steer, 0)
		expect.equal(read.jump, 0)
	end,
}
