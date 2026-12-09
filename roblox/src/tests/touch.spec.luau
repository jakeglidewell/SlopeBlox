-- The controls on a phone's screen: a thumb stick and four buttons that give the
-- rider the same six things the keyboard does.

local expect = require(script.Parent.expect)
local client = script.Parent.Parent.SlopeBloxClient
local input = require(client.input)
local touch = require(client.touch)

local function pad(options)
	local keys = input.create({ listen = false })
	local made = touch.create(Instance.new("Folder"), keys, options or { show = true })
	return made, keys
end

local R = touch.REACH

return {
	["the thumb stick carves: right to its edge is all the way, left the other way, let go is nothing"] = function()
		local made, keys = pad()
		made.stick.began(Vector2.new(R, 0))
		expect.equal(keys.read().carve, 1)
		made.stick.moved(Vector2.new(-R, 0))
		expect.equal(keys.read().carve, -1)
		made.stick.moved(Vector2.new(R / 2, 0))
		local half = keys.read().carve
		expect.truthy(half > 0.3 and half < 0.6, `half way is about half: {half}`)
		made.stick.moved(Vector2.new(R * 3, 0))
		expect.equal(keys.read().carve, 1, "past the edge is still all the way")
		made.stick.ended()
		expect.equal(keys.read().carve, 0)
		made.destroy()
	end,

	["pushed up it presses the nose and down the tail, as W and S do"] = function()
		local made, keys = pad()
		made.stick.began(Vector2.new(0, -R))
		expect.equal(keys.read().press, -1)
		made.stick.moved(Vector2.new(0, R))
		expect.equal(keys.read().press, 1)
		made.stick.moved(Vector2.new(R, R))
		local both = keys.read()
		expect.truthy(both.carve > 0.6 and both.press > 0.6, "a corner is both at once")
		made.stick.ended()
		expect.equal(keys.read().press, 0)
		made.destroy()
	end,

	["a thumb resting near the middle of the stick does nothing"] = function()
		local made, keys = pad()
		made.stick.began(Vector2.new(R * 0.08, -R * 0.06))
		local resting = keys.read()
		expect.equal(resting.carve, 0)
		expect.equal(resting.press, 0)
		made.destroy()
	end,

	["the knob goes where the thumb is, no further than the stick's edge, and back to the middle"] = function()
		local made = pad()
		local knob = made.gui.Stick.Knob
		local rest = knob.Position
		made.stick.began(Vector2.new(R / 2, -R / 4))
		expect.equal(knob.Position.X.Offset - rest.X.Offset, R / 2)
		expect.equal(knob.Position.Y.Offset - rest.Y.Offset, -R / 4)
		made.stick.moved(Vector2.new(R * 4, 0))
		expect.near(knob.Position.X.Offset - rest.X.Offset, R, 1e-6)
		made.stick.ended()
		expect.equal(knob.Position, rest)
		made.destroy()
	end,

	["the spin buttons steer: one way, the other, both together neither, let go nothing"] = function()
		local made, keys = pad()
		made.button("SpinLeft").began()
		expect.equal(keys.read().steer, -1)
		made.button("SpinRight").began()
		expect.equal(keys.read().steer, 0)
		made.button("SpinLeft").ended()
		expect.equal(keys.read().steer, 1)
		made.button("SpinRight").ended()
		expect.equal(keys.read().steer, 0)
		made.destroy()
	end,

	["the crouch button crouches for as long as it is held"] = function()
		local made, keys = pad()
		made.button("Crouch").began()
		expect.equal(keys.read().crouch, 1)
		expect.equal(keys.read().crouch, 1)
		made.button("Crouch").ended()
		expect.equal(keys.read().crouch, 0)
		made.destroy()
	end,

	["a tap on jump is one jump; held, it stretches until it is let go"] = function()
		local made, keys = pad()
		made.button("Jump").began()
		local first = keys.read()
		expect.equal(first.jump, 1)
		expect.equal(first.stretch, 1)
		local second = keys.read()
		expect.equal(second.jump, 0, "one press is one jump")
		expect.equal(second.stretch, 1, "still held")
		made.button("Jump").ended()
		expect.equal(keys.read().stretch, 0)
		-- Something else changing while it is held is not another jump.
		made.button("Jump").began()
		keys.read()
		made.button("Crouch").began()
		made.stick.began(Vector2.new(R, 0))
		expect.equal(keys.read().jump, 0)
		made.button("Jump").ended()
		made.button("Jump").began()
		expect.equal(keys.read().jump, 1, "a second tap is a second jump")
		made.destroy()
	end,

	["every control is on the screen once, as a shape and not a word"] = function()
		local made = pad()
		for _, name in { "Stick", "Jump", "Crouch", "SpinLeft", "SpinRight" } do
			expect.truthy(made.gui:FindFirstChild(name), name)
		end
		for _, item in made.gui:GetDescendants() do
			if item:IsA("TextLabel") or item:IsA("TextButton") then
				expect.truthy(utf8.len(item.Text) <= 1, `{item.Name} says "{item.Text}"`)
			end
		end
		made.destroy()
	end,

	["every shape on a control is one Roblox's own fonts can draw, and each spin is a ring with an arrow on it"] = function()
		local made = pad()
		-- Measured in Studio: these are drawn in every font; the curved arrows in none.
		local drawn = { [""] = true, ["▲"] = true, ["▼"] = true, ["◀"] = true, ["▶"] = true }
		for _, item in made.gui:GetDescendants() do
			if item:IsA("TextLabel") or item:IsA("TextButton") then
				expect.truthy(drawn[item.Text], `{item:GetFullName()} says "{item.Text}"`)
			end
		end
		for name, head in { SpinLeft = "◀", SpinRight = "▶" } do
			local ring = made.gui[name]:FindFirstChild("Ring")
			expect.truthy(ring and ring:FindFirstChildOfClass("UIStroke") and ring:FindFirstChildOfClass("UICorner"), name .. " has a ring")
			expect.equal(ring.Head.Text, head, name .. "'s arrow")
			expect.truthy(ring.Head.Position.Y.Scale <= 0.05, "at the top of the ring, so it reads as a turn")
		end
		made.destroy()
	end,

	["they are shown only where there is a screen to touch"] = function()
		local shown = pad({ show = true })
		expect.equal(shown.gui.Enabled, true)
		shown.destroy()
		local hidden = pad({ show = false })
		expect.equal(hidden.gui.Enabled, false)
		hidden.destroy()
		local keys = input.create({ listen = false })
		local usual = touch.create(Instance.new("Folder"), keys)
		expect.equal(usual.gui.Enabled, game:GetService("UserInputService").TouchEnabled)
		usual.destroy()
	end,

	["taken away, nothing is held any more"] = function()
		local made, keys = pad()
		local parent = made.gui.Parent
		made.stick.began(Vector2.new(R, 0))
		made.button("Crouch").began()
		made.destroy()
		local after = keys.read()
		expect.equal(after.carve, 0)
		expect.equal(after.crouch, 0)
		expect.equal(#parent:GetChildren(), 0)
	end,
}
