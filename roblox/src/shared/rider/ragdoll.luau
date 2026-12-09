-- A rider's body with nothing holding it up. New for Roblox: the browser plays a
-- fall as a pose; here the body is let go and falls as a body does.
--
-- The body is eighteen points with weight, held together the way a rider is:
-- bones that keep their length, a pelvis and a chest hinged at the waist, joints
-- that only turn as far as a person's do, and a board that stays strapped to both
-- feet and is as stiff as a board. Each step the points fly on as they were going,
-- fall, and are then put right: bones to length, joints inside their limits, and
-- everything out of the snow, which rubs on whatever slides across it. A board
-- rubs little along its length and a lot across it, which is what turns a fall
-- into a tumble.
--
-- Everything is in metres and in the scene's axes (x across the hill, y up, z up
-- the hill), measured from the scene's own zero, not from the rider.

local js = require(script.Parent.Parent.js)
local THREE = require(script.Parent.Parent.three)
local rig = require(script.Parent.rig)
local skeleton = require(script.Parent.skeleton)

local ragdoll = {}

local SIZES = skeleton.SIZES
local sqrt, exp, abs = math.sqrt, math.exp, math.abs
local clamp = js.clamp

-- The points, lead side first where there are two.
local HIP, WAIST, SHOULDER, HEAD, KNEE, ELBOW, HAND, ANKLE = 1, 3, 4, 6, 7, 9, 11, 13
local NOSE, TAIL, TOE, HEEL = 15, 16, 17, 18
local COUNT = 18
-- An avatar's upper arm does not hang about the line from its shoulder to its elbow
-- (a block's shoulder is at its corner). Such a body has two points more, which no
-- frame of the skeleton's has: the middle of the top of each upper arm.
local TOP = COUNT + 1
local MOST = COUNT + 2
-- The points of the arms.
local ARM = { [ELBOW] = true, [ELBOW + 1] = true, [HAND] = true, [HAND + 1] = true, [TOP] = true, [TOP + 1] = true }
-- The middle of the chest: not a point of its own, but it too lies on the snow.
local CHEST = MOST + 1
ragdoll.COUNT = COUNT
ragdoll.POINTS = table.freeze({
	hips = table.freeze({ HIP, HIP + 1 }), waist = WAIST, shoulders = table.freeze({ SHOULDER, SHOULDER + 1 }),
	head = HEAD, knees = table.freeze({ KNEE, KNEE + 1 }), elbows = table.freeze({ ELBOW, ELBOW + 1 }),
	hands = table.freeze({ HAND, HAND + 1 }), ankles = table.freeze({ ANKLE, ANKLE + 1 }),
	nose = NOSE, tail = TAIL, toe = TOE, heel = HEEL,
})

-- The middle of the head above where it hinges on the chest.
local HEAD_UP = 0.13
-- Half the board's length and width, as it touches the snow (RIDING_CORNERS in the skeleton).
local BOARD_HALF = 0.97
local BOARD_EDGE = 0.2

--[[
	A build: how one body is put together, in metres. Its joints are given standing
	straight, measured from the middle of the hips with the chest facing +x and the
	trailing side at +z; its ankles from the middle of the board lying flat (toe edge
	at +x, tail at +z).
	  hips, shoulders     the lead side's, then the trailing side's
	  waist               where the chest hinges on the pelvis
	  neck                where the head hinges on the chest, measured from the waist
	  head                the middle of the head
	  thigh, shin, upperArm, forearm    (the forearm runs to the middle of the hand)
	  ankles              on the board, lead foot first
	  armTop              if the upper arm hangs beside its shoulder: `{ out, down }`, how
	                      far the middle of its top is from the shoulder, and from the elbow
	`ragdoll.RULE` is the rule rider's. An avatar's is read off its own joints
	(client/rig): it is the avatar that is seen lying on the snow, so it is the
	avatar's own body that falls.
]]
local RULE = table.freeze({
	hips = { { 0, 0, -SIZES.hipSocket }, { 0, 0, SIZES.hipSocket } },
	waist = { 0, SIZES.waist, 0 },
	shoulders = { { 0, SIZES.waist + SIZES.shoulderHeight, -rig.SHOULDER_SPAN },
		{ 0, SIZES.waist + SIZES.shoulderHeight, rig.SHOULDER_SPAN } },
	neck = { SIZES.neckForward, SIZES.neckHeight, 0 },
	head = { SIZES.neckForward, SIZES.waist + SIZES.neckHeight + HEAD_UP, 0 },
	thigh = SIZES.thigh, shin = SIZES.shin, upperArm = SIZES.upperArm, forearm = SIZES.forearm,
	ankles = { { 0, SIZES.ankleHeight, -SIZES.stance }, { 0, SIZES.ankleHeight, SIZES.stance } },
})
ragdoll.RULE = RULE

local function apart(a: { number }, b: { number }): number
	return sqrt((a[1] - b[1]) ^ 2 + (a[2] - b[2]) ^ 2 + (a[3] - b[3]) ^ 2)
end

-- What each point weighs, in kilograms, boots and bindings counted with the ankles.
-- (The last two are the tops of an avatar's upper arms.)
local WEIGHT = table.freeze({ 8, 8, 12, 8, 8, 5, 5, 5, 2.5, 2.5, 1.5, 1.5, 3, 3, 1.5, 1.5, 1.5, 1.5, 1, 1 })
-- (For whoever checks where the middle of a body's weight is.)
ragdoll.WEIGHT = WEIGHT
local INVERSE = table.create(MOST, 0)
for index, weight in WEIGHT do
	INVERSE[index] = 1 / weight
end

-- A snowboard boot holds the shin: it leans this far (radians) toward the toes,
-- toward the heels, and toward either end of the board, and no further. Each is
-- kept as how near the knee may come to that edge or end of the board, so that a
-- shin at its limit levers the board over, as it does.
local SHIN_TO_TOE, SHIN_TO_HEEL, SHIN_ALONG = 0.45, 0.2, 0.35
-- For the rule rider: how far back (metres) the chest may lean over the hips, a
-- thigh swing behind them, and a knee bend the wrong way.
local BACK_BEND = 0.2
local THIGH_BACK = 0.24
local KNEE_BACK = 0.12
-- A knee bends one way, and a boot holds the shin: so a thigh only swings so far
-- along the board. How far (metres) a hip may be from its own knee toward the other
-- foot, and away from it.
local THIGH_IN = 0.45
local THIGH_OUT = 0.12

local function sound(build): boolean
	if type(build) ~= "table" then
		return false
	end
	for _, name in { "thigh", "shin", "upperArm", "forearm" } do
		if not (js.isFinite(build[name]) and build[name] > 0.05 and build[name] < 3) then
			return false
		end
	end
	for _, place in { build.waist, build.neck, build.head, build.hips and build.hips[1], build.hips and build.hips[2],
		build.shoulders and build.shoulders[1], build.shoulders and build.shoulders[2],
		build.ankles and build.ankles[1], build.ankles and build.ankles[2] } do
		if type(place) ~= "table" or not (js.isFinite(place[1]) and js.isFinite(place[2]) and js.isFinite(place[3])) then
			return false
		end
	end
	local top = build.armTop
	if top ~= nil and not (type(top) == "table" and js.isFinite(top.out) and js.isFinite(top.down) and top.out > 0
		and top.down > 0) then
		return false
	end
	return apart(build.hips[1], build.hips[2]) > 0.02 and apart(build.shoulders[1], build.shoulders[2]) > 0.02
		and build.waist[2] > 0.01 and build.shoulders[1][2] > build.waist[2] + 0.05
end

-- A build laid out as the body is held together: where each point is standing
-- straight and on the board, the bones, and how far each joint gives.
local function laidOut(build)
	local straight = {
		[HIP] = build.hips[1], [HIP + 1] = build.hips[2], [WAIST] = build.waist,
		[SHOULDER] = build.shoulders[1], [SHOULDER + 1] = build.shoulders[2], [HEAD] = build.head,
	}
	local onBoard = {
		[ANKLE] = build.ankles[1], [ANKLE + 1] = build.ankles[2],
		[NOSE] = { 0, 0, -BOARD_HALF }, [TAIL] = { 0, 0, BOARD_HALF },
		[TOE] = { BOARD_EDGE, 0, 0 }, [HEEL] = { -BOARD_EDGE, 0, 0 },
	}
	-- How this body's legs, arms and trunk compare with the rule rider's.
	local leg = (build.thigh + build.shin) / (SIZES.thigh + SIZES.shin)
	local arm = (build.upperArm + build.forearm) / (SIZES.upperArm + SIZES.forearm)
	local trunk = ((build.shoulders[1][2] + build.shoulders[2][2]) / 2) / (SIZES.waist + SIZES.shoulderHeight)

	-- Bones and the board: pairs of points that stay one distance apart.
	local sticks: { { number } } = {}
	local function stick(a: number, b: number, length: number)
		table.insert(sticks, { a, b, length })
	end
	-- Joints that give: pairs that stay between two distances.
	local limits: { { number } } = {}
	local function limit(a: number, b: number, least: number, most: number?)
		table.insert(limits, { a, b, least, most or math.huge })
	end

	-- The pelvis and the chest are each stiff, and meet at the waist.
	stick(HIP, HIP + 1, apart(straight[HIP], straight[HIP + 1]))
	stick(SHOULDER, SHOULDER + 1, apart(straight[SHOULDER], straight[SHOULDER + 1]))
	for side = 0, 1 do
		stick(HIP + side, WAIST, apart(straight[HIP + side], straight[WAIST]))
		stick(SHOULDER + side, WAIST, apart(straight[SHOULDER + side], straight[WAIST]))
		stick(HEAD, SHOULDER + side, apart(straight[HEAD], straight[SHOULDER + side]))
		stick(HIP + side, KNEE + side, build.thigh)
		stick(KNEE + side, ANKLE + side, build.shin)
		stick(SHOULDER + side, ELBOW + side, build.upperArm)
		stick(ELBOW + side, HAND + side, build.forearm)
	end
	for first = ANKLE, HEEL - 1 do
		for second = first + 1, HEEL do
			stick(first, second, apart(onBoard[first], onBoard[second]))
		end
	end
	-- An upper arm that hangs beside its shoulder is stiff too, and stays outside the chest.
	local tops = build.armTop ~= nil and build.armTop.out > 0.03
	if tops then
		local span = apart(straight[SHOULDER], straight[SHOULDER + 1])
		for side = 0, 1 do
			stick(SHOULDER + side, TOP + side, build.armTop.out)
			stick(TOP + side, ELBOW + side, build.armTop.down)
			limit(TOP + side, SHOULDER + 1 - side, span + build.armTop.out * 0.5)
		end
	end

	-- The waist folds forward about as far as a toe-touch, twists about sixty degrees
	-- and hardly bends sideways: all three change how far each hip is from each shoulder.
	for side = 0, 1 do
		local same = apart(straight[HIP + side], straight[SHOULDER + side])
		local cross = apart(straight[HIP + side], straight[SHOULDER + 1 - side])
		limit(HIP + side, SHOULDER + side, same * 0.78, same * 1.035)
		limit(HIP + side, SHOULDER + 1 - side, cross * 0.75, cross * 1.02)
		-- An arm does not fold flat, a leg does not fold through itself, and a thigh
		-- stops at the chest.
		limit(SHOULDER + side, HAND + side, 0.3 * arm)
		limit(HIP + side, ANKLE + side, 0.5 * leg)
		limit(KNEE + side, SHOULDER + side, 0.36 * trunk)
	end
	-- The head nods about forty-five degrees either way.
	limit(HEAD, WAIST, apart(straight[HEAD], straight[WAIST]) * 0.92)

	for side = 0, 1 do
		local ankle = onBoard[ANKLE + side]
		local function kneeAt(toToe: number, along: number): { number }
			return { ankle[1] + build.shin * math.sin(toToe), ankle[2] + build.shin * math.cos(toToe) * math.cos(along),
				ankle[3] + build.shin * math.sin(along) }
		end
		limit(KNEE + side, TOE, apart(kneeAt(SHIN_TO_TOE, 0), onBoard[TOE]))
		limit(KNEE + side, HEEL, apart(kneeAt(-SHIN_TO_HEEL, 0), onBoard[HEEL]))
		limit(KNEE + side, NOSE, apart(kneeAt(0, -SHIN_ALONG), onBoard[NOSE]))
		limit(KNEE + side, TAIL, apart(kneeAt(0, SHIN_ALONG), onBoard[TAIL]))
	end

	return {
		build = build, straight = straight, onBoard = onBoard, sticks = sticks, limits = limits,
		count = if tops then MOST else COUNT,
		leg = leg, arm = arm, trunk = trunk,
		backBend = BACK_BEND * trunk, thighBack = THIGH_BACK * leg, kneeBack = KNEE_BACK * leg,
		thighIn = THIGH_IN * leg, thighOut = THIGH_OUT * leg,
	}
end

local RULE_BODY = laidOut(RULE)
local ON_BOARD = RULE_BODY.onBoard
ragdoll.ON_BOARD = ON_BOARD
-- (For whoever checks the rule rider's body: `{ a, b, length }` and `{ a, b, least, most }`.)
ragdoll.BONES = RULE_BODY.sticks
ragdoll.JOINTS = RULE_BODY.limits

-- How far the snow keeps each point's padding off it, unless the avatar says otherwise.
local RADII = table.freeze({ head = 0.15, torso = 0.14, arm = 0.08, leg = 0.12, boot = 0.1, board = 0.035 })
-- Limbs stay outside the body: each of these points is kept this far (as a share of
-- its own padding and the body's) from the middle of two others.
local CLEAR = {
	{ HAND, HEAD, HEAD, "arm", "head" }, { HAND, SHOULDER, SHOULDER + 1, "arm", "torso" },
	{ HAND, WAIST, WAIST, "arm", "torso" }, { HAND, HIP, HIP + 1, "arm", "torso" },
	{ ELBOW, SHOULDER, SHOULDER + 1, "arm", "torso" }, { ELBOW, WAIST, WAIST, "arm", "torso" },
	{ KNEE, SHOULDER, SHOULDER + 1, "leg", "torso" }, { KNEE, HEAD, HEAD, "leg", "head" },
}

local GRAVITY = 9.81
-- The longest step the body is moved in, and how many times a step is put right.
local STEP = 1 / 180
local PASSES = 3
-- How hard snow rubs on a body sliding over it, and on a board along its length
-- and across it.
local RUB = 0.7
local RUB_ALONG = 0.12
local RUB_ACROSS = 1.0
-- No rub takes more than this off a point's slide in one step (m/s): the snow gives
-- before a hand or the tip of a board stops dead under a whole body's weight.
local HARDEST = 2
-- Powder also drags on whatever ploughs through it (a share of its speed, each second).
local PLOUGH = 2.5
-- A body is not a chain: its muscles keep it together as it turns (a share of each
-- point's own flailing lost each second).
local TONE = 3.5
-- The middle of the body goes where the rules take the rider. Off that line to
-- begin with, it is drawn onto it at this rate (a share each second).
local GATHER = 3
-- Slower than this (m/s) for this long (s), the body is lying still.
local STILL = 0.25
local STILL_FOR = 0.25
-- No part of a body moves faster than this against the rest of it (m/s).
local FASTEST = 14
-- A rider rides a little in the snow, and may be let go there. The body comes up
-- out of it at this rate (m/s), and is not thrown out.
local SURFACING = 0.6

local function arrays(count: number)
	return { x = table.create(count, 0), y = table.create(count, 0), z = table.create(count, 0) }
end
ragdoll.arrays = function()
	return arrays(COUNT)
end

local scratch = THREE.Vector3.new()

-- Where the body's points are in a frame of the skeleton, by the scene's own zero.
function ragdoll.from(frame, into)
	local points = into or arrays(COUNT)
	local x, y, z = points.x, points.y, points.z
	local ox, oy, oz = frame.origin.x, frame.origin.y, frame.origin.z
	local joints, parts = frame.joints, frame.parts
	local function put(index: number, point)
		x[index], y[index], z[index] = ox + point.x, oy + point.y, oz + point.z
	end
	for side = 0, 1 do
		put(HIP + side, joints.hips[side + 1])
		put(SHOULDER + side, joints.shoulders[side + 1])
		put(KNEE + side, joints.knees[side + 1])
		put(ELBOW + side, joints.elbows[side + 1])
		put(HAND + side, joints.hands[side + 1])
	end
	put(WAIST, parts.chest.position)
	put(HEAD, scratch:set(0, HEAD_UP, 0):applyQuaternion(parts.head.rotation):add(parts.head.position))
	for index, place in ON_BOARD do
		put(index, scratch:set(place[1], place[2], place[3]):applyQuaternion(parts.board.rotation)
			:add(parts.board.position))
	end
	return points
end

-- The turn whose own x, y and z point along these three directions.
local function setBasis(q, xx, xy, xz, yx, yy, yz, zx, zy, zz)
	local trace = xx + yy + zz
	if trace > 0 then
		local s = 0.5 / sqrt(trace + 1)
		q:set((yz - zy) * s, (zx - xz) * s, (xy - yx) * s, 0.25 / s)
	elseif xx > yy and xx > zz then
		local s = 2 * sqrt(1 + xx - yy - zz)
		q:set(0.25 * s, (yx + xy) / s, (zx + xz) / s, (yz - zy) / s)
	elseif yy > zz then
		local s = 2 * sqrt(1 + yy - xx - zz)
		q:set((yx + xy) / s, 0.25 * s, (zy + yz) / s, (zx - xz) / s)
	else
		local s = 2 * sqrt(1 + zz - xx - yy)
		q:set((zx + xz) / s, (zy + yz) / s, 0.25 * s, (xy - yx) / s)
	end
	return q:normalize()
end

--[[
	`options.radii` is how thick the avatar is, in metres: any of `head`, `torso`,
	`arm`, `leg` (the rest are a rider's own). `options.build` is how it is put
	together (the rule rider's, unless it says).

	  start(now, before, seconds, velocity, had)
	                                let go: where the points are, and where they were
	                                `seconds` ago (or `before` nil and a `velocity`);
	                                `had` is where the rules had the rider then
	  step(seconds, ground, how)    a moment on; `ground.height(x, z)` and `ground.normal`
	  write(frame, x, z)            the body as a frame of the skeleton, from that origin
	  lying(normal)                 how it lies: which way the board points and how it is
	                                tipped, which side of it the hips are, and whether
	                                the rider faces the sky
	  pace(x, z)                    the whole body going on at the rules' speed
	  quiet()                       whether it has stopped moving
	  fit(radii, build)             how thick it is and how it is built, as the options
	  bones(), joints()             its own, as `ragdoll.BONES` and `ragdoll.JOINTS`
]]
function ragdoll.create(options: { radii: { [string]: number }?, build: any }?)
	local size = {}
	local radius = table.create(CHEST, 0)
	local laid = RULE_BODY
	-- How many points it has, and what they weigh together.
	local count, whole = COUNT, 0
	local self = {}

	-- How thick the body is: a rider's own, but for what `given` says of the avatar.
	function self.fit(given: { [string]: number }?, build: any)
		if build ~= nil and build ~= laid.build then
			laid = if build == RULE or not sound(build) then RULE_BODY else laidOut(build)
		end
		count, whole = laid.count, 0
		for index = 1, count do
			whole += WEIGHT[index]
		end
		for name, value in RADII do
			local told = given and given[name]
			size[name] = if js.isFinite(told) then clamp(told, 0.04, 0.45) else value
		end
		for side = 0, 1 do
			radius[HIP + side], radius[SHOULDER + side] = size.torso, size.torso
			radius[KNEE + side], radius[ELBOW + side], radius[HAND + side] = size.leg, size.arm, size.arm
			-- (A leg lies on the snow as thick as it is, but a boot strapped to a board
			-- lying flat does not hold the board up off it.)
			radius[ANKLE + side] = clamp(size.leg, size.boot, math.max(size.boot, laid.onBoard[ANKLE + side][2]))
		end
		radius[WAIST], radius[HEAD], radius[CHEST] = size.torso, size.head, size.torso
		radius[NOSE], radius[TAIL], radius[TOE], radius[HEEL] = size.board, size.board, size.board, size.board
		radius[TOP], radius[TOP + 1] = size.arm, size.arm
	end
	self.fit(options and options.radii, options and options.build)

	function self.bones()
		return laid.sticks
	end

	function self.joints()
		return laid.limits
	end

	function self.build()
		return laid.build
	end

	-- How thick it is: `{ head, torso, arm, leg, boot, board }`, metres.
	function self.size()
		return size
	end

	local at = arrays(MOST)
	local px, py, pz = at.x, at.y, at.z
	local was = arrays(MOST)
	local lx, ly, lz = was.x, was.y, was.z
	local going = arrays(MOST)
	local vx, vy, vz = going.x, going.y, going.z
	-- The snow under each point as the step began: its height and where that was.
	local snow, snowX, snowZ = table.create(CHEST, 0), table.create(CHEST, 0), table.create(CHEST, 0)
	-- How far the snow pushed each point back out this step (nothing: not touching).
	local pushed = table.create(CHEST, 0)
	-- How fast each point was leaving the snow before the step was put right.
	local leaving = table.create(MOST, 0)
	local still = 0
	-- How far in the snow the body was let go: nil until that has been measured.
	local sunk: number? = nil
	-- Where the rules last had the rider.
	local hadX: number?, hadZ: number? = nil, nil
	-- The turn (a quaternion) from the shape the body holds to the body as it is.
	local fx, fy, fz, fw = 0, 0, 0, 1
	-- How much of its weight was on the snow, last step, and whether its trunk was.
	local resting, trunkDown = 0, false

	local function hold(a: number, b: number, least: number, most: number)
		local dx, dy, dz = px[b] - px[a], py[b] - py[a], pz[b] - pz[a]
		local length = sqrt(dx * dx + dy * dy + dz * dz)
		if length < 1e-9 then
			return
		end
		local wanted = if length < least then least elseif length > most then most else length
		if wanted == length then
			return
		end
		local wa, wb = INVERSE[a], INVERSE[b]
		local share = (length - wanted) / (length * (wa + wb))
		px[a] += dx * share * wa
		py[a] += dy * share * wa
		pz[a] += dz * share * wa
		px[b] -= dx * share * wb
		py[b] -= dy * share * wb
		pz[b] -= dz * share * wb
	end

	-- Point `a` stays at least `least` further along (nx, ny, nz) than point `b`.
	local function ahead(a: number, b: number, nx: number, ny: number, nz: number, least: number)
		local short = least - ((px[a] - px[b]) * nx + (py[a] - py[b]) * ny + (pz[a] - pz[b]) * nz)
		if short <= 0 then
			return
		end
		local wa, wb = INVERSE[a], INVERSE[b]
		local move = short / (wa + wb)
		px[a] += nx * move * wa
		py[a] += ny * move * wa
		pz[a] += nz * move * wa
		px[b] -= nx * move * wb
		py[b] -= ny * move * wb
		pz[b] -= nz * move * wb
	end

	-- Point `i` stays at least `least` from the middle of points `a` and `b`.
	local function clear(i: number, a: number, b: number, least: number)
		local dx, dy, dz = px[i] - (px[a] + px[b]) / 2, py[i] - (py[a] + py[b]) / 2, pz[i] - (pz[a] + pz[b]) / 2
		local length = sqrt(dx * dx + dy * dy + dz * dz)
		if length >= least or length < 1e-9 then
			return
		end
		-- (Each of two points takes half of what their middle is moved.)
		local wi = INVERSE[i]
		local wa = if a == b then INVERSE[a] else INVERSE[a] / 2
		local wb = if a == b then 0 else INVERSE[b] / 2
		local move = (least - length) / (length * (wi + (if a == b then wa else (wa + wb) / 2)))
		px[i] += dx * move * wi
		py[i] += dy * move * wi
		pz[i] += dz * move * wi
		px[a] -= dx * move * wa
		py[a] -= dy * move * wa
		pz[a] -= dz * move * wa
		px[b] -= dx * move * wb
		py[b] -= dy * move * wb
		pz[b] -= dz * move * wb
	end

	-- The joints that turn only one way: the waist, the hips and the knees.
	local function hinges()
		-- Which way the pelvis faces: square to the line of the hips and to the spine.
		local zx, zy, zz = px[HIP + 1] - px[HIP], py[HIP + 1] - py[HIP], pz[HIP + 1] - pz[HIP]
		local ux, uy, uz = px[WAIST] - (px[HIP] + px[HIP + 1]) / 2, py[WAIST] - (py[HIP] + py[HIP + 1]) / 2,
			pz[WAIST] - (pz[HIP] + pz[HIP + 1]) / 2
		local fx, fy, fz = uy * zz - uz * zy, uz * zx - ux * zz, ux * zy - uy * zx
		local length = sqrt(fx * fx + fy * fy + fz * fz)
		if length > 1e-9 then
			fx, fy, fz = fx / length, fy / length, fz / length
			-- The chest leans back over the hips only so far.
			local short = -laid.backBend - (((px[SHOULDER] + px[SHOULDER + 1]) / 2 - px[WAIST]) * fx
				+ ((py[SHOULDER] + py[SHOULDER + 1]) / 2 - py[WAIST]) * fy
				+ ((pz[SHOULDER] + pz[SHOULDER + 1]) / 2 - pz[WAIST]) * fz)
			if short > 0 then
				local w1, w2, ww = INVERSE[SHOULDER] / 2, INVERSE[SHOULDER + 1] / 2, INVERSE[WAIST]
				local move = short / ((w1 + w2) / 2 + ww)
				px[SHOULDER] += fx * move * w1
				py[SHOULDER] += fy * move * w1
				pz[SHOULDER] += fz * move * w1
				px[SHOULDER + 1] += fx * move * w2
				py[SHOULDER + 1] += fy * move * w2
				pz[SHOULDER + 1] += fz * move * w2
				px[WAIST] -= fx * move * ww
				py[WAIST] -= fy * move * ww
				pz[WAIST] -= fz * move * ww
			end
			-- A thigh swings back behind the hips only so far.
			ahead(KNEE, HIP, fx, fy, fz, -laid.thighBack)
			ahead(KNEE + 1, HIP + 1, fx, fy, fz, -laid.thighBack)
		end
		-- Each hip stays more or less over its own knee, along the board.
		local ax, ay, az = px[TAIL] - px[NOSE], py[TAIL] - py[NOSE], pz[TAIL] - pz[NOSE]
		local long = sqrt(ax * ax + ay * ay + az * az)
		if long > 1e-9 then
			ax, ay, az = ax / long, ay / long, az / long
			ahead(HIP, KNEE, ax, ay, az, -laid.thighOut)
			ahead(KNEE, HIP, ax, ay, az, -laid.thighIn)
			ahead(KNEE + 1, HIP + 1, ax, ay, az, -laid.thighOut)
			ahead(HIP + 1, KNEE + 1, ax, ay, az, -laid.thighIn)
		end
		-- A knee folds the heel toward the seat, never the other way: the hip stays
		-- behind the line of the shin, as the board's toe edge sees it.
		local tx, ty, tz = px[TOE] - px[HEEL], py[TOE] - py[HEEL], pz[TOE] - pz[HEEL]
		for side = 0, 1 do
			local knee, ankle = KNEE + side, ANKLE + side
			local sx, sy, sz = px[knee] - px[ankle], py[knee] - py[ankle], pz[knee] - pz[ankle]
			local along = (tx * sx + ty * sy + tz * sz) / math.max(1e-9, sx * sx + sy * sy + sz * sz)
			local ox, oy, oz = tx - sx * along, ty - sy * along, tz - sz * along
			local out = sqrt(ox * ox + oy * oy + oz * oz)
			if out > 1e-9 then
				ahead(knee, HIP + side, ox / out, oy / out, oz / out, -laid.kneeBack)
			end
		end
	end

	-- Out of the snow. `nx, ny, nz` is the snow's normal.
	local function rest(nx: number, ny: number, nz: number)
		for index = 1, count do
			local deep = radius[index] - ((py[index] - snow[index]) * ny + (px[index] - snowX[index]) * nx
				+ (pz[index] - snowZ[index]) * nz)
			if deep > 0 then
				px[index] += nx * deep
				py[index] += ny * deep
				pz[index] += nz * deep
				pushed[index] += deep
			end
		end
		local a, b = SHOULDER, SHOULDER + 1
		local deep = radius[CHEST] - (((py[a] + py[b]) / 2 - snow[CHEST]) * ny + ((px[a] + px[b]) / 2 - snowX[CHEST]) * nx
			+ ((pz[a] + pz[b]) / 2 - snowZ[CHEST]) * nz)
		if deep > 0 then
			for point = a, b do
				px[point] += nx * deep
				py[point] += ny * deep
				pz[point] += nz * deep
			end
			pushed[CHEST] += deep
		end
	end

	-- The middle of the body's weight, with `board` of the way to the board's middle.
	local function middle(board: number): (number, number)
		local x, z = 0, 0
		for index = 1, count do
			x += px[index] * WEIGHT[index]
			z += pz[index] * WEIGHT[index]
		end
		x, z = x / whole, z / whole
		local bx, bz = (px[NOSE] + px[TAIL]) / 2, (pz[NOSE] + pz[TAIL]) / 2
		return x + (bx - x) * board, z + (bz - z) * board
	end

	-- The body going as one piece: the middle of its weight, how fast that is going,
	-- and how fast the whole turns about it (nothing more, if it cannot be told).
	local function turning(): (number, number, number, number, number, number, number?, number?, number?)
		local cx, cy, cz, mx, my, mz = 0, 0, 0, 0, 0, 0
		for index = 1, count do
			local weight = WEIGHT[index]
			cx += px[index] * weight
			cy += py[index] * weight
			cz += pz[index] * weight
			mx += vx[index] * weight
			my += vy[index] * weight
			mz += vz[index] * weight
		end
		cx, cy, cz, mx, my, mz = cx / whole, cy / whole, cz / whole, mx / whole, my / whole, mz / whole
		-- How hard the whole is turning, and how hard it is to turn.
		local hx, hy, hz = 0, 0, 0
		local ixx, iyy, izz, ixy, ixz, iyz = 0, 0, 0, 0, 0, 0
		for index = 1, count do
			local weight = WEIGHT[index]
			local rx, ry, rz = px[index] - cx, py[index] - cy, pz[index] - cz
			local ux, uy, uz = vx[index] - mx, vy[index] - my, vz[index] - mz
			hx += (ry * uz - rz * uy) * weight
			hy += (rz * ux - rx * uz) * weight
			hz += (rx * uy - ry * ux) * weight
			ixx += (ry * ry + rz * rz) * weight
			iyy += (rx * rx + rz * rz) * weight
			izz += (rx * rx + ry * ry) * weight
			ixy -= rx * ry * weight
			ixz -= rx * rz * weight
			iyz -= ry * rz * weight
		end
		local c11, c12, c13 = iyy * izz - iyz * iyz, ixz * iyz - ixy * izz, ixy * iyz - ixz * iyy
		local c22, c23, c33 = ixx * izz - ixz * ixz, ixy * ixz - ixx * iyz, ixx * iyy - ixy * ixy
		local det = ixx * c11 + ixy * c12 + ixz * c13
		if abs(det) < 1e-9 then
			return cx, cy, cz, mx, my, mz
		end
		return cx, cy, cz, mx, my, mz, (c11 * hx + c12 * hy + c13 * hz) / det, (c12 * hx + c22 * hy + c23 * hz) / det,
			(c13 * hx + c23 * hy + c33 * hz) / det
	end

	-- The body's turning as one piece, taken as a share from each point's own flailing;
	-- and `calm` of that turning itself taken off (the snow's work on a body lying on it).
	local function tone(share: number, calm: number, quick: number?)
		local cx, cy, cz, mx, my, mz, wx, wy, wz = turning()
		if not (wx and wy and wz) then
			return
		end
		for index = 1, count do
			local rx, ry, rz = px[index] - cx, py[index] - cy, pz[index] - cz
			local tx, ty, tz = wy * rz - wz * ry, wz * rx - wx * rz, wx * ry - wy * rx
			vx[index] += (mx + tx - vx[index]) * share - tx * calm
			vy[index] += (my + ty - vy[index]) * share - ty * calm
			vz[index] += (mz + tz - vz[index]) * share - tz * calm
			if quick and ARM[index] then
				-- An arm is brought to where it should be, not snapped there.
				local ux, uy, uz = vx[index] - mx - tx, vy[index] - my - ty, vz[index] - mz - tz
				local own = sqrt(ux * ux + uy * uy + uz * uz)
				if own > quick then
					local kept = math.max(0, quick) / own
					vx[index], vy[index], vz[index] = mx + tx + ux * kept, my + ty + uy * kept, mz + tz + uz * kept
				end
			end
		end
	end

	-- The whole body turned by `angle` about the line (nx, ny, nz) through the middle
	-- of its weight, what it has of its own going turned with it: brought round, not spun.
	local function turnAbout(angle: number, nx: number, ny: number, nz: number)
		local cx, cy, cz, mx, my, mz = 0, 0, 0, 0, 0, 0
		for index = 1, count do
			local weight = WEIGHT[index]
			cx += px[index] * weight
			cy += py[index] * weight
			cz += pz[index] * weight
			mx += vx[index] * weight
			my += vy[index] * weight
			mz += vz[index] * weight
		end
		cx, cy, cz, mx, my, mz = cx / whole, cy / whole, cz / whole, mx / whole, my / whole, mz / whole
		local c, sn = math.cos(angle), math.sin(angle)
		local function turned(x: number, y: number, z: number): (number, number, number)
			local along = (x * nx + y * ny + z * nz) * (1 - c)
			return x * c + (ny * z - nz * y) * sn + nx * along, y * c + (nz * x - nx * z) * sn + ny * along,
				z * c + (nx * y - ny * x) * sn + nz * along
		end
		for index = 1, count do
			local x, y, z = turned(px[index] - cx, py[index] - cy, pz[index] - cz)
			px[index], py[index], pz[index] = cx + x, cy + y, cz + z
			x, y, z = turned(vx[index] - mx, vy[index] - my, vz[index] - mz)
			vx[index], vy[index], vz[index] = mx + x, my + y, mz + z
		end
	end

	-- Each point pulled toward where the shape has it: the shape put where the body
	-- is, turned as `turn` says or (without it) as it lies best on the body as it is,
	-- so that the body as a whole is not moved by holding itself, nor (without a
	-- turn) turned.
	local function holdShape(shape, hold, h: number, turn)
		local mass, cx, cy, cz, qx, qy, qz = 0, 0, 0, 0, 0, 0, 0
		for index = 1, count do
			if shape.x[index] ~= nil then
				local weight = WEIGHT[index]
				mass += weight
				cx += px[index] * weight
				cy += py[index] * weight
				cz += pz[index] * weight
				qx += shape.x[index] * weight
				qy += shape.y[index] * weight
				qz += shape.z[index] * weight
			end
		end
		if mass <= 0 then
			return
		end
		cx, cy, cz, qx, qy, qz = cx / mass, cy / mass, cz / mass, qx / mass, qy / mass, qz / mass
		-- How the body lies against the shape (the sum of each point's place in one
		-- times its place in the other).
		local a11, a12, a13, a21, a22, a23, a31, a32, a33 = 0, 0, 0, 0, 0, 0, 0, 0, 0
		for index = 1, count do
			if shape.x[index] ~= nil then
				local weight = WEIGHT[index]
				local ux, uy, uz = (px[index] - cx) * weight, (py[index] - cy) * weight, (pz[index] - cz) * weight
				local wx, wy, wz = shape.x[index] - qx, shape.y[index] - qy, shape.z[index] - qz
				a11 += ux * wx
				a12 += ux * wy
				a13 += ux * wz
				a21 += uy * wx
				a22 += uy * wy
				a23 += uy * wz
				a31 += uz * wx
				a32 += uz * wy
				a33 += uz * wz
			end
		end
		-- The turn that fits best, found from the last one (it changes little in a step).
		local r11, r12, r13, r21, r22, r23, r31, r32, r33
		local passes = 3
		if turn then
			fx, fy, fz, fw = turn.x, turn.y, turn.z, turn.w
			passes = 1
		end
		for pass = 1, passes do
			local xx, yy, zz, xy, xz, yz = fx * fx, fy * fy, fz * fz, fx * fy, fx * fz, fy * fz
			local wx, wy, wz = fw * fx, fw * fy, fw * fz
			r11, r12, r13 = 1 - 2 * (yy + zz), 2 * (xy - wz), 2 * (xz + wy)
			r21, r22, r23 = 2 * (xy + wz), 1 - 2 * (xx + zz), 2 * (yz - wx)
			r31, r32, r33 = 2 * (xz - wy), 2 * (yz + wx), 1 - 2 * (xx + yy)
			if pass == passes then
				break
			end
			local ox = (r21 * a31 - r31 * a21) + (r22 * a32 - r32 * a22) + (r23 * a33 - r33 * a23)
			local oy = (r31 * a11 - r11 * a31) + (r32 * a12 - r12 * a32) + (r33 * a13 - r13 * a33)
			local oz = (r11 * a21 - r21 * a11) + (r12 * a22 - r22 * a12) + (r13 * a23 - r23 * a13)
			local scale = abs(r11 * a11 + r21 * a21 + r31 * a31 + r12 * a12 + r22 * a22 + r32 * a32
				+ r13 * a13 + r23 * a23 + r33 * a33) + 1e-9
			ox, oy, oz = ox / scale, oy / scale, oz / scale
			local angle = sqrt(ox * ox + oy * oy + oz * oz)
			if angle < 1e-9 then
				continue
			end
			local half = math.sin(angle / 2) / angle
			local bx, by, bz, bw = ox * half, oy * half, oz * half, math.cos(angle / 2)
			fx, fy, fz, fw = bw * fx + bx * fw + by * fz - bz * fy, bw * fy - bx * fz + by * fw + bz * fx,
				bw * fz + bx * fy - by * fx + bz * fw, bw * fw - bx * fx - by * fy - bz * fz
			local length = sqrt(fx * fx + fy * fy + fz * fz + fw * fw)
			fx, fy, fz, fw = fx / length, fy / length, fz / length, fw / length
		end
		local each = type(hold) == "table"
		local sx, sy, sz, moved = 0, 0, 0, 0
		for index = 1, count do
			if shape.x[index] ~= nil then
				local rate = if each then hold[index] or 0 else hold
				local pull = math.min(1, (rate * h) ^ 2)
				local wx, wy, wz = shape.x[index] - qx, shape.y[index] - qy, shape.z[index] - qz
				local dx = (cx + r11 * wx + r12 * wy + r13 * wz - px[index]) * pull
				local dy = (cy + r21 * wx + r22 * wy + r23 * wz - py[index]) * pull
				local dz = (cz + r31 * wx + r32 * wy + r33 * wz - pz[index]) * pull
				px[index] += dx
				py[index] += dy
				pz[index] += dz
				local weight = WEIGHT[index]
				sx += dx * weight
				sy += dy * weight
				sz += dz * weight
				moved += weight
			end
		end
		-- (Pulled harder in one place than another, the whole is still not moved.)
		sx, sy, sz = sx / moved, sy / moved, sz / moved
		for index = 1, count do
			if shape.x[index] ~= nil then
				px[index] -= sx
				py[index] -= sy
				pz[index] -= sz
			end
		end
	end

	function self.start(now, before, seconds: number?, velocity: { x: number, y: number, z: number }?,
		had: { x: number, z: number }?)
		local mx, my, mz = 0, 0, 0
		for index = 1, count do
			if now.x[index] == nil then
				-- (The top of an upper arm nobody said: beside its shoulder, going as it goes.)
				local own, other = SHOULDER + (index - TOP), SHOULDER + 1 - (index - TOP)
				local ox, oy, oz = px[own] - px[other], py[own] - py[other], pz[own] - pz[other]
				local out = laid.build.armTop.out / math.max(1e-9, sqrt(ox * ox + oy * oy + oz * oz))
				px[index], py[index], pz[index] = px[own] + ox * out, py[own] + oy * out, pz[own] + oz * out
				vx[index], vy[index], vz[index] = vx[own], vy[own], vz[own]
				mx += vx[index] * WEIGHT[index]
				my += vy[index] * WEIGHT[index]
				mz += vz[index] * WEIGHT[index]
				continue
			end
			px[index], py[index], pz[index] = now.x[index], now.y[index], now.z[index]
			if before and before.x[index] ~= nil and seconds and seconds > 0 then
				vx[index] = (now.x[index] - before.x[index]) / seconds
				vy[index] = (now.y[index] - before.y[index]) / seconds
				vz[index] = (now.z[index] - before.z[index]) / seconds
			elseif velocity then
				vx[index], vy[index], vz[index] = velocity.x, velocity.y, velocity.z
			else
				vx[index], vy[index], vz[index] = 0, 0, 0
			end
			mx += vx[index] * WEIGHT[index]
			my += vy[index] * WEIGHT[index]
			mz += vz[index] * WEIGHT[index]
		end
		-- A pose that jumped between two frames is not a limb moving that fast.
		mx, my, mz = mx / whole, my / whole, mz / whole
		for index = 1, count do
			local ux, uy, uz = vx[index] - mx, vy[index] - my, vz[index] - mz
			local speed = sqrt(ux * ux + uy * uy + uz * uz)
			if speed > FASTEST then
				local kept = FASTEST / speed
				vx[index], vy[index], vz[index] = mx + ux * kept, my + uy * kept, mz + uz * kept
			end
		end
		still = 0
		sunk = nil
		hadX, hadZ = if had then had.x else nil, if had then had.z else nil
		resting, trunkDown = 0, false
		local lain = self.along(nil)
		fx, fy, fz, fw = lain.x, lain.y, lain.z, lain.w
	end

	-- The body as a whole goes on at (x, z) m/s across the snow, as the rules have
	-- the rider going: slower than it was, if what knocked them down took speed off
	-- them. Its going down or up with the hill changes in step; its turning and its
	-- flailing are left as they are.
	function self.pace(x: number, z: number, normal: { x: number, y: number, z: number }?)
		local mx, my, mz = 0, 0, 0
		for index = 1, count do
			mx += vx[index] * WEIGHT[index]
			my += vy[index] * WEIGHT[index]
			mz += vz[index] * WEIGHT[index]
		end
		mx, my, mz = mx / whole, my / whole, mz / whole
		local was = sqrt(mx * mx + mz * mz)
		local share = if was > 0.5 then clamp(sqrt(x * x + z * z) / was, 0, 1.5) else 1
		-- (One that was going nowhere is set going along the snow, if `normal` says how it lies.)
		local along = if was > 0.5 or not normal then my * share
			else -(normal.x * x + normal.z * z) / math.max(0.2, normal.y)
		for index = 1, count do
			vx[index] += x - mx
			vy[index] += along - my
			vz[index] += z - mz
		end
	end

	-- Somebody going down is not a thing thrown: however they were spinning or
	-- throwing themselves about when they were let go, the whole of them turns no
	-- faster than `spin` (radians a second), and no part of them goes faster than
	-- `flail` (m/s) against the rest.
	function self.calm(spin: number, flail: number)
		local cx, cy, cz, mx, my, mz, wx, wy, wz = turning()
		if not (wx and wy and wz) then
			return
		end
		local fast = sqrt(wx * wx + wy * wy + wz * wz)
		local kept = if fast > spin then math.max(0, spin) / fast else 1
		for index = 1, count do
			local rx, ry, rz = px[index] - cx, py[index] - cy, pz[index] - cz
			local tx, ty, tz = wy * rz - wz * ry, wz * rx - wx * rz, wx * ry - wy * rx
			local ux, uy, uz = vx[index] - mx - tx, vy[index] - my - ty, vz[index] - mz - tz
			local own = sqrt(ux * ux + uy * uy + uz * uz)
			local share = if own > flail then math.max(0, flail) / own else 1
			vx[index] = mx + tx * kept + ux * share
			vy[index] = my + ty * kept + uy * share
			vz[index] = mz + tz * kept + uz * share
		end
	end

	--[[
		A moment on. `how.toward`, `{ x, z }`, is where the rules have the rider now:
		the middle of the body is carried along with it, wherever the rest tumbles.
		`how.board` (0 to 1) moves that middle toward the board's, and `how.gather` is how
		fast (a share each second, `GATHER` at the least) whatever is between that middle
		and the rider is made up. `how.targets`, with
		`how.rate`, is a pose the body pulls itself toward (a share of the way each second).

		A body is not a rag: it holds itself. `how.shape` is the shape it holds, as
		points, and `how.hold` how hard, as a number or one for each point: the rate
		(1/s) of a muscle that goes to the shape and stops there, and `how.quick` the
		fastest (m/s) an arm goes against the rest of it while it does: far from where
		it should be, it is brought there and not snapped there. Where the body is, is
		left alone. With `how.turn` (a turn, as `along` gives one) the shape is held
		that way round: up on its knees, or sat, or lying on the snow, as the shape is
		made. Without it the body's own turning is left alone too, and only its bending
		is pulled. `how.firm` and `how.steady` are how fast (a share each second) a
		limb's own swinging, and the whole body's turning, are lost while it holds
		itself. `how.settle` is how fast lying on the snow takes the turning out of it,
		and `how.swing`, `{ x, z, rate }`, the way along the snow it brings its feet
		round to (radians a second at most) while it is on the snow.
	]]
	function self.step(seconds: number, ground, how)
		local delta = clamp(js.finiteOr(seconds, 0), 0, 0.1)
		if delta <= 0 then
			return
		end
		local steps = math.ceil(delta / STEP - 1e-6)
		local h = delta / steps
		local nx, ny, nz = ground.normal.x, ground.normal.y, ground.normal.z
		local height = ground.height
		local toward = how and how.toward
		local board = clamp(js.finiteOr(how and how.board, 0), 0, 1)
		local closing = math.max(GATHER, js.finiteOr(how and how.gather, 0))
		local targets = how and how.targets
		local shape = how and how.shape
		local strength = how and how.hold or 0
		local settle = math.max(0, js.finiteOr(how and how.settle, 0))
		local steady = math.max(0, js.finiteOr(how and how.steady, 0))
		local turn = how and how.turn
		local swing = how and how.swing
		local quick = how and how.quick
		-- (A body holding a shape lets its limbs flail that much less.)
		local firm = if shape then math.max(TONE, js.finiteOr(how.firm, TONE)) else TONE
		-- Pulling toward a pose is a muscle's work, not a spring's: the body goes to the
		-- pose at `how.rate` and stops there, without swinging past it.
		local reach = if targets then 1 - exp(-math.max(0, js.finiteOr(how.rate, 0)) * h) else 0
		local pull, slowed = reach * reach, (1 - reach) / (1 + reach)
		-- (Not knowing where the rider was, the body is left to its own way for a step.)
		local fromX, fromZ = hadX, hadZ
		local deep = sunk
		if not deep then
			deep = 0
			for index = 1, count do
				deep = math.max(deep, radius[index] / math.max(0.2, ny) - (py[index] - height(px[index], pz[index])))
			end
			deep = math.min(deep, 1)
		end
		for sub = 1, steps do
			deep = math.max(0, deep - SURFACING * h)
			local beganX, beganZ = middle(board)
			-- How fast the whole body is falling as the step begins.
			local falling = 0
			for index = 1, count do
				falling += vy[index] * WEIGHT[index]
			end
			falling /= whole
			-- How hard the body is going (twice its energy, times the step squared) left
			-- to itself: with its weight, and whatever it is pulling itself toward.
			local energy = 0
			-- And how fast it is leaving the snow as a whole, left to itself.
			local rising = 0
			for index = 1, count do
				vy[index] -= GRAVITY * h
				lx[index], ly[index], lz[index] = px[index], py[index], pz[index]
				if targets then
					vx[index] *= slowed
					vy[index] *= slowed
					vz[index] *= slowed
				end
				px[index] += vx[index] * h
				py[index] += vy[index] * h
				pz[index] += vz[index] * h
				if targets and targets.x[index] ~= nil then
					px[index] += (targets.x[index] - px[index]) * pull
					py[index] += (targets.y[index] - py[index]) * pull
					pz[index] += (targets.z[index] - pz[index]) * pull
				end
			end
			if shape then
				holdShape(shape, strength, h, turn)
			end
			for index = 1, count do
				energy += ((px[index] - lx[index]) ^ 2 + (py[index] - ly[index]) ^ 2 + (pz[index] - lz[index]) ^ 2)
					* WEIGHT[index]
				local out = ((px[index] - lx[index]) * nx + (py[index] - ly[index]) * ny + (pz[index] - lz[index]) * nz) / h
				rising += out * WEIGHT[index]
				leaving[index] = math.max(0, out)
				snowX[index], snowZ[index] = px[index], pz[index]
				snow[index] = height(px[index], pz[index]) - deep
				pushed[index] = 0
			end
			snowX[CHEST], snowZ[CHEST] = (px[SHOULDER] + px[SHOULDER + 1]) / 2, (pz[SHOULDER] + pz[SHOULDER + 1]) / 2
			snow[CHEST] = height(snowX[CHEST], snowZ[CHEST]) - deep
			pushed[CHEST] = 0

			for _ = 1, PASSES do
				for _, bone in laid.sticks do
					hold(bone[1], bone[2], bone[3], bone[3])
				end
				for _, joint in laid.limits do
					hold(joint[1], joint[2], joint[3], joint[4])
				end
				hinges()
				for _, pair in CLEAR do
					-- (By the rule rider's own build: an avatar is drawn from which way a
					-- limb points, and a thicker one must not hold its arms out.)
					local least = RADII[pair[4]] + RADII[pair[5]]
					clear(pair[1], pair[2], pair[3], least)
					clear(pair[1] + 1, pair[2], pair[3], least)
				end
				rest(nx, ny, nz)
			end

			-- Bones, joints and snow turn a body's going; they never add to it. Where
			-- putting the body right would leave it going harder than it was (joints that
			-- cannot all be satisfied at once fling a limb), the body as a whole goes on
			-- as it is and its parts keep only what there is to go round: it is put right
			-- more slowly instead.
			local dx, dy, dz = 0, 0, 0
			for index = 1, count do
				dx += (px[index] - lx[index]) * WEIGHT[index]
				dy += (py[index] - ly[index]) * WEIGHT[index]
				dz += (pz[index] - lz[index]) * WEIGHT[index]
			end
			dx, dy, dz = dx / whole, dy / whole, dz / whole
			local within = 0
			for index = 1, count do
				within += ((px[index] - lx[index] - dx) ^ 2 + (py[index] - ly[index] - dy) ^ 2
					+ (pz[index] - lz[index] - dz) ^ 2) * WEIGHT[index]
			end
			local spare = math.max(0, energy - (dx * dx + dy * dy + dz * dz) * whole)
			if within > spare and within > 1e-18 then
				local kept = sqrt(spare / within)
				for index = 1, count do
					px[index] = lx[index] + dx + (px[index] - lx[index] - dx) * kept
					py[index] = ly[index] + dy + (py[index] - ly[index] - dy) * kept
					pz[index] = lz[index] + dz + (pz[index] - lz[index] - dz) * kept
				end
				rest(nx, ny, nz)
			end

			-- Carried along with the rider the rules are moving.
			if toward and fromX and fromZ then
				local share = sub / steps
				local nowX, nowZ = fromX + (toward.x - fromX) * share, fromZ + (toward.z - fromZ) * share
				local lastX = fromX + (toward.x - fromX) * (sub - 1) / steps
				local lastZ = fromZ + (toward.z - fromZ) * (sub - 1) / steps
				local wantX, wantZ = beganX + nowX - lastX, beganZ + nowZ - lastZ
				local gather = 1 - exp(-closing * h)
				wantX += (nowX - wantX) * gather
				wantZ += (nowZ - wantZ) * gather
				local isX, isZ = middle(board)
				for index = 1, count do
					px[index] += wantX - isX
					pz[index] += wantZ - isZ
				end
			end

			-- The board's length, for the snow's rub on it.
			local ax, ay, az = px[TAIL] - px[NOSE], py[TAIL] - py[NOSE], pz[TAIL] - pz[NOSE]
			local long = math.max(1e-9, sqrt(ax * ax + ay * ay + az * az))
			ax, ay, az = ax / long, ay / long, az / long
			local plough = exp(-PLOUGH * h)
			local fastest = 0
			local carriedX, carriedZ = 0, 0
			if toward and fromX and fromZ then
				carriedX, carriedZ = (toward.x - fromX) / delta, (toward.z - fromZ) / delta
			end
			-- How hard the snow is holding the body up: what it took off the whole body's
			-- fall this step, gravity included. Whatever is touching the snow shares that
			-- by weight, however little of the body it is, and is rubbed that hard.
			local landed, touching = 0, 0
			for index = 1, count do
				vx[index], vy[index], vz[index] = (px[index] - lx[index]) / h, (py[index] - ly[index]) / h,
					(pz[index] - lz[index]) / h
				landed += vy[index] * WEIGHT[index]
				if pushed[index] > 0 or ((index == SHOULDER or index == SHOULDER + 1) and pushed[CHEST] > 0) then
					touching += WEIGHT[index]
				end
			end
			local grip = if touching > 0
				then math.max(0, landed / whole - falling + GRAVITY * h) * whole / touching
				else 0
			for index = 1, count do
				local ux, uy, uz = vx[index], vy[index], vz[index]
				local push = pushed[index]
				if index == SHOULDER or index == SHOULDER + 1 then
					push = math.max(push, pushed[CHEST])
				end
				if push > 0 then
					-- On the snow: no bounce, and what slides is rubbed.
					local into = ux * nx + uy * ny + uz * nz
					local tx, ty, tz = ux - into * nx, uy - into * ny, uz - into * nz
					if index >= NOSE and index <= HEEL then
						local run = tx * ax + ty * ay + tz * az
						local sx, sy, sz = tx - ax * run, ty - ay * run, tz - az * run
						local side = sqrt(sx * sx + sy * sy + sz * sz)
						local keptRun = if abs(run) > 1e-9
							then math.max(0, abs(run) - math.min(HARDEST, RUB_ALONG * grip)) / abs(run) else 0
						local keptSide = if side > 1e-9
							then math.max(0, side - math.min(HARDEST, RUB_ACROSS * grip)) / side else 0
						tx, ty, tz = ax * run * keptRun + sx * keptSide, ay * run * keptRun + sy * keptSide,
							az * run * keptRun + sz * keptSide
					else
						local slide = sqrt(tx * tx + ty * ty + tz * tz)
						local kept = if slide > 1e-9 then math.max(0, slide - math.min(HARDEST, RUB * grip)) / slide else 0
						tx, ty, tz = tx * kept * plough, ty * kept * plough, tz * kept * plough
					end
					-- (Lifted out of the snow it is not thrown out of it: it leaves no
					-- faster than it was already leaving.)
					into = clamp(into, 0, leaving[index])
					ux, uy, uz = tx + into * nx, ty + into * ny, tz + into * nz
				end
				vx[index], vy[index], vz[index] = ux, uy, uz
			end
			-- The snow holds a body up and turns it; it does not throw it. However the
			-- body presses on it (a joint put right against the snow levers the rest of
			-- the body away; a bump slid over knocks up what meets it), the body as a
			-- whole is left going away from the snow no faster than it was left to itself.
			if touching > 0 then
				local thrown = 0
				for index = 1, count do
					thrown += (vx[index] * nx + vy[index] * ny + vz[index] * nz) * WEIGHT[index]
				end
				thrown = (thrown - math.max(0, rising)) / whole
				if thrown > 0 then
					for index = 1, count do
						vx[index] -= nx * thrown
						vy[index] -= ny * thrown
						vz[index] -= nz * thrown
					end
				end
			end
			for index = 1, count do
				fastest = math.max(fastest, sqrt((vx[index] - carriedX) ^ 2 + vy[index] ^ 2 + (vz[index] - carriedZ) ^ 2))
			end
			resting = touching / whole
			trunkDown = pushed[HIP] > 0 or pushed[HIP + 1] > 0 or pushed[WAIST] > 0 or pushed[SHOULDER] > 0
				or pushed[SHOULDER + 1] > 0 or pushed[CHEST] > 0
			tone(1 - exp(-firm * h), 1 - exp(-(settle * resting + steady) * h), quick)
			if swing and touching > 0 then
				-- Which way its feet are from its hips along the snow, and how far round
				-- that is from where they are wanted.
				local ox = (px[NOSE] + px[TAIL] - px[HIP] - px[HIP + 1]) / 2
				local oz = (pz[NOSE] + pz[TAIL] - pz[HIP] - pz[HIP + 1]) / 2
				if ox * ox + oz * oz > 0.01 and swing.x * swing.x + swing.z * swing.z > 1e-6 then
					-- (Seen from above the snow: turning by `off` about its normal brings them round.)
					local off = math.atan2(oz * swing.x - ox * swing.z, ox * swing.x + oz * swing.z)
					local most = math.max(0, js.finiteOr(swing.rate, 0)) * h
					-- (Eased in as it comes round, so that it stops there.)
					turnAbout(clamp(off * (1 - exp(-6 * h)), -most, most), nx, ny, nz)
				end
			end
			still = if fastest < STILL then still + h else 0
		end
		sunk = deep
		if toward then
			hadX, hadZ = toward.x, toward.z
		end
	end

	-- However hard they came down, the snow and their legs have taken it: the whole
	-- of them is left going into the snow no faster than `most` (m/s).
	function self.land(most: number, normal: { x: number, y: number, z: number }?)
		local nx, ny, nz = 0, 1, 0
		if normal then
			nx, ny, nz = normal.x, normal.y, normal.z
		end
		local into = 0
		for index = 1, count do
			into -= (vx[index] * nx + vy[index] * ny + vz[index] * nz) * WEIGHT[index]
		end
		local over = into / whole - math.max(0, most)
		if over > 0 then
			for index = 1, count do
				vx[index] += nx * over
				vy[index] += ny * over
				vz[index] += nz * over
			end
		end
	end

	-- Which way along the snow the board's toe edge is from its heel edge, `{ x, z }`.
	function self.toeward(): (number, number)
		local x, z = px[TOE] - px[HEEL], pz[TOE] - pz[HEEL]
		local long = math.max(1e-9, sqrt(x * x + z * z))
		return x / long, z / long
	end

	function self.points()
		return at
	end

	-- Moved `share` of the way to the points `toward`: how a body that has got up is
	-- handed back to the skeleton, with nothing left over.
	function self.settle(toward, share: number)
		local part = clamp(js.finiteOr(share, 0), 0, 1)
		for index = 1, count do
			if toward.x[index] == nil then
				continue
			end
			px[index] += (toward.x[index] - px[index]) * part
			py[index] += (toward.y[index] - py[index]) * part
			pz[index] += (toward.z[index] - pz[index]) * part
		end
	end

	function self.quiet(): boolean
		return still >= STILL_FOR
	end

	local bx, by, bz = THREE.Vector3.new(), THREE.Vector3.new(), THREE.Vector3.new()
	local point = THREE.Vector3.new()
	local arc = THREE.Quaternion.new()

	-- The turn of a part of the body: its `z` runs from point `low` to point `high`,
	-- and its `y` leans toward (ux, uy, uz) as nearly as it can.
	local function turnOf(q, low: number, high: number, ux: number, uy: number, uz: number)
		bz:set(px[high] - px[low], py[high] - py[low], pz[high] - pz[low]):normalize()
		by:set(ux, uy, uz):addScaledVector(bz, -(ux * bz.x + uy * bz.y + uz * bz.z))
		if by:lengthSq() < 1e-12 then
			by:set(0, 1, 0):addScaledVector(bz, -bz.y)
		end
		by:normalize()
		bx:crossVectors(by, bz)
		return setBasis(q, bx.x, bx.y, bx.z, by.x, by.y, by.z, bz.x, bz.y, bz.z)
	end

	local lie = THREE.Quaternion.new()
	-- How the body lies along snow whose normal is `normal`: the turn of a shape (as
	-- form.luau makes them) that is the same way round as the body. Its z runs along
	-- the hips, lead hip to trailing, as nearly as the snow lets it; its y is off the
	-- snow; its x is then the way the body faces upright, the way its head is lying
	-- on its front, and the way its feet are on its back. (Lying on its side, with one
	-- hip over the other, it is as it last was.) Lying flat, a body is told better by
	-- its back than by its hips: with `lying` 1 (on its front) or -1 (on its back) the
	-- turn's x runs toward the head, or away from it, wherever the hips have rolled.
	function self.along(normal: { x: number, y: number, z: number }?, lying: number?)
		local nx, ny, nz = 0, 1, 0
		if normal then
			nx, ny, nz = normal.x, normal.y, normal.z
		end
		if lying and lying ~= 0 then
			local sx = (px[SHOULDER] + px[SHOULDER + 1] - px[HIP] - px[HIP + 1]) / 2
			local sy = (py[SHOULDER] + py[SHOULDER + 1] - py[HIP] - py[HIP + 1]) / 2
			local sz = (pz[SHOULDER] + pz[SHOULDER + 1] - pz[HIP] - pz[HIP + 1]) / 2
			local tall = sqrt(sx * sx + sy * sy + sz * sz)
			local out = sx * nx + sy * ny + sz * nz
			sx, sy, sz = sx - nx * out, sy - ny * out, sz - nz * out
			local lain = sqrt(sx * sx + sy * sy + sz * sz)
			if lain > tall * 0.35 and lain > 1e-6 then
				local way = if lying > 0 then 1 / lain else -1 / lain
				sx, sy, sz = sx * way, sy * way, sz * way
				-- (z is x turned a quarter round, seen from above the snow.)
				setBasis(lie, sx, sy, sz, nx, ny, nz, sy * nz - sz * ny, sz * nx - sx * nz, sx * ny - sy * nx)
				return lie
			end
		end
		local zx, zy, zz = px[HIP + 1] - px[HIP], py[HIP + 1] - py[HIP], pz[HIP + 1] - pz[HIP]
		local long = sqrt(zx * zx + zy * zy + zz * zz)
		local off = zx * nx + zy * ny + zz * nz
		zx, zy, zz = zx - nx * off, zy - ny * off, zz - nz * off
		local flat = sqrt(zx * zx + zy * zy + zz * zz)
		if flat > long * 0.35 and flat > 1e-6 then
			zx, zy, zz = zx / flat, zy / flat, zz / flat
			setBasis(lie, ny * zz - nz * zy, nz * zx - nx * zz, nx * zy - ny * zx, nx, ny, nz, zx, zy, zz)
		end
		return lie
	end

	local felt = { facing = 0, weight = 0, trunk = false, chest = { x = 1, y = 0, z = 0 } }
	-- What the body can feel of how it lies: `chest` the way its chest faces, `facing`
	-- 1 on its back with its chest to the sky and -1 face down, `weight` the share of
	-- it that is on the snow, and `trunk` whether its trunk is.
	function self.sense(normal: { x: number, y: number, z: number }?)
		turnOf(arc, SHOULDER, SHOULDER + 1, (px[SHOULDER] + px[SHOULDER + 1]) / 2 - px[WAIST],
			(py[SHOULDER] + py[SHOULDER + 1]) / 2 - py[WAIST], (pz[SHOULDER] + pz[SHOULDER + 1]) / 2 - pz[WAIST])
		point:set(1, 0, 0):applyQuaternion(arc)
		felt.facing = if normal then point.x * normal.x + point.y * normal.y + point.z * normal.z else point.y
		felt.chest.x, felt.chest.y, felt.chest.z = point.x, point.y, point.z
		felt.weight = resting
		felt.trunk = trunkDown
		return felt
	end

	-- The body as the skeleton would give it: joints and parts measured from the
	-- origin (x, 0, z), in `frame`.
	function self.write(frame, x: number, z: number)
		frame.origin:set(x, 0, z)
		local joints, parts = frame.joints, frame.parts
		local function take(into, index: number)
			into:set(px[index] - x, py[index], pz[index] - z)
		end
		for side = 0, 1 do
			take(joints.hips[side + 1], HIP + side)
			take(joints.shoulders[side + 1], SHOULDER + side)
			take(joints.knees[side + 1], KNEE + side)
			take(joints.elbows[side + 1], ELBOW + side)
			take(joints.hands[side + 1], HAND + side)
			take(joints.ankles[side + 1], ANKLE + side)
		end
		frame.holds[1], frame.holds[2] = 0, 0
		-- (Where the top of each upper arm is, for whoever draws an avatar.)
		if count > COUNT then
			frame.tops = frame.tops or { THREE.Vector3.new(), THREE.Vector3.new() }
			take(frame.tops[1], TOP)
			take(frame.tops[2], TOP + 1)
		else
			frame.tops = nil
		end

		-- The board: its toe edge is its x, and its tail its z.
		local board = parts.board
		board.position:set((px[NOSE] + px[TAIL] + px[TOE] + px[HEEL]) / 4 - x, (py[NOSE] + py[TAIL] + py[TOE] + py[HEEL]) / 4,
			(pz[NOSE] + pz[TAIL] + pz[TOE] + pz[HEEL]) / 4 - z)
		bx:set(px[TOE] - px[HEEL], py[TOE] - py[HEEL], pz[TOE] - pz[HEEL]):normalize()
		bz:set(px[TAIL] - px[NOSE], py[TAIL] - py[NOSE], pz[TAIL] - pz[NOSE])
		bz:addScaledVector(bx, -bz:dot(bx)):normalize()
		by:crossVectors(bz, bx)
		setBasis(board.rotation, bx.x, bx.y, bx.z, by.x, by.y, by.z, bz.x, bz.y, bz.z)

		-- The pelvis: across the hips, and up to the waist.
		local hx, hy, hz = (px[HIP] + px[HIP + 1]) / 2, (py[HIP] + py[HIP + 1]) / 2, (pz[HIP] + pz[HIP + 1]) / 2
		parts.body.position:set(hx - x, hy, hz - z)
		parts.pelvis.position:copy(parts.body.position)
		turnOf(parts.pelvis.rotation, HIP, HIP + 1, px[WAIST] - hx, py[WAIST] - hy, pz[WAIST] - hz)
		parts.body.rotation:copy(parts.pelvis.rotation)

		-- The chest: across the shoulders, and up from the waist.
		local sx, sy, sz = (px[SHOULDER] + px[SHOULDER + 1]) / 2, (py[SHOULDER] + py[SHOULDER + 1]) / 2,
			(pz[SHOULDER] + pz[SHOULDER + 1]) / 2
		parts.chest.position:set(px[WAIST] - x, py[WAIST], pz[WAIST] - z)
		turnOf(parts.chest.rotation, SHOULDER, SHOULDER + 1, sx - px[WAIST], sy - py[WAIST], sz - pz[WAIST])

		-- The head hinges on the chest, and tips to where its middle has gone.
		local head = parts.head
		head.position:set(laid.build.neck[1], laid.build.neck[2], laid.build.neck[3]):applyQuaternion(parts.chest.rotation)
			:add(parts.chest.position)
		by:set(0, 1, 0):applyQuaternion(parts.chest.rotation)
		point:set(px[HEAD] - x, py[HEAD], pz[HEAD] - z):sub(head.position)
		if point:lengthSq() > 1e-12 then
			point:normalize()
			local dot = by:dot(point)
			if dot > -0.999 then
				bx:crossVectors(by, point)
				arc:set(bx.x, bx.y, bx.z, 1 + dot):normalize()
			else
				arc:set(0, 0, 1, 0)
			end
			head.rotation:copy(parts.chest.rotation):premultiply(arc)
		else
			head.rotation:copy(parts.chest.rotation)
		end
		return frame
	end

	-- How the body lies on snow whose normal is `normal` (level, if it is not given).
	function self.lying(normal: { x: number, y: number, z: number }?)
		local ux, uy, uz = 0, 1, 0
		if normal then
			ux, uy, uz = normal.x, normal.y, normal.z
		end
		-- Which way the nose points, as the rules count a board's turn: 0 down the hill.
		local nx, nz = px[NOSE] - px[TAIL], pz[NOSE] - pz[TAIL]
		local tx, ty, tz = (px[TOE] - px[HEEL]) / (2 * BOARD_EDGE), (py[TOE] - py[HEEL]) / (2 * BOARD_EDGE),
			(pz[TOE] - pz[HEEL]) / (2 * BOARD_EDGE)
		local hx, hy, hz = (px[HIP] + px[HIP + 1]) / 2, (py[HIP] + py[HIP + 1]) / 2, (pz[HIP] + pz[HIP + 1]) / 2
		local cx, cy, cz = (px[TOE] + px[HEEL]) / 2, (py[TOE] + py[HEEL]) / 2, (pz[TOE] + pz[HEEL]) / 2
		-- Which way the chest faces.
		turnOf(arc, SHOULDER, SHOULDER + 1, (px[SHOULDER] + px[SHOULDER + 1]) / 2 - px[WAIST],
			(py[SHOULDER] + py[SHOULDER + 1]) / 2 - py[WAIST], (pz[SHOULDER] + pz[SHOULDER + 1]) / 2 - pz[WAIST])
		point:set(1, 0, 0):applyQuaternion(arc)
		return {
			boardYaw = math.atan2(nx, -nz),
			-- How far the board is tipped off the snow: 1 standing on its heel edge with
			-- the toe edge straight up, -1 on its toe edge, 0 flat (either way up).
			tipped = tx * ux + ty * uy + tz * uz,
			-- Metres the hips are toward the board's toe edge (behind the heels: under 0).
			toeward = (hx - cx) * tx + (hy - cy) * ty + (hz - cz) * tz,
			faceUp = point.x * ux + point.y * uy + point.z * uz > 0,
		}
	end

	return self
end

return ragdoll
