-- One rider, riding or fallen (shared/rider/tumble): the skeleton's frame while
-- they ride, a body let go from the moment they crash, and the skeleton's again
-- once it has got itself up.

local expect = require(script.Parent.expect)
local shared = script.Parent.Parent.SlopeBlox
local terrain3d = require(shared.mountain.terrain3d)
local fall = require(shared.rider.fall)
local physics = require(shared.rider.physics)
local ragdoll = require(shared.rider.ragdoll)
local skeleton = require(shared.rider.skeleton)
local tumble = require(shared.rider.tumble)

local FRAME = 1 / 60
local STILL = table.freeze({ carve = 0, crouch = 0, jump = 0, press = 0, steer = 0, stretch = 0 })
local POSE = table.freeze({ crouch = 0, spineHinge = -0.08 })
local TUCKED = table.freeze({ crouch = 0.9, spineHinge = -0.5 })
local SNOW = table.freeze({ surface = "powder", surfaceHeight = terrain3d.snowSurfaceHeight, fall = fall.slide })
local JOINTS = { "hips", "knees", "ankles", "shoulders", "elbows", "hands" }

-- A rider on the mountain, drawn the way the game draws one (client/ride), without
-- the animator: the rules stepped, the bones stood, and the frame asked of `body`.
local function rider(speed: number, downhill: number)
	local self = {
		state = physics.createRiderState({ surface = "powder", speed = speed, position = { across = 0, downhill = downhill } }),
		body = tumble.create(),
		bones = skeleton.create(),
		-- How they hold themselves as they ride.
		pose = POSE,
	}

	function self.show(seconds: number)
		local state = self.state
		local posed = if state.crashed then fall.upright(state) else state
		local pose = if state.crashed then POSE else self.pose
		local ground, normal, plane = skeleton.footing(posed, pose)
		self.stood = self.bones.update(posed, pose, ground, normal, plane)
		self.frame = self.body.frame(state, self.stood, seconds)
		return self.frame
	end

	function self.ride(seconds: number, each: (() -> ())?)
		for _ = 1, math.round(seconds / FRAME) do
			self.state = physics.stepRider(physics.stepRider(self.state, STILL, FRAME / 2, SNOW), STILL, FRAME / 2, SNOW)
			self.show(FRAME)
			if each then
				each()
			end
		end
	end

	function self.knock()
		self.state = physics.crashRiderOnHazard(self.state, { kind = "course-edge", x = 1 })
	end

	return self
end

local function snowUnder(frame, point): number
	return terrain3d.snowSurfaceHeight(frame.origin.x + point.x, -(frame.origin.z + point.z), "powder")
end

-- How far the head is above the snow under it.
local function headUp(frame): number
	local head = frame.parts.head.position
	return head.y - snowUnder(frame, head)
end

-- How far the hips are above the snow under them.
local function hipsUp(frame): number
	local hips = frame.joints.hips
	return (hips[1].y - snowUnder(frame, hips[1]) + hips[2].y - snowUnder(frame, hips[2])) / 2
end

-- The lowest joint, measured from the snow under it (under 0: in the snow).
local function lowest(frame): number
	local low = math.huge
	for _, name in JOINTS do
		for side = 1, 2 do
			local joint = frame.joints[name][side]
			low = math.min(low, joint.y - snowUnder(frame, joint))
		end
	end
	return low
end

-- Every joint of a frame, by the scene's own zero.
local function places(frame)
	local found = {}
	for _, name in JOINTS do
		for side = 1, 2 do
			local joint = frame.joints[name][side]
			table.insert(found, { x = frame.origin.x + joint.x, y = frame.origin.y + joint.y, z = frame.origin.z + joint.z })
		end
	end
	return found
end

local function furthest(a, b): number
	local far = 0
	for index, place in a do
		far = math.max(far, math.sqrt((place.x - b[index].x) ^ 2 + (place.y - b[index].y) ^ 2 + (place.z - b[index].z) ^ 2))
	end
	return far
end

return {
	["riding, the frame is the skeleton's own"] = function()
		local one = rider(15, 300)
		one.ride(0.2, function()
			expect.equal(one.frame, one.stood)
			expect.equal(one.body.down(), false)
		end)
	end,

	["the moment a rider crashes their body is let go where it was, and goes on from there"] = function()
		local one = rider(15, 300)
		one.ride(0.2)
		local before = places(one.frame)
		one.knock()
		one.ride(FRAME)
		expect.equal(one.body.down(), true)
		expect.truthy(one.frame ~= one.stood, "the frame is the body's now")
		-- A frame on at this speed is a quarter of a metre: no part has jumped anywhere.
		local moved = furthest(places(one.frame), before)
		expect.truthy(moved > 0.02 and moved < 0.6, `the furthest any joint went in the frame of the crash: {moved} m`)
		expect.near(one.frame.origin.x, one.state.position.across, 1e-9, "drawn from where the rules have the rider")
		expect.near(one.frame.origin.z, -one.state.position.downhill, 1e-9)
		expect.equal(one.frame.holds[1], 0)
	end,

	["a rider goes down over an edge of their board: the one ahead of them, or going along it the side they were knocked to"] = function()
		-- Which way up they go down: over the toe edge onto their front, or the heel edge onto their back.
		local function over(boardYaw: number, knocked: number): string?
			local one = rider(15, 300)
			one.state = physics.createRiderState({ surface = "powder", speed = 15, boardYaw = boardYaw, torsoYaw = boardYaw,
				position = { across = 0, downhill = 300 } })
			one.show(FRAME)
			one.show(FRAME)
			local doing = one.body.doing()
			expect.equal(doing, nil, "riding, they are not doing anything about being down")
			one.knock()
			local state = table.clone(one.state)
			state.crashSpin = knocked
			state.speed, state.heading = 12, 0
			one.state = state
			one.show(FRAME)
			local mode, side = one.body.doing()
			expect.equal(mode, "brace", "going down")
			return side
		end
		-- Riding straight down, the toe edge is to one side.
		expect.equal(over(0, 1), "front", "knocked toward their toes")
		expect.equal(over(0, -1), "back", "knocked toward their heels")
		-- Sideways to the hill, an edge leads: whichever way they were knocked.
		for _, knocked in { 1, -1 } do
			expect.equal(over(-math.pi / 2, knocked), "front", "toe edge down the hill")
			expect.equal(over(math.pi / 2, knocked), "back", "heel edge down the hill")
		end
	end,

	["a fallen rider goes down, slides where the rules slide them, and ends lying on the snow"] = function()
		local one = rider(20, 300)
		one.ride(0.2)
		local standing = headUp(one.frame)
		one.knock()
		local seconds, deepest, furthestOff = 0, math.huge, 0
		-- (Until they have stopped and lain there: a tenth of a second before they begin to get up.)
		while not (fall.resting(one.state) and one.state.crashTimer <= fall.GET_UP + fall.TURN + fall.GO + 0.1) do
			one.ride(FRAME)
			seconds += FRAME
			deepest = math.min(deepest, lowest(one.frame))
			local hips = one.frame.parts.body.position
			furthestOff = math.max(furthestOff, math.sqrt(hips.x ^ 2 + hips.z ^ 2))
			assert(seconds < 20, "never came to rest")
		end
		expect.truthy(seconds > 1, "it took a while")
		expect.truthy(headUp(one.frame) < standing * 0.5, `lying: head {headUp(one.frame)} m up, of {standing} standing`)
		expect.truthy(deepest > -0.3, `never under the snow: {deepest} m`)
		expect.truthy(lowest(one.frame) > -0.02 and lowest(one.frame) < 0.2, `lying on it: {lowest(one.frame)} m`)
		expect.truthy(furthestOff < 2, `the body stays with the rider: {furthestOff} m from where the rules have them`)
	end,

	["a body lying still is left exactly as it lies"] = function()
		local one = rider(20, 300)
		one.ride(0.2)
		one.knock()
		-- (The run is over: they are not going to get up.)
		local over = table.clone(SNOW)
		over.fall = fall.stay
		for _ = 1, 8 / FRAME do
			one.state = physics.stepRider(one.state, STILL, FRAME, over)
			one.show(FRAME)
		end
		expect.equal(one.body.quiet(), true)
		local lain = places(one.frame)
		for _ = 1, 30 do
			one.state = physics.stepRider(one.state, STILL, FRAME, over)
			one.show(FRAME)
		end
		expect.equal(furthest(places(one.frame), lain), 0)
		expect.truthy(headUp(one.frame) < 1.2, "and they are still down")
	end,

	["getting up, a rider rises steadily and ends exactly in the skeleton's frame, then rides in it"] = function()
		local one = rider(20, 300)
		one.ride(0.2)
		one.knock()
		local seconds = 0
		while fall.rising(one.state) == nil do
			one.ride(FRAME)
			seconds += FRAME
			assert(seconds < 20, "never began to get up")
		end
		-- (Their hips: the head dips as they lean out over the board to get onto it.)
		local lying = hipsUp(one.frame)
		local half
		while one.state.crashed do
			local rising = fall.rising(one.state)
			if rising and rising >= 0.5 and not half then
				half = hipsUp(one.frame)
			end
			one.ride(FRAME)
			expect.truthy(lowest(one.frame) > -0.3, "not through the snow on the way up")
		end
		expect.truthy(half > lying + 0.2, `half way up the hips are at {half} m, from {lying} m down`)
		-- The first frame on their feet is the skeleton's, and the one before it was all but there.
		expect.equal(one.frame, one.stood)
		expect.equal(one.body.down(), false)
		expect.truthy(hipsUp(one.frame) > half + 0.2, "standing")
	end,

	["the last frame of getting up is the skeleton's standing frame, to the millimetre"] = function()
		local one = rider(20, 300)
		one.ride(0.2)
		one.knock()
		local last
		while one.state.crashed do
			one.ride(FRAME)
			if one.state.crashed then
				last = furthest(places(one.frame), places(one.stood))
			end
		end
		expect.truthy(last < 0.002, `{last} m from standing in the frame before they ride on`)
	end,

	["a rider first seen already down is let go standing where they are, and falls from there"] = function()
		local one = rider(20, 300)
		one.knock()
		one.ride(FRAME)
		expect.equal(one.body.down(), true)
		expect.truthy(headUp(one.frame) > 1.8, "still on their feet in the first frame")
		-- They are let go going as the rules have them going, down the hill with the
		-- snow: the hill does not drop away from under a body left hanging.
		local off = 0
		one.ride(0.6, function()
			off = math.max(off, lowest(one.frame))
		end)
		expect.truthy(off < 0.5, `the lowest of them got {off} m off the snow`)
		one.ride(1.4)
		expect.truthy(headUp(one.frame) < 1.6, `then down: {headUp(one.frame)} m`)
	end,

	["a rider who starts again is on their feet at once, and their next fall is a new one"] = function()
		local one = rider(20, 300)
		one.ride(0.2)
		one.knock()
		one.ride(1)
		expect.equal(one.body.down(), true)
		-- Back to the top.
		one.state = physics.createRiderState({ surface = "powder", speed = 16, position = { across = 0, downhill = 0 } })
		one.body.reset()
		one.ride(0.1)
		expect.equal(one.frame, one.stood)
		expect.equal(one.body.down(), false)
		one.knock()
		one.ride(FRAME)
		local hips = one.frame.parts.body.position
		expect.truthy(math.sqrt(hips.x ^ 2 + hips.z ^ 2) < 1, "let go at the top, not where they fell before")
	end,

	["told the rider is starting again, a fall straight after owes nothing to how they were riding before"] = function()
		local one = rider(20, 300)
		one.pose = TUCKED
		one.ride(0.2)
		-- Put ten metres on, standing tall, and knocked down a frame later: what was seen
		-- of them tucked, back there, says nothing of how they are going now.
		one.state = physics.createRiderState({ surface = "powder", speed = 16,
			position = { across = 0, downhill = one.state.position.downhill + 10 } })
		one.pose = POSE
		one.body.reset()
		one.ride(FRAME)
		one.knock()
		one.ride(FRAME)
		-- (Let go as they stand they are 0.05 m from there a frame on; let go by what
		-- was seen of them before, as far as a let-go is let fling them: 0.14 m.)
		local flung = furthest(places(one.frame), places(one.stood))
		expect.truthy(flung < 0.08, `let go as they stand: the furthest joint is {flung} m from there a frame on`)
	end,

	["told the rider is starting again while they are down, they are let go anew where they are put"] = function()
		local one = rider(20, 300)
		one.ride(0.2)
		one.knock()
		one.ride(1)
		-- Put ten metres on and knocked down there before they have ridden a frame.
		one.state = physics.createRiderState({ surface = "powder", speed = 16,
			position = { across = 0, downhill = one.state.position.downhill + 10 } })
		one.body.reset()
		one.knock()
		one.ride(FRAME)
		local flung = furthest(places(one.frame), places(one.stood))
		expect.truthy(flung < 0.3, `let go as they stand there: the furthest joint is {flung} m from there a frame on`)
	end,

	["a thicker avatar lies higher on the snow"] = function()
		local function lying(radii)
			local one = rider(20, 300)
			one.body.fit({ radii = radii })
			one.ride(0.2)
			one.knock()
			local over = table.clone(SNOW)
			over.fall = fall.stay
			for _ = 1, 8 / FRAME do
				one.state = physics.stepRider(one.state, STILL, FRAME, over)
				one.show(FRAME)
			end
			local frame = one.frame
			local low = math.huge
			for _, joint in { frame.joints.hips[1], frame.joints.hips[2], frame.joints.shoulders[1], frame.joints.shoulders[2] } do
				low = math.min(low, joint.y - snowUnder(frame, joint))
			end
			return low
		end
		local slim, thick = lying(nil), lying({ torso = 0.3, arm = 0.25, leg = 0.25, head = 0.3 })
		expect.truthy(thick > slim + 0.1, `trunk {thick} m off the snow, against {slim} m`)
	end,

	["knocked down at speed a rider lies out and slides; slowly, they skid as they went down; either way they stop themselves before they have stopped"] = function()
		-- What they do about being down, in order: when each began, and how fast they were going.
		local function went(speed: number)
			local one = rider(15, 300)
			one.ride(0.2)
			one.knock()
			local state = table.clone(one.state)
			state.speed, state.heading = speed, 0
			state.velocity = { across = 0, downhill = speed }
			one.state = state
			local modes, speeds, times = {}, {}, {}
			local seconds = 0
			while not fall.resting(one.state) do
				one.ride(FRAME)
				seconds += FRAME
				local mode = one.body.doing()
				if mode ~= modes[#modes] then
					table.insert(modes, mode)
					table.insert(speeds, one.state.speed)
					table.insert(times, seconds)
				end
				assert(seconds < 20, "never stopped")
			end
			return modes, speeds, times
		end
		local modes, speeds, times = went(12)
		expect.equal(table.concat(modes, ", "), "brace, slide, rest", "at 12 m/s")
		expect.truthy(times[2] > 2 * FRAME and times[2] < 0.5, `flat out {times[2]} s after they were knocked down: not at once, and not late`)
		expect.truthy(speeds[2] > 6, `flat out while still going {speeds[2]} m/s`)
		expect.truthy(speeds[3] > 2 and speeds[3] < 3, `they begin to stop themselves at {speeds[3]} m/s`)
		-- (Just under the speed they would lie out at, and going long enough to.)
		modes, speeds = went(5.8)
		expect.equal(table.concat(modes, ", "), "brace, rest", "at 5.8 m/s")
		expect.truthy(speeds[2] > 2 and speeds[2] < 3, `they begin to stop themselves at {speeds[2]} m/s`)
	end,
}
