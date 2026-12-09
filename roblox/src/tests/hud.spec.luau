-- What is written on the screen: as little as tells the rider where they stand.

local expect = require(script.Parent.expect)
local hud = require(script.Parent.Parent.SlopeBloxClient.hud)
local run = require(script.Parent.Parent.SlopeBlox.game.run)

-- A screen showing `state`: a phone's, unless `keys` says the player has a keyboard.
local function shown(state, keys: boolean?)
	local screen = hud.create(Instance.new("Folder"), { keys = keys == true })
	screen.show(state)
	return screen
end

local function with(state, changes)
	local changed = table.clone(state)
	for key, value in changes do
		changed[key] = value
	end
	return changed
end

-- Every piece of writing on the screen that can be seen.
local function words(screen): { string }
	local found = {}
	for _, item in screen.gui:GetDescendants() do
		if (item:IsA("TextLabel") or item:IsA("TextButton")) and item.Text ~= "" then
			-- Seen only if everything it sits in is.
			local seen, within = true, item
			while within and within ~= screen.gui do
				seen = seen and (not within:IsA("GuiObject") or within.Visible)
				within = within.Parent
			end
			if seen then
				table.insert(found, item.Text)
			end
		end
	end
	table.sort(found)
	return found
end

return {
	["waiting at the top there is one thing to read: the button to drop in"] = function()
		local screen = shown(run.create())
		expect.deepNear(words(screen), { "Drop in" }, 0)
		screen.destroy()
	end,

	["riding, the score, the distance and the speed are up and the button is gone"] = function()
		-- 15 m/s is 54 km/h.
		local screen = shown(with(run.start(run.create()), { score = 1234, distance = 310.7, speed = 15 }))
		expect.deepNear(words(screen), { "1234", "310 m", "54 km/h" }, 0)
		expect.equal(screen.gui.DropIn.Visible, false, "no button to press mid-run")
		screen.destroy()
	end,

	["a trick is named with its points for as long as its notice lasts"] = function()
		local riding = with(run.start(run.create()), { score = 250, distance = 100,
			trickNotice = { label = "Method", points = 150 }, trickNoticeTimer = 1 })
		local screen = shown(riding)
		expect.deepNear(words(screen), { "+150  Method", "0 km/h", "100 m", "250" }, 0)
		screen.show(with(riding, { trickNotice = false }))
		expect.deepNear(words(screen), { "0 km/h", "100 m", "250" }, 0)
		screen.destroy()
	end,

	["while the rider goes off the mountain the score stays up and nothing is offered"] = function()
		local screen = shown(with(run.start(run.create()), { phase = "falling", score = 90, distance = 80,
			trickNotice = { label = "Method", points = 150 }, trickNoticeTimer = 1 }))
		-- (The run stops counting when the rider leaves the course: a notice still up is taken down.)
		expect.deepNear(words(screen), { "80 m", "90" }, 0)
		expect.equal(screen.gui.DropIn.Visible, false, "no button until they have come to rest")
		screen.destroy()
	end,

	["a player with a keyboard is shown its keys as small marks before a run and after one, and nothing of them while riding"] = function()
		local keys = { "A", "D", "S", "Space", "W", "carve", "crouch", "flip", "jump", "spin · slide", "←", "→", "↓" }
		local function with_(more: { string }): { string }
			local all = table.clone(keys)
			for _, word in more do
				table.insert(all, word)
			end
			table.sort(all)
			return all
		end
		local screen = shown(run.create(), true)
		expect.deepNear(words(screen), with_({ "Drop in" }), 0)
		screen.show(with(run.start(run.create()), { score = 12, distance = 12, speed = 10 }))
		expect.deepNear(words(screen), { "12", "12 m", "36 km/h" }, 0)
		screen.show(with(run.create(410, 2000), { phase = "crashed", score = 1500, finalDistance = 388.2 }))
		expect.deepNear(words(screen), with_({ "1500", "388 m", "Ride again", "best 2000" }), 0)
		-- Small: none of it as big as the button's own writing.
		for _, item in screen.gui.Keys:GetDescendants() do
			if item:IsA("TextLabel") then
				expect.truthy(item.TextSize <= 14, `{item.Text} is written at {item.TextSize}`)
			end
		end
		screen.destroy()
	end,

	["on a touch screen no keys are marked: the buttons under the thumbs are their own marks"] = function()
		local screen = shown(run.create(), false)
		expect.deepNear(words(screen), { "Drop in" }, 0)
		screen.show(with(run.create(410, 2000), { phase = "crashed", score = 1500, finalDistance = 388.2 }))
		expect.deepNear(words(screen), { "1500", "388 m", "Ride again", "best 2000" }, 0)
		screen.destroy()
	end,

	["after the run its points and the best are shown, with a button to ride again"] = function()
		local screen = shown(with(run.create(410, 2000), { phase = "crashed", score = 1500, finalDistance = 388.2,
			trickNotice = { label = "Method", points = 150 } }))
		expect.deepNear(words(screen), { "1500", "388 m", "Ride again", "best 2000" }, 0)
		screen.destroy()
	end,

	["the button tells whoever asked, and only them"] = function()
		local screen = shown(run.create())
		local told = 0
		screen.press() -- nobody asked yet: nothing happens
		screen.onDropIn(function()
			told += 1
		end)
		screen.press()
		expect.equal(told, 1)
		screen.destroy()
		screen.press()
		expect.equal(told, 1)
		expect.equal(screen.gui.Parent, nil)
	end,
}
