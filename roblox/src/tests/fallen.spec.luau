-- A fall as a player sees it: not the body the rules let go, but the avatar drawn
-- from it (client/rig), part by part, on the snow the mountain is drawn with.

local expect = require(script.Parent.expect)
local fixtures = require(script.Parent.fixtures)
local shared = script.Parent.Parent.SlopeBlox
local client = script.Parent.Parent.SlopeBloxClient
local terrain3d = require(shared.mountain.terrain3d)
local fall = require(shared.rider.fall)
local THREE = require(shared.three)
local ride = require(client.ride)
local rig = require(client.rig)

local K = rig.STUDS_PER_METRE
local FRAME = 1 / 60
local STILL = table.freeze({ carve = 0, crouch = 0, jump = 0, press = 0, steer = 0, stretch = 0 })
local ZERO = THREE.Vector3.new(0, 0, 0)

-- An avatar nobody changed: Roblox's own build, short in the leg and broad.
local function avatar()
	return rig.build(Instance.new("HumanoidDescription"))
end

local function snowAt(place: Vector3): number
	return terrain3d.snowSurfaceHeight(place.X / K, -place.Z / K)
end

-- How far (metres) a part's middle and its deepest corner are under the snow: under
-- 0 is clear of it.
local function under(part: BasePart): (number, number)
	local at, half = part.CFrame, part.Size / 2
	local corner = -math.huge
	for x = -1, 1, 2 do
		for y = -1, 1, 2 do
			for z = -1, 1, 2 do
				local place = at * Vector3.new(half.X * x, half.Y * y, half.Z * z)
				corner = math.max(corner, snowAt(place) - place.Y / K)
			end
		end
	end
	return snowAt(at.Position) - at.Position.Y / K, corner
end

local function bodyParts(rider): { BasePart }
	local parts = {}
	for _, part in rider.model:GetChildren() do
		if part:IsA("BasePart") and part.Name ~= "HumanoidRootPart" then
			table.insert(parts, part)
		end
	end
	return parts
end

--[[
	A rider on the mountain with their avatar, drawn each frame as the game draws
	them. `each(seconds, shown)` is told every frame from the crash on (seconds since
	it), after the avatar has been stood in that frame.
]]
local function fallOf(start, runs, phase: string, each)
	local rider = avatar()
	local riding = ride.create()
	riding.reset(start)
	riding.fit(rig.body(rider))
	local crashedAt: number? = nil
	local frames = 0
	local function go(input, during: string)
		local shown = riding.advance(FRAME, input, during)
		frames += 1
		if shown.crashedNow and not crashedAt then
			crashedAt = frames
		end
		rig.apply(rider, shown.frame, ZERO)
		if crashedAt then
			each((frames - crashedAt) * FRAME, shown, rider)
		end
		return shown
	end
	for _, run in runs do
		for _ = 1, run.frames do
			if run.knock and not crashedAt then
				riding.impact({ kind = "course-edge", x = riding.state().position.across + 1 })
				crashedAt = frames
			end
			go(run.input or STILL, if crashedAt then phase else "running")
		end
	end
	rig.destroy(rider)
end

-- The three falls looked at: knocked down in a run that goes on, knocked down as the
-- run ends on the steep roll-over, and the recorded ride that lands a spin sideways.
local function falls(): { { name: string, start: any, runs: any, phase: string } }
	local recorded
	for _, case in fixtures.load("wholeRide").cases do
		if case.label == "pop-crash" then
			recorded = case
		end
	end
	assert(recorded, "the recorded ride that lands sideways")
	local landed = table.clone(recorded.args[2])
	table.insert(landed, { frames = 220, input = STILL })
	return {
		{ name = "knocked down", start = { position = { across = 0, downhill = 520 } }, phase = "running",
			runs = { { frames = 45 }, { frames = 1, knock = true }, { frames = 330 } } },
		{ name = "knocked down as the run ends", start = { position = { across = 0, downhill = 300 } }, phase = "crashed",
			runs = { { frames = 45 }, { frames = 1, knock = true }, { frames = 300 } } },
		{ name = "landed sideways", start = recorded.args[1], phase = "running", runs = landed },
	}
end

return {
	["through a whole fall no part of the avatar is drawn in the snow"] = function()
		for _, case in falls() do
			local deepest, deepestPart, deepestAt = -math.huge, "", 0
			local sunk, sunkPart, sunkAt = -math.huge, "", 0
			fallOf(case.start, case.runs, case.phase, function(seconds: number, shown, rider)
				-- (The fall itself: from going down until they are all but on their feet,
				-- where they stand as the skeleton stands a rider, a little in the powder.)
				local rising = fall.rising(shown.state)
				if not shown.state.crashed or (rising and rising > 0.8) then
					return
				end
				for _, part in bodyParts(rider) do
					local middle, corner = under(part)
					if middle > sunk then
						sunk, sunkPart, sunkAt = middle, part.Name, seconds
					end
					-- (Let go a little in the snow, where a board rides, they come up out of it.)
					if seconds > 0.4 and corner > deepest then
						deepest, deepestPart, deepestAt = corner, part.Name, seconds
					end
				end
			end)
			expect.truthy(sunk < 0.02,
				string.format("%s: the middle of %s is %.2f m under the snow %.2f s in", case.name, sunkPart, sunk, sunkAt))
			-- (A part is a box, and lies on the snow as the round thing inside it.)
			expect.truthy(deepest < 0.16,
				string.format("%s: a corner of %s is %.2f m under the snow %.2f s in", case.name, deepestPart, deepest, deepestAt))
		end
	end,

	["lying where they stopped, the avatar lies on the snow: not in it, and not held up off it"] = function()
		for _, case in falls() do
			local lowest: number? = nil
			local deepest = -math.huge
			fallOf(case.start, case.runs, case.phase, function(_seconds: number, shown, rider)
				-- (Stopped, and not yet getting up.)
				if fall.resting(shown.state) and fall.rising(shown.state) == nil then
					local low = math.huge
					for _, part in bodyParts(rider) do
						local _, corner = under(part)
						low = math.min(low, -corner)
						deepest = math.max(deepest, corner)
					end
					lowest = low
				end
			end)
			if case.phase == "crashed" then
				expect.truthy(lowest ~= nil, case.name .. ": they stay down")
			end
			if lowest then
				expect.truthy(deepest < 0.14, string.format("%s: lying, %.2f m in the snow", case.name, deepest))
				expect.truthy(lowest < 0.1, string.format("%s: lying, the nearest part is %.2f m off the snow", case.name, lowest))
			end
		end
	end,
}
