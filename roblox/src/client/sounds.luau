-- What a run sounds like. The browser game makes its sounds in code: one hiss of
-- noise, filtered three ways (wind, the snow under the board, a skid) and in
-- short bursts (a landing, a jump, going off the course, coming to rest). How
-- loud and how high each is are that game's rules, kept here as it has them
-- (`createAudio` in src/game-loop/index.js).
--
-- Roblox cannot make noise in code, so each is one of two sounds that ship with
-- Roblox, played faster or slower to sit where the browser's filter sits: the
-- steady rush of falling for the three that last, the thud of landing from a jump
-- for the bursts. Both were measured (where their energy is, how loud they are)
-- to choose the speeds and volumes; nobody has yet judged them by ear.

local rules = require(script.Parent.rules)
local js = require(rules.js)

local sounds = {}

-- The rider's top speed as the browser game's loop has it, in m/s.
local MAX_SPEED = 44
-- How loud the snow is under the board, by what it is.
local SURFACE_VOLUME = table.freeze({ groomed = 0.034, powder = 0.014, ice = 0.048, slush = 0.036, chop = 0.042,
	rail = 0.02 })

local RUSH = "rbxasset://sounds/action_falling.ogg"
local THUD = "rbxasset://sounds/action_jump_land.mp3"
-- Where each of those has the middle of its energy, in Hz, as measured.
local RUSH_PITCH = 570
local THUD_PITCH = 380
-- Where the browser's filters sit for the wind and the skid, in Hz.
local WIND_PITCH = 420
local SKID_PITCH = 900

-- Roblox volume for each unit of the browser's own: its filters pass very
-- different shares of the noise, and Roblox's rush is quiet.
sounds.LOUDNESS = table.freeze({ Wind = 16, Snow = 110, Skid = 33 })
local BURST_LOUDNESS = 12
local LOUDEST = 3

-- The bursts: where the browser's filter sits (Hz) and how loud it plays it.
local BURSTS = table.freeze({
	Landing = { pitch = 280, volume = 0.04 },
	Jump = { pitch = 1200, volume = 0.015 },
	Fall = { pitch = 330, volume = 0.035 },
	Crash = { pitch = 220, volume = 0.09 },
})
-- A landing harder than this is heard.
local HARD_LANDING = 1.5

local function amount(value: any): number
	return if js.isFinite(value) then value else 0
end

-- How loud the wind, the snow and a skid are for this rider, in the browser's own
-- volumes, and the `pitch` of the snow's hiss in Hz.
function sounds.levels(state)
	local speed = math.clamp(amount(state.speed) / MAX_SPEED, 0, 1)
	local onSnow = if amount(state.air) <= 0 and not js.truthy(state.crashed) then 1 else 0
	local surfaceVolume = SURFACE_VOLUME[state.surface] or 0.03
	local snowPitch = if state.surface == "ice" then 2500 elseif state.surface == "powder" then 900 else 1600
	return {
		wind = (0.005 + speed * speed * 0.045) * (1 - amount(state.crouchAmount) * 0.2),
		snow = onSnow * surfaceVolume * (0.25 + speed * 0.75),
		skid = onSnow * (amount(state.skid) * 0.046 + amount(state.slash) * 0.016),
		pitch = snowPitch + speed * 700,
	}
end

local function sound(name: string, id: string, parent: Instance): Sound
	local made = Instance.new("Sound")
	made.Name = name
	made.SoundId = id
	made.Volume = 0
	made.Parent = parent
	return made
end

-- The sounds are made in `parent` (not on a part, so they are heard everywhere).
-- `play(sound)` starts a burst; left out, Roblox plays it.
-- Returns `{ folder, update(state, phase, input), destroy() }`.
function sounds.create(parent: Instance, play: ((Sound) -> ())?)
	local start = play or function(burst: Sound)
		burst:Play()
	end
	local folder = Instance.new("Folder")
	folder.Name = "SlopeBloxSounds"

	local lasting = {}
	for _, name in { "Wind", "Snow", "Skid" } do
		local made = sound(name, RUSH, folder)
		made.Looped = true
		lasting[name] = made
	end
	lasting.Wind.PlaybackSpeed = WIND_PITCH / RUSH_PITCH
	lasting.Skid.PlaybackSpeed = SKID_PITCH / RUSH_PITCH
	-- (Not all three from the same instant, or they would be one sound.)
	lasting.Snow.TimePosition = 3.3
	lasting.Skid.TimePosition = 6.6

	local bursts = {}
	for name, burst in BURSTS do
		local made = sound(name, THUD, folder)
		made.PlaybackSpeed = burst.pitch / THUD_PITCH
		made.Volume = math.min(burst.volume * BURST_LOUDNESS, LOUDEST)
		bursts[name] = made
	end

	local on = false
	local lastPhase: string? = nil
	local lastLanding = 0
	local lastJump = 0
	local self = { folder = folder }

	-- Once a frame: the rider, the run's phase and the frame's input.
	function self.update(state, phase: string, input)
		local running = phase == "running"
		if running ~= on then
			on = running
			for _, made in lasting do
				made.Playing = running
			end
			lastLanding = 0
			lastJump = 0
		end
		if running then
			local level = sounds.levels(state)
			lasting.Wind.Volume = math.min(level.wind * sounds.LOUDNESS.Wind, LOUDEST)
			lasting.Snow.Volume = math.min(level.snow * sounds.LOUDNESS.Snow, LOUDEST)
			lasting.Snow.PlaybackSpeed = level.pitch / RUSH_PITCH
			lasting.Skid.Volume = math.min(level.skid * sounds.LOUDNESS.Skid, LOUDEST)
			local landing = amount(state.landingImpact)
			if landing > HARD_LANDING and lastLanding <= HARD_LANDING then
				start(bursts.Landing)
			end
			lastLanding = landing
			local jump = amount(input and input.jump)
			if jump > 0 and lastJump <= 0 then
				start(bursts.Jump)
			end
			lastJump = jump
		end
		if lastPhase == "running" and phase == "falling" then
			start(bursts.Fall)
		elseif lastPhase == "falling" and phase == "crashed" then
			start(bursts.Crash)
		end
		lastPhase = phase
	end

	function self.destroy()
		folder:Destroy()
	end

	folder.Parent = parent
	return self
end

return sounds
