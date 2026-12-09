-- The body a rider becomes when they fall: let go, it falls, tumbles and lies as
-- a body does, and can pull itself into a pose again.

local expect = require(script.Parent.expect)
local shared = script.Parent.Parent.SlopeBlox
local THREE = require(shared.three)
local ragdoll = require(shared.rider.ragdoll)
local skeleton = require(shared.rider.skeleton)

local POINTS = ragdoll.POINTS
local LEVEL = table.freeze({
	height = function()
		return 0
	end,
	normal = table.freeze({ x = 0, y = 1, z = 0 }),
})
-- A hill as steep as the mountain's: the snow rises this much for each metre up it.
local GRADE = 0.36
local HILL = table.freeze({
	height = function(_x: number, z: number)
		return GRADE * z
	end,
	normal = table.freeze({ x = 0, y = 1 / math.sqrt(1 + GRADE * GRADE), z = -GRADE / math.sqrt(1 + GRADE * GRADE) }),
})
local FRAME = 1 / 60

-- Standing straight on level snow at the scene's zero.
local function standing()
	return skeleton.create().update({}, { crouch = 0, spineHinge = -0.08 }, 0, { x = 0, y = 1, z = 0 })
end

local function copy(points)
	return { x = table.clone(points.x), y = table.clone(points.y), z = table.clone(points.z) }
end

local function moved(points, x: number, y: number, z: number)
	local shifted = copy(points)
	for index = 1, ragdoll.COUNT do
		shifted.x[index] += x
		shifted.y[index] += y
		shifted.z[index] += z
	end
	return shifted
end

-- `points` turned a quarter turn about the upright line through the scene's zero,
-- so that what pointed down the hill (-z) points across it (+x).
local function quarterTurned(points)
	local turned = copy(points)
	for index = 1, ragdoll.COUNT do
		turned.x[index], turned.z[index] = -points.z[index], points.x[index]
	end
	return turned
end

-- `points` stood on the hill at the scene's zero: tipped with the slope, so the
-- board lies on the snow.
local function onHill(points)
	local tipped = copy(points)
	local long = math.sqrt(1 + GRADE * GRADE)
	for index = 1, ragdoll.COUNT do
		tipped.y[index] = (points.y[index] + points.z[index] * GRADE) / long
		tipped.z[index] = (points.z[index] - points.y[index] * GRADE) / long
	end
	return tipped
end

-- `speed` m/s straight down the hill, along the snow.
local function downHill(speed: number)
	local long = math.sqrt(1 + GRADE * GRADE)
	return { x = 0, y = -speed * GRADE / long, z = -speed / long }
end

local function apart(points, a: number, b: number): number
	return math.sqrt((points.x[a] - points.x[b]) ^ 2 + (points.y[a] - points.y[b]) ^ 2 + (points.z[a] - points.z[b]) ^ 2)
end

-- The furthest any bone is from its own length, as a share of it.
local function worstBone(points): number
	local worst = 0
	for _, bone in ragdoll.BONES do
		worst = math.max(worst, math.abs(apart(points, bone[1], bone[2]) - bone[3]) / bone[3])
	end
	return worst
end

-- How far the lowest point is above the snow (under 0: in it).
local function lowest(points, ground): number
	local low = math.huge
	for index = 1, ragdoll.COUNT do
		low = math.min(low, points.y[index] - ground.height(points.x[index], points.z[index]))
	end
	return low
end

local function run(body, seconds: number, ground, how, each)
	for _ = 1, math.round(seconds / FRAME) do
		body.step(FRAME, ground, how)
		if each then
			each(body.points())
		end
	end
end

-- A body let go standing, going `speed` m/s the way (x, z) points.
local function letGo(points, speed: number?, x: number?, z: number?)
	local body = ragdoll.create()
	body.start(points, nil, 0, { x = (speed or 0) * (x or 0), y = 0, z = (speed or 0) * (z or 0) })
	return body
end

return {
	["a body is let go exactly where the skeleton had the rider, and reads back as the same joints"] = function()
		local stood = standing()
		local points = ragdoll.from(stood)
		local head = THREE.Vector3.new(0, 0.13, 0):applyQuaternion(stood.parts.head.rotation):add(stood.parts.head.position)
		expect.near(points.y[POINTS.head], head.y, 1e-9, "the middle of the head, a little above where it hinges")
		expect.near(points.x[POINTS.head], head.x, 1e-9, "and wherever it is tipped to")
		expect.near(points.z[POINTS.nose], -0.97, 1e-6, "the nose of the board points down the hill")
		local body = ragdoll.create()
		body.start(points)
		local read = skeleton.create().update()
		body.write(read, 0, 0)
		for _, name in { "hips", "knees", "ankles", "shoulders", "elbows", "hands" } do
			for side = 1, 2 do
				expect.near(read.joints[name][side]:distanceTo(stood.joints[name][side]), 0, 1e-9, name .. side)
			end
		end
		expect.near(read.parts.board.position:distanceTo(stood.parts.board.position), 0, 1e-9, "the board")
		expect.near(math.abs(read.parts.board.rotation:dot(stood.parts.board.rotation)), 1, 1e-9, "and its turn")
		expect.near(read.parts.chest.position:distanceTo(stood.parts.chest.position), 0, 1e-9, "the waist")
	end,

	["a body measured from somewhere else on the mountain reads back from there"] = function()
		local body = ragdoll.create()
		body.start(moved(ragdoll.from(standing()), 7, 0, -4000))
		local read = skeleton.create().update()
		body.write(read, 7, -4000)
		expect.near(read.origin.x, 7, 0)
		expect.near(read.origin.z, -4000, 0)
		expect.near(read.joints.hips[1]:distanceTo(standing().joints.hips[1]), 0, 1e-9)
	end,

	["let go standing still, a body goes down and lies still on the snow, whole and not in it"] = function()
		local body = letGo(ragdoll.from(standing()))
		local points = body.points()
		local headAt = points.y[POINTS.head]
		run(body, 0.5, LEVEL)
		expect.truthy(points.y[POINTS.head] < headAt - 0.3, `going down after half a second: head at {points.y[POINTS.head]}`)
		expect.equal(body.quiet(), false)
		run(body, 5, LEVEL)
		expect.equal(body.quiet(), true)
		expect.truthy(points.y[POINTS.head] < 0.75, `lying down: head at {points.y[POINTS.head]}`)
		expect.truthy(lowest(points, LEVEL) > 0.01, `nothing in the snow: lowest {lowest(points, LEVEL)}`)
		expect.truthy(worstBone(points) < 0.02, `bones their own length: off by {worstBone(points)}`)
	end,

	["through a hard tumble down a hill the bones keep their length and nothing goes through the snow"] = function()
		local stood = onHill(ragdoll.from(standing()))
		local body = ragdoll.create()
		-- Twenty metres a second down the hill, coming down onto it at two, and
		-- already going over forwards.
		local before = copy(stood)
		local going = downHill(20)
		for index = 1, ragdoll.COUNT do
			before.z[index] -= (going.z - (stood.y[index] - 0.8) * 6) * FRAME
			before.y[index] -= (going.y - 2) * FRAME
		end
		body.start(stood, before, FRAME)
		local worst, deepest = 0, math.huge
		run(body, 3, HILL, nil, function(points)
			worst = math.max(worst, worstBone(points))
			deepest = math.min(deepest, lowest(points, HILL))
			for index = 1, ragdoll.COUNT do
				assert(points.x[index] == points.x[index] and points.y[index] == points.y[index], "a point is nowhere")
			end
		end)
		expect.truthy(worst < 0.06, `bones stretched by {worst}`)
		expect.truthy(deepest > -0.03, `in the snow by {-deepest}`)
	end,

	["putting a crumpled body right never flings it: no part goes faster than its fall could make it"] = function()
		-- Dropped straight down onto its board a body jams: knees, hips and boots all
		-- at their limits at once. Whatever gives, it gives no faster than the fall.
		local body = letGo(ragdoll.from(standing()))
		local last = copy(body.points())
		local fastest, highest = 0, 0
		run(body, 5, LEVEL, nil, function(points)
			for index = 1, ragdoll.COUNT do
				fastest = math.max(fastest, math.sqrt((points.x[index] - last.x[index]) ^ 2
					+ (points.y[index] - last.y[index]) ^ 2 + (points.z[index] - last.z[index]) ^ 2) / FRAME)
				highest = math.max(highest, points.y[index])
				last.x[index], last.y[index], last.z[index] = points.x[index], points.y[index], points.z[index]
			end
		end)
		expect.truthy(fastest < 9, `the fastest any part went: {fastest} m/s`)
		expect.truthy(highest < 2.6, `and nothing was thrown up: as high as {highest} m`)
	end,

	["let go a little in the snow, where a board rides, a body comes up out of it and is not thrown out"] = function()
		local body = ragdoll.create()
		body.start(moved(ragdoll.from(standing()), 0, -0.25, 0))
		local function board(points): number
			return (points.y[POINTS.nose] + points.y[POINTS.tail]) / 2
		end
		body.step(FRAME, LEVEL)
		expect.truthy(board(body.points()) < -0.15, `a frame on the board is still in the snow: {board(body.points())} m`)
		local highest = -math.huge
		run(body, 1, LEVEL, nil, function(points)
			highest = math.max(highest, board(points))
		end)
		expect.truthy(highest > 0 and highest < 0.12, `it came up onto the snow and no higher: {highest} m`)
	end,

	["snow that comes up under a lying body lifts it, and does not leave it in the air"] = function()
		-- (As the snow does under a body the rules slide along a hill that is not flat.)
		local body = letGo(ragdoll.from(standing()))
		run(body, 4, LEVEL)
		local level = 0
		local rising = { height = function()
			return level
		end, normal = LEVEL.normal }
		-- Half a metre in a quarter of a second.
		for _ = 1, 45 do
			level += 2 / 180
			body.step(1 / 180, rising)
		end
		expect.truthy(lowest(body.points(), rising) > -0.02, "it came up with the snow")
		local off = 0
		run(body, 0.5, rising, nil, function(points)
			off = math.max(off, lowest(points, rising))
		end)
		expect.truthy(off < 0.1, `once the snow stopped, the body's lowest point got {off} m off it`)
	end,

	["snow that comes up under one end of a lying body and drops under the other tips it, and flicks nothing up"] = function()
		local body = letGo(ragdoll.from(standing()))
		run(body, 4, LEVEL)
		local lay = body.points()
		local middle, top = 0, -math.huge
		for index = 1, ragdoll.COUNT do
			middle += lay.z[index] / ragdoll.COUNT
			top = math.max(top, lay.y[index])
		end
		-- A hand's breadth up under one half of it, and as much down under the other.
		local tipped = { height = function(_x: number, z: number)
			return if z < middle then 0.1 else -0.1
		end, normal = LEVEL.normal }
		local highest = -math.huge
		run(body, 1, tipped, nil, function(points)
			for index = 1, ragdoll.COUNT do
				highest = math.max(highest, points.y[index])
			end
		end)
		-- (Up with the snow, and no further.)
		expect.truthy(highest < top + 0.16, `its highest point went from {top} m to {highest} m`)
	end,

	["sliding over a bump a body rides up it and comes down the other side: the bump does not send it off whole"] = function()
		-- A hand's breadth of bump across the hill, two and a half metres on.
		local bumpy = {
			height = function(_x: number, z: number)
				local from = math.abs(z + 2.5) / 0.6
				return GRADE * z + (if from < 1 then 0.12 * (1 + math.cos(math.pi * from)) / 2 else 0)
			end,
			normal = HILL.normal,
		}
		-- How high the middle of the body is above the hill the bump is on.
		local function riding(points): number
			local high = 0
			for index = 1, ragdoll.COUNT do
				high += (points.y[index] - GRADE * points.z[index]) / ragdoll.COUNT
			end
			return high
		end
		local body = ragdoll.create()
		body.start(onHill(ragdoll.from(standing())), nil, 0, downHill(9))
		local began = riding(body.points())
		local rose, off, passed = 0, 0, false
		run(body, 0.9, bumpy, nil, function(points)
			rose = math.max(rose, riding(points) - began)
			off = math.max(off, lowest(points, bumpy))
			passed = passed or points.z[POINTS.tail] < -3.2
		end)
		expect.truthy(passed, "it went over the bump")
		-- (The board is knocked up into the legs; the rider above it goes on as they were.)
		expect.truthy(rose < 0.15, `the middle of the body rose {rose} m, and the lowest of it got {off} m off the snow`)
	end,

	["let go with its boots bent further than boots bend, a body is not levered up off the snow"] = function()
		-- Standing upright on a pitch as steep as the mountain's steepest, board pointing
		-- down it: the ankles are over further than a boot gives. Putting that right
		-- presses the board on the snow, and the snow does not throw the rider for it.
		local STEEP = 0.52
		local long = math.sqrt(1 + STEEP * STEEP)
		local steep = {
			height = function(_x: number, z: number)
				return STEEP * z
			end,
			normal = { x = 0, y = 1 / long, z = -STEEP / long },
		}
		local stood = ragdoll.from(standing())
		-- The board laid on the pitch under a rider still standing straight up.
		for _, index in { POINTS.nose, POINTS.tail, POINTS.toe, POINTS.heel } do
			stood.y[index] += STEEP * stood.z[index]
		end
		local body = ragdoll.create()
		body.start(stood, nil, 0, { x = 0, y = -9 * STEEP, z = -9 })
		local began = stood.y[POINTS.waist] - STEEP * stood.z[POINTS.waist]
		local rose = 0
		run(body, 0.5, steep, nil, function(points)
			rose = math.max(rose, points.y[POINTS.waist] - STEEP * points.z[POINTS.waist] - began)
		end)
		expect.truthy(rose < 0.25, `their middle rose {rose} m off the pitch`)
	end,

	["the hips stay over the knees along the board: no leg is wrung round"] = function()
		for _, turned in { false, true } do
			local stood = onHill(if turned then quarterTurned(ragdoll.from(standing())) else ragdoll.from(standing()))
			local body = ragdoll.create()
			-- (Going down the hill with the board all but stopped under them: over it they go.)
			local going = downHill(18)
			local before = { x = table.clone(stood.x), y = table.clone(stood.y), z = table.clone(stood.z) }
			for index = 1, ragdoll.COUNT do
				local share = if index >= POINTS.ankles[1] then 0.2 else 1
				before.x[index] -= going.x * share * 0.01
				before.y[index] -= going.y * share * 0.01
				before.z[index] -= going.z * share * 0.01
			end
			body.start(stood, before, 0.01)
			local inward, outward = 0, 0
			run(body, 3, HILL, nil, function(points)
				local ax, ay, az = points.x[POINTS.tail] - points.x[POINTS.nose], points.y[POINTS.tail] - points.y[POINTS.nose],
					points.z[POINTS.tail] - points.z[POINTS.nose]
				local long = math.sqrt(ax * ax + ay * ay + az * az)
				for side = 1, 2 do
					local hip, knee = POINTS.hips[side], POINTS.knees[side]
					-- How far the hip is from its knee, toward the other foot.
					local along = ((points.x[hip] - points.x[knee]) * ax + (points.y[hip] - points.y[knee]) * ay
						+ (points.z[hip] - points.z[knee]) * az) / long * (if side == 1 then 1 else -1)
					inward, outward = math.max(inward, along), math.max(outward, -along)
				end
			end)
			expect.truthy(inward < 0.55, `a hip {inward} m from its knee toward the other foot`)
			expect.truthy(outward < 0.22, `a hip {outward} m outside its own knee`)
		end
	end,

	["let go, the body as a whole goes on at the speed the rules give it, turning as it was"] = function()
		local long = math.sqrt(1 + GRADE * GRADE)
		-- High over the hill, so that nothing touches: 20 m/s down it and, if it is
		-- `turning`, going over forwards.
		local function flown(pace: number?, turning: boolean)
			local now = moved(onHill(ragdoll.from(standing())), 0, 50, 0)
			local before = copy(now)
			local going = downHill(20)
			for index = 1, ragdoll.COUNT do
				before.z[index] -= (going.z - (if turning then (now.y[index] - 50.8) * 4 else 0)) * FRAME
				before.y[index] -= going.y * FRAME
			end
			local body = ragdoll.create()
			body.start(now, before, FRAME)
			if pace then
				body.pace(0, -pace / long)
			end
			local from = copy(body.points())
			run(body, 0.1, HILL)
			local at = body.points()
			local z, y = 0, 0
			for index = 1, ragdoll.COUNT do
				z += (at.z[index] - from.z[index]) / ragdoll.COUNT
				y += (at.y[index] - from.y[index]) / ragdoll.COUNT
			end
			-- How far the body went, how far it dropped, and how its head lies from its hips.
			return z, y, at.z[POINTS.head] - at.z[POINTS.hips[1]], at.y[POINTS.head] - at.y[POINTS.hips[1]]
		end
		local z, y = flown(8, false)
		local wasZ = flown(nil, false)
		expect.near(wasZ, -20 / long * 0.1, 0.01, "left alone it goes on at 20 m/s")
		expect.near(z, -8 / long * 0.1, 0.01, "paced, at 8 m/s")
		expect.near(y, -8 * GRADE / long * 0.1 - 9.81 * 0.1 ^ 2 / 2, 0.01, "down with the hill at that speed, and falling")
		local _, _, headZ, headY = flown(8, true)
		local _, _, wasHeadZ, wasHeadY = flown(nil, true)
		expect.truthy(math.abs(wasHeadZ) > 0.15, "(it does turn over)")
		expect.near(headZ, wasHeadZ, 0.02, "turning over just the same")
		expect.near(headY, wasHeadY, 0.02)
	end,

	["joints give only as far as a person's do"] = function()
		local body = ragdoll.create()
		local stood = onHill(ragdoll.from(standing()))
		local before = copy(stood)
		for index = 1, ragdoll.COUNT do
			before.x[index] -= 9 * FRAME + (stood.y[index] - 0.8) * 7 * FRAME
		end
		body.start(stood, before, FRAME)
		local tightest = math.huge
		run(body, 3, HILL, nil, function(points)
			for _, joint in ragdoll.JOINTS do
				tightest = math.min(tightest, apart(points, joint[1], joint[2]) / joint[3])
			end
		end)
		expect.truthy(tightest > 0.93, `a joint was folded to {tightest} of its limit`)
	end,

	["the middle of the body goes where the rules take the rider, however the rest tumbles"] = function()
		local body = ragdoll.create()
		local stood = onHill(ragdoll.from(standing()))
		body.start(stood, nil, 0, downHill(15), { x = 0, z = 0 })
		local z, speed = 0, 15
		local middleZ
		for _ = 1, 90 do
			speed = math.max(0, speed - 9 * FRAME)
			z -= speed / math.sqrt(1 + GRADE * GRADE) * FRAME
			body.step(FRAME, HILL, { toward = { x = 0, z = z } })
			local points = body.points()
			middleZ = 0
			for index = 1, ragdoll.COUNT do
				middleZ += points.z[index] / ragdoll.COUNT
			end
		end
		expect.truthy(z < -10, "the rider slid a long way")
		expect.truthy(math.abs(middleZ - z) < 0.6, `the body is {middleZ - z} m from the rider`)
	end,

	["a board going sideways catches and throws the rider over it; going along its length it runs"] = function()
		-- The same body at the same speed down the hill: once with the board pointing
		-- the way it goes, once square across it.
		local function thrown(points)
			local body = ragdoll.create()
			body.start(onHill(points), nil, 0, downHill(14))
			run(body, 0.35, HILL)
			local at = body.points()
			-- How far the head has got ahead of the board, down the hill.
			return (at.z[POINTS.nose] + at.z[POINTS.tail]) / 2 - at.z[POINTS.head]
		end
		local along = thrown(ragdoll.from(standing()))
		local across = thrown(quarterTurned(ragdoll.from(standing())))
		expect.truthy(across > along + 0.5, `over the board by {across} m sideways, {along} m straight`)
	end,

	["pulled toward a pose, a body lying on the snow gets up into it"] = function()
		local stood = ragdoll.from(standing())
		local body = letGo(stood)
		run(body, 4, LEVEL)
		expect.truthy(body.points().y[POINTS.head] < 0.75, "lying")
		run(body, 1.5, LEVEL, { targets = stood, rate = 40 })
		local points = body.points()
		local furthest = 0
		for index = 1, ragdoll.COUNT do
			furthest = math.max(furthest, math.sqrt((points.x[index] - stood.x[index]) ^ 2
				+ (points.y[index] - stood.y[index]) ^ 2 + (points.z[index] - stood.z[index]) ^ 2))
		end
		expect.truthy(furthest < 0.06, `the furthest point is {furthest} m from the pose`)
	end,

	["a body pulling itself into a pose goes to it and stops: it does not swing on past"] = function()
		local stood = ragdoll.from(standing())
		local body = letGo(stood)
		run(body, 4, LEVEL)
		local past = 0
		run(body, 2, LEVEL, { targets = stood, rate = 30 }, function(points)
			past = math.max(past, points.y[POINTS.head] - stood.y[POINTS.head])
		end)
		expect.truthy(past < 0.03, `the head went {past} m above where it was going`)
	end,

	["a thicker avatar lies that much further out of the snow"] = function()
		-- How high the lowest part of the trunk lies, however the body has ended up.
		local function trunkLying(radii)
			local body = ragdoll.create({ radii = radii })
			body.start(ragdoll.from(standing()))
			run(body, 6, LEVEL)
			local points = body.points()
			local low = points.y[POINTS.waist]
			for side = 1, 2 do
				low = math.min(low, points.y[POINTS.hips[side]], points.y[POINTS.shoulders[side]])
			end
			return low
		end
		local slim, thick = trunkLying(nil), trunkLying({ torso = 0.3 })
		expect.near(slim, 0.14, 0.02, "a rider's own trunk")
		expect.near(thick, 0.3, 0.02, "an avatar's")
	end,

	["how a body lies: which way its board points, and which side of the board it is"] = function()
		local body = letGo(quarterTurned(ragdoll.from(standing())))
		expect.near(body.lying().boardYaw, math.pi / 2, 1e-6, "a quarter turn from down the hill")
		expect.near(body.lying().toeward, 0, 0.05, "standing over the board, on neither side")
		expect.near(body.lying().tipped, 0, 1e-6, "which lies flat")
		-- Pushed over backwards, they land behind their heels, facing the sky.
		local stood = ragdoll.from(standing())
		local before = copy(stood)
		for index = 1, ragdoll.COUNT do
			before.x[index] += stood.y[index] * 3 * FRAME
		end
		local over = ragdoll.create()
		over.start(stood, before, FRAME)
		run(over, 4, LEVEL)
		expect.truthy(over.lying().tipped > 0.5, `stretched out, the board stands on its heel edge: {over.lying().tipped}`)
		expect.equal(over.lying().faceUp, true)
		expect.near(over.lying().boardYaw, 0, 0.5, "the board still points more or less down the hill")
	end,

	["a step of no time moves nothing"] = function()
		local body = letGo(ragdoll.from(standing()), 10, 0, -1)
		local at = copy(body.points())
		body.step(0, LEVEL)
		body.step(-1, LEVEL)
		expect.deepNear(body.points(), at, 0)
	end,
}
