-- The shapes of a body. New for Roblox, and not in the JavaScript.
--
-- A rider who falls is not a rag: they go down onto their hands and knees or sit
-- back onto the snow, slide on their back or their front with the board held up off
-- it, and stop sat above their board or on their knees. Each of those is a shape of
-- the whole body, worked out here from a few numbers for a body of any build
-- (ragdoll.RULE, or an avatar's own): where each of its points would be, holding
-- that shape. ragdoll.luau does the holding, tumble.luau picks the shape, and
-- getup.luau strings the ones over the board into getting up.
--
-- A shape is measured as the body lies on the snow: x the way it faces upright (its
-- board's toe edge is that side), y up off the snow, z toward its trailing side.

local js = require(script.Parent.Parent.js)
local THREE = require(script.Parent.Parent.three)
local ragdoll = require(script.Parent.ragdoll)

local form = {}

local POINTS = ragdoll.POINTS
local COUNT = ragdoll.COUNT
local HIP, SHOULDER, KNEE, ELBOW, HAND, ANKLE = POINTS.hips, POINTS.shoulders, POINTS.knees, POINTS.elbows, POINTS.hands,
	POINTS.ankles
local BOARD_HALF = -ragdoll.ON_BOARD[POINTS.nose][3]
local BOARD_EDGE = ragdoll.ON_BOARD[POINTS.toe][1]
form.BOARD_EDGE = BOARD_EDGE
local sqrt, sin, cos = math.sqrt, math.sin, math.cos
local clamp = js.clamp

-- Nothing stretches: a hand asked to go further stops this short of straight.
local STRAIGHT = 0.985

local V = THREE.Vector3.new

-- Where the knee or elbow sits between `root` and `tip` for bones of the given
-- lengths, bending toward `pole` (solveJoint in the skeleton, with nothing stretching).
local function bend(root, tip, upper: number, lower: number, pole)
	local axis = V():subVectors(tip, root)
	local reach = math.max(1e-4, axis:length())
	axis:divideScalar(reach)
	local along = clamp((upper * upper - lower * lower + reach * reach) / (2 * reach), -upper, upper)
	local out = V():copy(pole):addScaledVector(axis, -pole:dot(axis))
	if out:lengthSq() < 1e-8 then
		out:set(0, 1, 0)
	end
	out:normalize()
	return V():copy(root):addScaledVector(axis, along):addScaledVector(out, sqrt(math.max(0, upper * upper - along * along)))
end

local function put(points, index: number, point)
	points.x[index], points.y[index], points.z[index] = point.x, point.y, point.z
end

-- An arm from `shoulder` with its hand at `hand` (or as near as it reaches), into
-- `points`: the elbow bends toward `pole`, and a block's upper arm hangs outside.
local function arm(build, points, side: number, shoulder, hand, pole)
	local long = (build.upperArm + build.forearm) * STRAIGHT
	local way = V():subVectors(hand, shoulder)
	if way:length() > long then
		hand = V():copy(shoulder):addScaledVector(way:normalize(), long)
	end
	put(points, HAND[side], hand)
	put(points, ELBOW[side], bend(shoulder, hand, build.upperArm, build.forearm, pole))
	if build.armTop then
		points.x[COUNT + side], points.y[COUNT + side] = shoulder.x, shoulder.y
		points.z[COUNT + side] = shoulder.z + (if side == 1 then -1 else 1) * build.armTop.out
	end
end

-- (x, y) turned by `angle` toward +x from +y.
local function leaned(x: number, y: number, angle: number): (number, number)
	return x * cos(angle) + y * sin(angle), -x * sin(angle) + y * cos(angle)
end

--[[
	A body bent in the plane that splits it left from right, in `into`:
	  chest    radians the chest is folded forward on the pelvis
	  nod      radians the head is nodded forward on the chest
	  thigh    radians the thighs are swung forward of straight down
	  shin     radians the shins hang forward of straight down (under 0: folded back)
	  boot     radians the shins lean over the board's toe edge
	  hands    where each hand is from its own shoulder, `{ x, y, out }`: forward, up
	           the spine, and out from the body's middle (lead hand first)
	  elbows   which way the elbows bend, `{ x, y, out }` (back, down and out, unless given)
]]
function form.bent(build, held, into)
	local points = into or ragdoll.arrays()
	local chest, nod = held.chest or 0, held.nod or 0
	local waist = build.waist
	put(points, POINTS.waist, V(waist[1], waist[2], waist[3]))
	local shoulders = {}
	for side = 1, 2 do
		put(points, HIP[side], V(build.hips[side][1], build.hips[side][2], build.hips[side][3]))
		local x, y = leaned(build.shoulders[side][1] - waist[1], build.shoulders[side][2] - waist[2], chest)
		shoulders[side] = V(waist[1] + x, waist[2] + y, build.shoulders[side][3])
		put(points, SHOULDER[side], shoulders[side])
	end
	local neckX, neckY = leaned(build.neck[1], build.neck[2], chest)
	local headX, headY = leaned(build.head[1] - waist[1] - build.neck[1], build.head[2] - waist[2] - build.neck[2], chest + nod)
	put(points, POINTS.head, V(waist[1] + neckX + headX, waist[2] + neckY + headY, 0))

	-- The legs go to a board, and their feet are further apart on it than the hips
	-- are: seen from the side they are that much shorter.
	local apart = math.abs(build.ankles[2][3] - build.ankles[1][3]) / 2 - math.abs(build.hips[2][3] - build.hips[1][3]) / 2
	local long = build.thigh + build.shin
	local seen = sqrt(math.max(0.25, 1 - (apart / long) ^ 2))
	local kneeX, kneeY = sin(held.thigh) * build.thigh * seen, -cos(held.thigh) * build.thigh * seen
	local shinX, shinY = sin(held.shin), -cos(held.shin)
	local ankleX, ankleY = kneeX + shinX * build.shin * seen, kneeY + shinY * build.shin * seen
	-- The board is square to the shins, but for how far the boots let them lean.
	local boot = held.boot or 0
	local upX, upY = -shinX, -shinY
	local normalX, normalY = cos(boot) * upX - sin(boot) * upY, cos(boot) * upY + sin(boot) * upX
	local toeX, toeY = normalY, -normalX
	local height = (build.ankles[1][2] + build.ankles[2][2]) / 2
	local middleX, middleY = ankleX - normalX * height, ankleY - normalY * height
	put(points, POINTS.nose, V(middleX, middleY, -BOARD_HALF))
	put(points, POINTS.tail, V(middleX, middleY, BOARD_HALF))
	put(points, POINTS.toe, V(middleX + toeX * BOARD_EDGE, middleY + toeY * BOARD_EDGE, 0))
	put(points, POINTS.heel, V(middleX - toeX * BOARD_EDGE, middleY - toeY * BOARD_EDGE, 0))
	local pole = V(kneeX - ankleX / 2, kneeY - ankleY / 2, 0)
	local bends = held.elbows or { -0.5, -0.4, 0.6 }
	for side = 1, 2 do
		local out = if side == 1 then -1 else 1
		local place = build.ankles[side]
		local ankle = V(middleX + toeX * place[1] + normalX * place[2], middleY + toeY * place[1] + normalY * place[2], place[3])
		put(points, ANKLE[side], ankle)
		local hip = V(build.hips[side][1], build.hips[side][2], build.hips[side][3])
		put(points, KNEE[side], bend(hip, ankle, build.thigh, build.shin, pole))
		local hand = held.hands[side]
		arm(build, points, side, shoulders[side], V(shoulders[side].x + hand[1], shoulders[side].y + hand[2],
			shoulders[side].z + out * hand[3]), V(bends[1], bends[2], out * bends[3]))
	end
	return points
end

-- `v` turned by `angle` about the level line (ax, 0, az), itself.
local function swung(v, ax: number, az: number, angle: number)
	local c, s = cos(angle), sin(angle)
	local along = (ax * v.x + az * v.z) * (1 - c)
	return v:set(v.x * c - az * v.y * s + ax * along, v.y * c + (az * v.x - ax * v.z) * s, v.z * c + ax * v.y * s + az * along)
end
form.swung = swung

-- The turn that stands a thing measured square to the snow upright instead, where
-- `up` is which way up is as it is measured: the line it is about, and how far.
function form.tilt(up): (number, number, number)
	local level = if up then sqrt(up.x * up.x + up.z * up.z) else 0
	if level < 1e-6 then
		return 1, 0, 0
	end
	return up.z / level, -up.x / level, math.atan2(level, up.y)
end

-- A point of the board with the board tipped up by `roll` about one of its edges.
local function tipped(place: { number }, edge: number, roll: number): (number, number, number)
	local pivot = edge * BOARD_EDGE
	local x, y = place[1] - pivot, place[2]
	return pivot + x * cos(roll) - y * sin(roll), x * sin(roll) + y * cos(roll), place[3]
end
form.tipped = tipped

-- Where a build's ankles and the board's own points are on the board.
function form.onBoard(build)
	local places = table.clone(ragdoll.ON_BOARD)
	places[ANKLE[1]], places[ANKLE[2]] = build.ankles[1], build.ankles[2]
	return places
end

--[[
	A body over a board lying on the snow, in `into`, measured from the middle of the
	board lying flat: x toward its toe edge, y up off the snow, z toward its tail.
	  edge     the edge the board stands on: -1 its heel edge, 1 its toe edge
	  roll     how far it is tipped up about that edge, toe edge first (radians)
	  out      how far (m) toward its toe edge the board is from that middle, if it is
	           (legs stretched out, sat: it is drawn in under them to get up)
	  hips     the middle of the hips (x, y)
	  spine    which way the back runs up from them (x, y)
	  knees    which way the knees point (x, y)
	  hands    the lead hand and the trailing one: x, y, and how far out to its side
	A board lies as the snow does, and a body on it does not: on a hill, somebody up
	on their feet is over them, not square to the snow. `up` is which way up is as all
	this is measured (the snow's own way, unless it is given), and the pose says what
	of the body goes by it, each 0 (as the snow lies) to 1 (as up is):
	  stand    the hips over the ankles, and the knees
	  upright  the back, and the arms with it
	  free     the hands, carried with the back (as `upright`, unless it is given: 0
	           for hands that are on something)
	  set      the board, tipped up on its edge until it is level across (as `stand`,
	           unless it is given): the edge somebody stands on across a hill
]]
function form.over(build, pose, into, up)
	local points = into or ragdoll.arrays()
	local out = pose.out or 0
	local ax, az, tilt = form.tilt(up)
	-- Up on its edge it only ever lifts the other one.
	local roll = pose.roll + (if up then (pose.set or pose.stand or 0) * math.atan2(-up.x, up.y) else 0)
	roll = if pose.edge < 0 then math.max(roll, math.min(pose.roll, 0)) else math.min(roll, math.max(pose.roll, 0))
	for index, place in form.onBoard(build) do
		local x, y, z = tipped(place, pose.edge, roll)
		put(points, index, V(x + out, y, z))
	end
	local stand, upright = tilt * (pose.stand or 0), tilt * (pose.upright or 0)
	local free = if tilt == 0 then 0 else (pose.free or pose.upright or 0)
	local ankles = V((points.x[ANKLE[1]] + points.x[ANKLE[2]]) / 2, (points.y[ANKLE[1]] + points.y[ANKLE[2]]) / 2,
		(points.z[ANKLE[1]] + points.z[ANKLE[2]]) / 2)
	-- (The hips are where the pose has them from the ankles as the pose has those:
	-- before the board was set on its edge.)
	local squareX, squareY = tipped({ 0, (build.ankles[1][2] + build.ankles[2][2]) / 2, 0 }, pose.edge, pose.roll)
	-- As the snow has them, and then as up does.
	local squareHips = V(pose.hips[1], pose.hips[2], 0)
	local squareSpine = V(pose.spine[1], pose.spine[2], 0):normalize()
	local hips = swung(V(pose.hips[1] - squareX - out, pose.hips[2] - squareY, 0), ax, az, stand):add(ankles)
	local spine = swung(V():copy(squareSpine), ax, az, upright)
	local waist = V():copy(hips):addScaledVector(spine, build.waist[2])
	put(points, POINTS.waist, waist)
	put(points, POINTS.head, V():copy(waist):addScaledVector(spine, build.head[2] - build.waist[2]))
	local pole = swung(V(pose.knees[1], pose.knees[2], 0), ax, az, stand)
	for side = 1, 2 do
		local out = if side == 1 then -1 else 1
		local hip = V():copy(hips):add(swung(V(0, 0, build.hips[side][3]), ax, az, stand))
		local shoulder = V():copy(waist):addScaledVector(spine, build.shoulders[side][2] - build.waist[2])
			:add(swung(V(0, 0, build.shoulders[side][3]), ax, az, upright))
		local ankle = V(points.x[ANKLE[side]], points.y[ANKLE[side]], points.z[ANKLE[side]])
		put(points, HIP[side], hip)
		put(points, SHOULDER[side], shoulder)
		put(points, KNEE[side], bend(hip, ankle, build.thigh, build.shin, pole))
		local hand = V(pose.hands[side][1], pose.hands[side][2], out * pose.hands[side][3])
		if free > 0 then
			local squareShoulder = V():copy(squareHips):addScaledVector(squareSpine, build.shoulders[side][2])
			squareShoulder.z = build.shoulders[side][3]
			hand:lerp(swung(V():subVectors(hand, squareShoulder), ax, az, upright):add(shoulder), free)
		end
		-- Elbows hang back and out.
		arm(build, points, side, shoulder, hand, swung(V(-0.6, -0.3, out * 0.6), ax, az, upright))
	end
	return points
end

-- A shape made standing (`form.bent`) laid on the snow: on its front (`way` 1: its
-- head the way it faced, its chest down) or on its back (-1: its head behind it).
function form.laid(points, way: number)
	for index = 1, COUNT + 2 do
		if points.x[index] ~= nil then
			points.x[index], points.y[index] = way * points.y[index], -way * points.x[index]
		end
	end
	return points
end

--[[
	How a body of this build sits, kneels, crouches and stands on its board: each a
	pose for `form.over`. `radii` is how thick it is (as ragdoll.create's), which is
	how high off the snow its seat, knees and hands are when they are on it.
	  sit     sat on the snow above the board's heel edge, propped on the hands behind;
	          tucked, the board drawn in and a hand on each knee; forward over the
	          heels, the seat off the snow, the arms out; and up over the board, low
	  kneel   on hands and knees above the board's toe edge; rocked back toward the
	          board; and up over it, low
	  down    going down: `front` onto the knees with the hands thrown out ahead,
	          `back` sat back onto the hands
]]
function form.ways(build, radii)
	local seat = (radii and radii.torso or 0.14) - 0.03
	local knee = (radii and radii.leg or 0.12) - 0.03
	local palm = (radii and radii.arm or 0.08) - 0.03
	local long = build.thigh + build.shin
	local reach = build.upperArm + build.forearm
	local trunk = (build.shoulders[1][2] + build.shoulders[2][2]) / 2
	local wide = math.abs(build.shoulders[2][3] - build.shoulders[1][3]) / 2
	local height = (build.ankles[1][2] + build.ankles[2][2]) / 2
	local function ankle(edge: number, roll: number): (number, number)
		local x, y = tipped({ 0, height, 0 }, edge, roll)
		return x, y
	end
	-- The hips `far` from the ankles, at `y`: behind them (-1) or in front (1).
	local function hipsAt(ax: number, ay: number, far: number, y: number, side: number): { number }
		return { ax + side * sqrt(math.max(0, far * far - (ay - y) ^ 2)), y }
	end
	-- The hips `far` from the ankles and `along` of that toward the toe edge.
	local function hipsOver(ax: number, ay: number, far: number, along: number): { number }
		return { ax + along, ay + sqrt(math.max(0, far * far - along * along)) }
	end
	local function shoulderOf(hips: { number }, spine: { number }): (number, number)
		local length = sqrt(spine[1] ^ 2 + spine[2] ^ 2)
		return hips[1] + spine[1] / length * trunk, hips[2] + spine[2] / length * trunk
	end
	-- Both hands at (x, y), `out` from the middle.
	local function both(x: number, y: number, out: number)
		return { { x, y, out }, { x, y, out } }
	end

	-- Legs fold only so far (ragdoll.luau's joints): the hips come no nearer the
	-- ankles than this.
	local folded = long * 0.42

	local sit = { edge = -1 }
	-- Going down backward: sat back onto the snow and the hands.
	local back
	do
		-- Tucked up to the board, sat as near it as the legs fold.
		local ax, ay = ankle(-1, 0.42)
		local hips = hipsAt(ax, ay, folded, seat, -1)
		-- Sat easy, the legs are part of the way out in front and the board that much
		-- further down the hill.
		local farX, farY = ankle(-1, 0.5)
		local out = hips[1] + sqrt(math.max(0, (long * 0.66) ^ 2 - (farY - hips[2]) ^ 2)) - farX
		-- Caught on the hands: leaning as far back as puts them on the snow.
		local up = clamp((palm + reach * 0.85 - hips[2]) / trunk, 0.45, 0.93)
		local spine = { -sqrt(1 - up * up), up }
		local sx = shoulderOf(hips, spine)
		back = { edge = -1, roll = 0.5, out = out, hips = hips, spine = spine, knees = { 0.3, 1 },
			hands = both(sx - reach * 0.25, palm, wide + 0.06) }
		-- Stopped, they are as they went down: propped on their hands.
		sit[1] = back
		-- Tucked: sat up, the board drawn in under the knees and a hand on each.
		local kneeAt = bend(V(hips[1], hips[2], build.hips[2][3]), V(ax, ay, build.ankles[2][3]), build.thigh, build.shin,
			V(0.3, 1, 0))
		sit[2] = { edge = -1, roll = 0.42, hips = hips, spine = { 0.3, 0.95 }, knees = { 0.3, 1 },
			hands = both(kneeAt.x, kneeAt.y + knee + palm + 0.06, math.abs(kneeAt.z)), upright = 1, free = 0 }
	end
	do
		-- Forward over the heels: the seat comes off the snow as the weight comes
		-- over the board, the arms out ahead to bring it there.
		local ax, ay = ankle(-1, 0.3)
		local back = math.min(folded * 0.95, ax + 0.3)
		local hips = { ax - back, ay + sqrt(math.max(0, (folded * 0.95) ^ 2 - back * back)) }
		local spine = { 0.62, 0.78 }
		local sx, sy = shoulderOf(hips, spine)
		sit[3] = { edge = -1, roll = 0.3, hips = hips, spine = spine, knees = { 0.6, 1 },
			hands = both(sx + reach * 0.55, sy - reach * 0.3, wide), stand = 1, upright = 1 }
	end
	do
		local ax, ay = ankle(-1, 0.12)
		-- (Sat back behind their heels as far as the back leans out over them.)
		local hips = hipsOver(ax, ay, long * 0.5, -long * 0.2)
		local spine = { 0.48, 0.88 }
		local sx, sy = shoulderOf(hips, spine)
		sit[4] = { edge = -1, roll = 0.12, hips = hips, spine = spine, knees = { 1, 0.3 },
			hands = both(sx + reach * 0.35, sy - reach * 0.45, wide + 0.08), stand = 1, upright = 1 }
	end

	local kneel = { edge = 1 }
	-- On the hands, the back is as low as the arms are long.
	local function propped(hips: { number }, least: number, most: number): { number }
		local up = clamp((palm + reach * 0.88 - hips[2]) / trunk, least, most)
		return { sqrt(1 - up * up), up }
	end
	do
		local ax, ay = ankle(1, -1.15)
		local kneeX = ax + sqrt(math.max(0, build.shin ^ 2 - (ay - knee) ^ 2))
		local hips = { kneeX - build.thigh * 0.15, knee + build.thigh * 0.99 }
		local spine = propped(hips, -0.3, 0.6)
		local sx = shoulderOf(hips, spine)
		kneel[1] = { edge = 1, roll = -1.15, hips = hips, spine = spine, knees = { 1, -0.6 },
			hands = both(sx + 0.05, palm, wide) }
	end
	do
		-- Rocked back: the knees off the snow, the weight on the hands and coming
		-- back over the board.
		local ax, ay = ankle(1, -0.75)
		local hips = hipsOver(ax, ay, long * 0.55, long * 0.22)
		local spine = propped(hips, 0.2, 0.8)
		local sx = shoulderOf(hips, spine)
		kneel[2] = { edge = 1, roll = -0.75, hips = hips, spine = spine, knees = { 1, -0.2 },
			hands = both(sx - 0.05, palm, wide) }
	end
	do
		local ax, ay = ankle(1, -0.2)
		local hips = hipsOver(ax, ay, long * 0.5, -long * 0.1)
		local spine = { 0.2, 0.98 }
		local sx, sy = shoulderOf(hips, spine)
		kneel[3] = { edge = 1, roll = -0.2, hips = hips, spine = spine, knees = { 1, 0.3 },
			hands = both(sx + reach * 0.15, sy - reach * 0.5, wide + 0.08), stand = 1, upright = 1 }
	end

	-- Going down forward: onto the knees, the hands thrown out at the snow ahead.
	local front
	do
		local first = kneel[1]
		local spine = propped(first.hips, -0.3, 0.5)
		local sx = shoulderOf(first.hips, spine)
		front = { edge = 1, roll = first.roll, hips = first.hips, spine = spine, knees = first.knees,
			hands = both(sx + reach * 0.45, palm, wide) }
	end
	return { sit = sit, kneel = kneel, down = { front = front, back = back } }
end

-- A pose `share` of the way from one of `form.ways`'s to the next.
function form.between(from, to, share: number)
	local function mix(a: number, b: number): number
		return a + (b - a) * share
	end
	local function pair(a: { number }, b: { number }): { number }
		return { mix(a[1], b[1]), mix(a[2], b[2]), if a[3] then mix(a[3], b[3]) else nil }
	end
	return {
		edge = from.edge, roll = mix(from.roll, to.roll), out = mix(from.out or 0, to.out or 0),
		stand = mix(from.stand or 0, to.stand or 0), upright = mix(from.upright or 0, to.upright or 0),
		free = mix(from.free or from.upright or 0, to.free or to.upright or 0),
		set = mix(from.set or from.stand or 0, to.set or to.stand or 0),
		hips = pair(from.hips, to.hips), spine = pair(from.spine, to.spine),
		knees = pair(from.knees, to.knees), hands = { pair(from.hands[1], to.hands[1]), pair(from.hands[2], to.hands[2]) },
	}
end

--[[
	The shapes a falling body of this build holds, each as its points:
	  down    going down: `front` onto its knees and its hands, over the board's toe
	          edge; `back` sat back onto the snow and its hands, over the heel edge
	  slide   sliding: on its `front`, the board held up behind and the head up; on
	          its `back`, knees up with the board held off the snow, arms out
	  stop    stopped: `kneel` on hands and knees above the board, `sit` sat above it
	          (the first of each of `form.ways`, which is `ways`)
]]
function form.shapes(build, radii)
	local reach = build.upperArm + build.forearm
	local ways = form.ways(build, radii)
	return {
		down = { front = form.over(build, ways.down.front), back = form.over(build, ways.down.back) },
		slide = {
			front = form.laid(form.bent(build, { chest = -0.12, nod = -0.5, thigh = 0.05, shin = -1.0, boot = 0.3,
				hands = { { reach * 0.15, reach * 0.55, reach * 0.3 }, { reach * 0.15, reach * 0.55, reach * 0.3 } },
				elbows = { -0.3, -0.2, 0.9 } }), 1),
			back = form.laid(form.bent(build, { chest = 0.3, nod = 0.55, thigh = 1.3, shin = 0.2, boot = 0.1,
				hands = { { -0.02, -reach * 0.25, reach * 0.8 }, { -0.02, -reach * 0.25, reach * 0.8 } },
				elbows = { -0.2, -0.6, 0.6 } }), -1),
		},
		stop = { kneel = form.over(build, ways.kneel[1]), sit = form.over(build, ways.sit[1]) },
		ways = ways,
	}
end

return form
