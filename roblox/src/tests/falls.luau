-- Falls to look at, and what there is to see in one: for the specs that judge a fall
-- as a player would (fallen, caught, risen). Each is a blank avatar on the mountain,
-- ridden and drawn the way the game does it (client/ride, client/rig).

local fixtures = require(script.Parent.fixtures)
local shared = script.Parent.Parent.SlopeBlox
local client = script.Parent.Parent.SlopeBloxClient
local terrain3d = require(shared.mountain.terrain3d)
local fall = require(shared.rider.fall)
local ragdoll = require(shared.rider.ragdoll)
local ride = require(client.ride)
local rig = require(client.rig)

local falls = {}

local FRAME = 1 / 60
falls.FRAME = FRAME
local STILL = table.freeze({ carve = 0, crouch = 0, jump = 0, press = 0, steer = 0, stretch = 0 })
local POINTS = ragdoll.POINTS
local HIP, SHOULDER, KNEE, ELBOW, HAND, ANKLE = POINTS.hips, POINTS.shoulders, POINTS.knees, POINTS.elbows, POINTS.hands,
	POINTS.ankles
local BOARD = { POINTS.nose, POINTS.tail, POINTS.toe, POINTS.heel }

-- The falls looked at: knocked down in a run that goes on (fast, and slow), knocked
-- down as the run ends on the steep roll-over, and the recorded ride that lands a
-- spin sideways.
function falls.cases(): { { name: string, start: any, runs: any, phase: string } }
	local recorded
	for _, case in fixtures.load("wholeRide").cases do
		if case.label == "pop-crash" then
			recorded = case
		end
	end
	assert(recorded, "the recorded ride that lands sideways")
	local landed = table.clone(recorded.args[2])
	table.insert(landed, { frames = 420, input = STILL })
	return {
		{ name = "knocked down", start = { position = { across = 0, downhill = 520 } }, phase = "running",
			runs = { { frames = 45 }, { frames = 1, knock = true }, { frames = 420 } } },
		{ name = "knocked down slowly", start = { position = { across = 0, downhill = 150 }, speed = 8 }, phase = "running",
			runs = { { frames = 20 }, { frames = 1, knock = true }, { frames = 420 } } },
		{ name = "knocked down as the run ends", start = { position = { across = 0, downhill = 300 } }, phase = "crashed",
			runs = { { frames = 45 }, { frames = 1, knock = true }, { frames = 420 } } },
		{ name = "landed sideways", start = recorded.args[1], phase = "running", runs = landed },
	}
end

--[[
	One of them, ridden. `each(seconds, shown, points, rider)` is told every frame
	from the crash on: the seconds since it, what the game shows (client/ride), and the
	avatar's own joints in that frame (rig.points: metres, y up, down the hill at -z),
	after the avatar has been stood in it.
]]
function falls.run(case, each)
	local rider = rig.build(Instance.new("HumanoidDescription"))
	local body = rig.body(rider)
	local riding = ride.create()
	riding.reset(case.start)
	riding.fit(body)
	local zero = require(shared.three).Vector3.new(0, 0, 0)
	local crashedAt: number? = nil
	local frames = 0
	local points = nil
	for _, run in case.runs do
		for _ = 1, run.frames do
			if run.knock and not crashedAt then
				riding.impact({ kind = "course-edge", x = riding.state().position.across + 1 })
				crashedAt = frames
			end
			local shown = riding.advance(FRAME, run.input or STILL, if crashedAt then case.phase else "running")
			frames += 1
			if shown.crashedNow and not crashedAt then
				crashedAt = frames
			end
			rig.apply(rider, shown.frame, zero)
			if crashedAt then
				points = rig.points(rider, shown.frame, points)
				if each((frames - crashedAt) * FRAME, shown, points, rider, body) == false then
					rig.destroy(rider)
					return
				end
			end
		end
	end
	rig.destroy(rider)
end

local function snowAt(x: number, z: number): number
	return terrain3d.snowSurfaceHeight(x, -z, "powder")
end
falls.snowAt = snowAt

local function middle(points, a: number, b: number): (number, number, number)
	return (points.x[a] + points.x[b]) / 2, (points.y[a] + points.y[b]) / 2, (points.z[a] + points.z[b]) / 2
end

-- How far (m, along the snow) the middle of a body's weight is from (x, z): most of
-- it is in the trunk, and a leg weighs more than an arm.
local HEAVY = { hips = 8, waist = 12, shoulders = 8, head = 5, knees = 5, elbows = 2.5, hands = 1.5, ankles = 3 }
local function centre(points, x: number, z: number): number
	local sumX, sumZ, whole = 0, 0, 0
	for name, weight in HEAVY do
		local at = POINTS[name]
		for _, index in if type(at) == "table" then at else { at } do
			sumX += points.x[index] * weight
			sumZ += points.z[index] * weight
			whole += weight
		end
	end
	return math.sqrt((sumX / whole - x) ^ 2 + (sumZ / whole - z) ^ 2)
end

--[[
	What there is to see in one fall, from the moment of the crash:
	  handsAt, headAt, trunkAt   seconds until a hand, the head, the trunk first touch the snow
	  downAt     seconds until they are down: their trunk or a knee on the snow, or
	             their hands with their seat just off it
	  lead       how far (m) the hands were out from their shoulders, the way the top of
	             the body was falling, when the first of them touched: thrown out ahead
	             of a fall it is well over 0, and hanging limp it trails behind
	  headHit    how fast (m/s) the head was coming down onto the snow when it did
	  flail      the fastest (m/s) a hand or a foot went against the hips, from 0.1 s in
	  turns      how many times over they went, until they stopped: the chest turning
	             from the sky to the snow and back is one (turning round on the snow,
	             the same way up, is none)
	  spin       the fastest the trunk turned (turns a second, over a tenth of a second)
	  slid       seconds they were down on the snow and still going (over 1.5 m/s)
	  fast, boardUp   seconds they were down and going fast (over 4 m/s), and for how
	             many of them the board was held clear of the snow
	  bumped     the hardest (m/s) the head came down on the snow at any time
	  rest       how they were when they stopped, the frame before they began to get up:
	             `head` how high (m) the middle of the head is over the snow, `hips` and
	             `knees` the same, `below` how far (m) down the hill of the hips the middle
	             of the board is, `along` how nearly the board points down the hill (0
	             across it, 1 straight down), `seconds` when, `settled` how far (m) the
	             furthest joint moved in the last fifth of a second before it, `board`
	             where the middle of the board is and `yaw` which way it points
	  off        the hops that get them going, a sample each frame as `up` has them, from
	             the moment they sink to spring: besides, `lift` (how high the rules have
	             them hopped, m), `spring` (what their legs are at, fall.spring), `turned`
	             (how far round the rules have the board, 0 to 1), `pace` (m/s) and `legs` (how
	             far, m, their hips are from their ankles: the two legs' mean)
	  up         getting up over the board, a sample each frame: `{ rising, head, hips, hands and knees (the
	             lower one's height over the snow, less its thickness), board = { x, y, z }, yaw
	             (the board's, radians), hipsAt = { x, z }, weight (how far, m, the hips are
	             from over the board, along the snow), centre (the same, for the
	             middle of their weight), speed (the fastest joint, m/s) }`
	  rose       seconds after the crash they were on their feet (nil: never)
]]
function falls.watch(case)
	local seen = {
		flail = 0, turns = 0, spin = 0, slid = 0, fast = 0, boardUp = 0, bumped = 0, up = {}, off = {},
	}
	local last = nil
	local spine = nil
	local faced = nil
	local turned = {}
	local history = {}
	local resting = nil
	falls.run(case, function(seconds: number, shown, points, _rider, body)
		local state = shown.state
		if not state.crashed then
			seen.rose = seen.rose or seconds
			return false
		end
		local radii = body.radii
		local function clear(index: number, thick: number): number
			return points.y[index] - snowAt(points.x[index], points.z[index]) - thick
		end
		local hx, hy, hz = middle(points, HIP[1], HIP[2])
		local rising = fall.rising(state)

		-- First touches.
		local hands = math.min(clear(HAND[1], radii.arm), clear(HAND[2], radii.arm))
		local head = clear(POINTS.head, radii.head)
		local sx, sy, sz = middle(points, SHOULDER[1], SHOULDER[2])
		local trunk = math.min(clear(HIP[1], radii.torso), clear(HIP[2], radii.torso), clear(SHOULDER[1], radii.torso),
			clear(SHOULDER[2], radii.torso), sy - snowAt(sx, sz) - radii.torso)
		if hands < 0.05 and not seen.handsAt then
			seen.handsAt = seconds
			if last then
				-- Which way the top of the body is going, against the hips.
				local hd = POINTS.head
				local dx = (points.x[hd] - last.x[hd]) - (hx - last.hx)
				local dz = (points.z[hd] - last.z[hd]) - (hz - last.hz)
				local long = math.sqrt(dx * dx + dz * dz)
				if long > 1e-6 then
					local lead = 0
					for side = 1, 2 do
						lead += ((points.x[HAND[side]] - points.x[SHOULDER[side]]) * dx
							+ (points.z[HAND[side]] - points.z[SHOULDER[side]]) * dz) / long / 2
					end
					seen.lead = lead
				end
			end
		end
		if trunk < 0.05 then
			seen.trunkAt = seen.trunkAt or seconds
		end
		-- (Or sat back on their hands, their seat just off it.)
		local down = trunk < 0.08 or math.min(clear(KNEE[1], radii.leg), clear(KNEE[2], radii.leg)) < 0.05
			or (hands < 0.05 and math.min(clear(HIP[1], radii.torso), clear(HIP[2], radii.torso)) < 0.3)
		if down then
			seen.downAt = seen.downAt or seconds
		end
		if last then
			local headDown = (last.head - head) / FRAME
			if head < 0.05 and not seen.headAt then
				seen.headAt = seconds
				seen.headHit = headDown
			end
			if head < 0.05 and rising == nil then
				seen.bumped = math.max(seen.bumped, headDown)
			end
			-- Limbs against the hips.
			if seconds >= 0.1 and rising == nil then
				local vhx, vhy, vhz = (hx - last.hx) / FRAME, (hy - last.hy) / FRAME, (hz - last.hz) / FRAME
				for _, index in { HAND[1], HAND[2], ANKLE[1], ANKLE[2] } do
					local vx = (points.x[index] - last.x[index]) / FRAME - vhx
					local vy = (points.y[index] - last.y[index]) / FRAME - vhy
					local vz = (points.z[index] - last.z[index]) / FRAME - vhz
					seen.flail = math.max(seen.flail, math.sqrt(vx * vx + vy * vy + vz * vz))
				end
			end
		end
		-- How far the trunk turns.
		local wx, wy, wz = sx - hx, sy - hy, sz - hz
		local long = math.sqrt(wx * wx + wy * wy + wz * wz)
		wx, wy, wz = wx / long, wy / long, wz / long
		-- Which way up: the angle of the chest from the sky.
		local ax, ay, az = points.x[SHOULDER[2]] - points.x[SHOULDER[1]], points.y[SHOULDER[2]] - points.y[SHOULDER[1]],
			points.z[SHOULDER[2]] - points.z[SHOULDER[1]]
		-- (The chest faces the way the spine is turned a quarter round the shoulders' line.)
		local cx, cy, cz = wy * az - wz * ay, wz * ax - wx * az, wx * ay - wy * ax
		local normal = terrain3d.snowSurfaceNormal(hx, -hz, "powder")
		local facing = math.acos(math.clamp((cx * normal.x + cy * normal.y + cz * normal.z)
			/ math.max(1e-6, math.sqrt(cx * cx + cy * cy + cz * cz)), -1, 1))
		if faced and rising == nil then
			seen.turns += math.abs(facing - faced) / (2 * math.pi)
		end
		faced = facing
		if spine and rising == nil then
			local angle = math.acos(math.clamp(wx * spine[1] + wy * spine[2] + wz * spine[3], -1, 1))
			table.insert(turned, angle)
			if #turned >= 6 then
				local sum = 0
				for index = #turned - 5, #turned do
					sum += turned[index]
				end
				seen.spin = math.max(seen.spin, sum / (6 * FRAME) / (2 * math.pi))
			end
		end
		spine = { wx, wy, wz }
		-- Sliding.
		if rising == nil and down and state.speed > 1.5 then
			seen.slid += FRAME
		end
		-- (Going down they are still on it: it comes up off the snow as they lie out.)
		if rising == nil and down and state.speed > 4 and seconds > seen.downAt + 0.25 then
			seen.fast += FRAME
			local low = math.huge
			for _, index in BOARD do
				low = math.min(low, clear(index, 0.02))
			end
			if low > 0.04 then
				seen.boardUp += FRAME
			end
		end

		local bx, by, bz = middle(points, POINTS.toe, POINTS.heel)
		local nx, nz = points.x[POINTS.nose] - points.x[POINTS.tail], points.z[POINTS.nose] - points.z[POINTS.tail]
		local snapshot = {
			x = table.clone(points.x), y = table.clone(points.y), z = table.clone(points.z),
			hx = hx, hy = hy, hz = hz, head = head,
		}
		table.insert(history, snapshot)
		local fastest = 0
		if last then
			for index = 1, #points.x do
				fastest = math.max(fastest, math.sqrt((points.x[index] - last.x[index]) ^ 2 + (points.y[index] - last.y[index]) ^ 2
					+ (points.z[index] - last.z[index]) ^ 2) / FRAME)
			end
		end
		if fall.resting(state) and rising == nil then
			local was = history[math.max(1, #history - 12)]
			local settled = 0
			for index = 1, #points.x do
				settled = math.max(settled, math.sqrt((points.x[index] - was.x[index]) ^ 2 + (points.y[index] - was.y[index]) ^ 2
					+ (points.z[index] - was.z[index]) ^ 2))
			end
			resting = {
				seconds = seconds,
				head = head + radii.head,
				hips = hy - snowAt(hx, hz),
				knees = math.min(clear(KNEE[1], 0), clear(KNEE[2], 0)),
				below = -(bz - hz),
				along = math.abs(nz) / math.max(1e-6, math.sqrt(nx * nx + nz * nz)),
				settled = settled,
				board = { x = bx, y = by, z = bz },
				yaw = math.atan2(nx, -nz),
				elbows = math.min(clear(ELBOW[1], 0), clear(ELBOW[2], 0)),
			}
		elseif rising ~= nil then
			local hopping = rising >= 1 or fall.spring(state) ~= 0 or #seen.off > 0
			table.insert(if hopping then seen.off else seen.up, {
				lift = fall.lift(state),
				spring = fall.spring(state),
				legs = (math.sqrt((points.x[HIP[1]] - points.x[ANKLE[1]]) ^ 2 + (points.y[HIP[1]] - points.y[ANKLE[1]]) ^ 2
					+ (points.z[HIP[1]] - points.z[ANKLE[1]]) ^ 2) + math.sqrt((points.x[HIP[2]] - points.x[ANKLE[2]]) ^ 2
					+ (points.y[HIP[2]] - points.y[ANKLE[2]]) ^ 2 + (points.z[HIP[2]] - points.z[ANKLE[2]]) ^ 2)) / 2,
				turned = fall.turned(state),
				pace = state.speed,
				rising = rising,
				head = head + radii.head,
				hips = hy - snowAt(hx, hz),
				hands = hands,
				knees = math.min(clear(KNEE[1], radii.leg), clear(KNEE[2], radii.leg)),
				board = { x = bx, y = by, z = bz },
				yaw = math.atan2(nx, -nz),
				hipsAt = { x = hx, z = hz },
				weight = math.sqrt((hx - bx) ^ 2 + (hz - bz) ^ 2),
				centre = centre(points, bx, bz),
				speed = fastest,
				low = math.min(clear(BOARD[1], 0), clear(BOARD[2], 0), clear(BOARD[3], 0), clear(BOARD[4], 0)),
			})
		end
		last = snapshot
		return nil
	end)
	seen.rest = resting
	return seen
end

-- The same, worked out once for each fall.
local watched = {}
function falls.seen(case)
	if not watched[case.name] then
		watched[case.name] = falls.watch(case)
	end
	return watched[case.name]
end

return falls
