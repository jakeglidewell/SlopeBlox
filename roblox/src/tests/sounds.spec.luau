-- What a run sounds like: wind, the snow under the board, a skid, and a thump for
-- a landing, for going off the course and for coming to rest. How loud each is
-- comes from the browser game's rules; the noises themselves are Roblox's own.

local expect = require(script.Parent.expect)
local client = script.Parent.Parent.SlopeBloxClient
local shared = script.Parent.Parent.SlopeBlox
local physics = require(shared.rider.physics)
local sounds = require(client.sounds)

local STILL = { carve = 0, crouch = 0, jump = 0, press = 0, steer = 0, stretch = 0 }
local JUMPING = { carve = 0, crouch = 0, jump = 1, press = 0, steer = 0, stretch = 0 }

local function rider(changes)
	local state = table.clone(physics.createRiderState({ speed = 22, surface = "powder" }))
	for key, value in changes or {} do
		state[key] = value
	end
	return state
end

-- Sounds made where nothing can be heard, and a count of each burst's plays.
-- (Roblox's own `Played` event does not fire for a sound played again before it ends.)
local function listening()
	local folder = Instance.new("Folder")
	local plays = { Landing = 0, Jump = 0, Fall = 0, Crash = 0 }
	local made = sounds.create(folder, function(sound: Sound)
		plays[sound.Name] += 1
		sound:Play()
	end)
	return made, plays, folder
end

return {
	["the wind is a whisper standing still and loud flat out, and a crouch tucks out of a fifth of it"] = function()
		expect.near(sounds.levels(rider({ speed = 0 })).wind, 0.005, 1e-12)
		expect.near(sounds.levels(rider({ speed = 44 })).wind, 0.05, 1e-12)
		expect.near(sounds.levels(rider({ speed = 22 })).wind, 0.005 + 0.25 * 0.045, 1e-12)
		expect.near(sounds.levels(rider({ speed = 400 })).wind, 0.05, 1e-12, "no louder than flat out")
		expect.near(sounds.levels(rider({ speed = 44, crouchAmount = 1 })).wind, 0.04, 1e-12)
		expect.near(sounds.levels(rider({ speed = 44, air = 2 })).wind, 0.05, 1e-12, "in the air too")
	end,

	["the snow hisses under the board by what it is and how fast it goes, and not at all in the air or down"] = function()
		expect.near(sounds.levels(rider({ speed = 44, surface = "powder" })).snow, 0.014, 1e-12)
		expect.near(sounds.levels(rider({ speed = 44, surface = "ice" })).snow, 0.048, 1e-12)
		expect.near(sounds.levels(rider({ speed = 44, surface = "groomed" })).snow, 0.034, 1e-12)
		expect.near(sounds.levels(rider({ speed = 44, surface = "corn" })).snow, 0.03, 1e-12, "snow with no name")
		expect.near(sounds.levels(rider({ speed = 0, surface = "powder" })).snow, 0.014 * 0.25, 1e-12)
		expect.equal(sounds.levels(rider({ speed = 44, air = 0.4 })).snow, 0)
		expect.equal(sounds.levels(rider({ speed = 44, crashed = true })).snow, 0)
		-- Higher on ice than on powder, and higher with speed.
		expect.near(sounds.levels(rider({ speed = 0, surface = "powder" })).pitch, 900, 1e-9)
		expect.near(sounds.levels(rider({ speed = 44, surface = "powder" })).pitch, 1600, 1e-9)
		expect.near(sounds.levels(rider({ speed = 0, surface = "ice" })).pitch, 2500, 1e-9)
		expect.near(sounds.levels(rider({ speed = 0, surface = "slush" })).pitch, 1600, 1e-9)
	end,

	["a skid scrapes and a slash adds to it"] = function()
		expect.equal(sounds.levels(rider({ skid = 0, slash = 0 })).skid, 0)
		expect.near(sounds.levels(rider({ skid = 1, slash = 0 })).skid, 0.046, 1e-12)
		expect.near(sounds.levels(rider({ skid = 0.5, slash = 1 })).skid, 0.023 + 0.016, 1e-12)
		expect.equal(sounds.levels(rider({ skid = 1, air = 1 })).skid, 0)
	end,

	["while a run is on the wind, the snow and the skid play, each as loud as the rules have it; with none on, nothing does"] = function()
		local made = listening()
		local state = rider({ speed = 30, skid = 0.5 })
		made.update(state, "idle", STILL)
		for _, name in { "Wind", "Snow", "Skid" } do
			expect.equal(made.folder[name].IsPlaying, false, name .. " before the run")
			expect.equal(made.folder[name].Looped, true, name)
		end
		made.update(state, "running", STILL)
		local level = sounds.levels(state)
		for name, heard in { Wind = level.wind, Snow = level.snow, Skid = level.skid } do
			local sound = made.folder[name]
			expect.equal(sound.IsPlaying, true, name .. " during it")
			expect.truthy(sound.Volume > 0, name .. " can be heard")
			expect.near(sound.Volume / heard, sounds.LOUDNESS[name], sounds.LOUDNESS[name] * 1e-4, name .. " as loud as the rules have it")
		end
		-- The snow's hiss rises with its pitch; the others keep theirs.
		local slow, fast = rider({ speed = 5 }), rider({ speed = 40 })
		made.update(slow, "running", STILL)
		local low = made.folder.Snow.PlaybackSpeed
		made.update(fast, "running", STILL)
		expect.near(made.folder.Snow.PlaybackSpeed / low, sounds.levels(fast).pitch / sounds.levels(slow).pitch, 1e-4)
		made.update(state, "falling", STILL)
		for _, name in { "Wind", "Snow", "Skid" } do
			expect.equal(made.folder[name].IsPlaying, false, name .. " after it")
		end
		made.destroy()
	end,

	["a hard landing thumps once, and a soft one not at all"] = function()
		local made, plays = listening()
		made.update(rider({ air = 1, landingImpact = 0 }), "running", STILL)
		made.update(rider({ air = 0, landingImpact = 1.2 }), "running", STILL)
		expect.equal(plays.Landing, 0, "soft")
		made.update(rider({ air = 0, landingImpact = 4 }), "running", STILL)
		expect.equal(plays.Landing, 1, "hard")
		made.update(rider({ air = 0, landingImpact = 3 }), "running", STILL)
		expect.equal(plays.Landing, 1, "the same landing still settling is not another")
		made.update(rider({ air = 0, landingImpact = 0.2 }), "running", STILL)
		made.update(rider({ air = 0, landingImpact = 2 }), "running", STILL)
		expect.equal(plays.Landing, 2, "the next one")
		made.destroy()
	end,

	["a jump ticks once for each press, while a run is on"] = function()
		local made, plays = listening()
		made.update(rider(), "idle", JUMPING)
		expect.equal(plays.Jump, 0, "not waiting at the top")
		made.update(rider(), "running", STILL)
		made.update(rider(), "running", JUMPING)
		made.update(rider(), "running", JUMPING)
		expect.equal(plays.Jump, 1)
		made.update(rider(), "running", STILL)
		made.update(rider(), "running", JUMPING)
		expect.equal(plays.Jump, 2)
		made.destroy()
	end,

	["going off the course thumps, and coming to rest thumps lower and louder"] = function()
		local made, plays = listening()
		made.update(rider(), "running", STILL)
		expect.equal(plays.Fall + plays.Crash, 0)
		made.update(rider(), "falling", STILL)
		expect.equal(plays.Fall, 1)
		made.update(rider(), "falling", STILL)
		expect.equal(plays.Fall, 1, "once")
		made.update(rider({ crashed = true }), "crashed", STILL)
		expect.equal(plays.Crash, 1)
		made.update(rider({ crashed = true }), "crashed", STILL)
		expect.equal(plays.Crash, 1, "once")
		expect.truthy(made.folder.Crash.PlaybackSpeed < made.folder.Fall.PlaybackSpeed, "lower")
		expect.truthy(made.folder.Crash.Volume > made.folder.Fall.Volume, "louder")
		-- And the next run is heard again.
		made.update(rider(), "running", STILL)
		expect.equal(made.folder.Wind.IsPlaying, true)
		made.destroy()
	end,

	["every noise is one that ships with Roblox, and there is no music"] = function()
		local made = listening()
		local names = {}
		for _, sound in made.folder:GetChildren() do
			expect.truthy(sound:IsA("Sound"), sound.Name)
			expect.truthy(string.match(sound.SoundId, "^rbxasset://sounds/"), sound.Name .. " is " .. sound.SoundId)
			table.insert(names, sound.Name)
		end
		table.sort(names)
		expect.deepNear(names, { "Crash", "Fall", "Jump", "Landing", "Skid", "Snow", "Wind" }, 0)
		made.destroy()
	end,

	["left to itself, a burst is played the way Roblox plays a sound"] = function()
		local folder = Instance.new("Folder")
		local made = sounds.create(folder)
		made.update(rider(), "running", STILL)
		made.update(rider(), "falling", STILL)
		expect.equal(made.folder.Fall.IsPlaying, true)
		expect.equal(made.folder.Crash.IsPlaying, false)
		made.destroy()
	end,

	["taken away, nothing is left playing"] = function()
		local made, _, folder = listening()
		made.update(rider(), "running", STILL)
		made.destroy()
		expect.equal(#folder:GetChildren(), 0)
	end,
}
