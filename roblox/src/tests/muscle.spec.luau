-- The muscles of a body (shared/rider/ragdoll): what it does to hold itself as it
-- falls, a piece at a time. Each is tried where nothing else has a say: on a body in
-- the air, out of the snow's reach, or on one lying still on it.

local expect = require(script.Parent.expect)
local shared = script.Parent.Parent.SlopeBlox
local THREE = require(shared.three)
local form = require(shared.rider.form)
local ragdoll = require(shared.rider.ragdoll)
local skeleton = require(shared.rider.skeleton)

local POINTS = ragdoll.POINTS
local COUNT = ragdoll.COUNT
local WEIGHT = ragdoll.WEIGHT
local RULE = ragdoll.RULE
local FRAME = 1 / 60
local LEVEL = table.freeze({
	height = function()
		return 0
	end,
	normal = table.freeze({ x = 0, y = 1, z = 0 }),
})
-- A hill as steep as the mountain's: the snow rises this much for each metre up it.
local GRADE = 0.36
local LONG = math.sqrt(1 + GRADE * GRADE)
local HILL = table.freeze({
	height = function(_x: number, z: number)
		return GRADE * z
	end,
	normal = table.freeze({ x = 0, y = 1 / LONG, z = -GRADE / LONG }),
})
-- Metres up: high enough that nothing touches the snow while it is watched.
local ALOFT = 50

-- Standing straight on level snow at the scene's zero.
local function standing()
	return ragdoll.from(skeleton.create().update({}, { crouch = 0, spineHinge = -0.08 }, 0, { x = 0, y = 1, z = 0 }))
end

local function copy(points)
	return { x = table.clone(points.x), y = table.clone(points.y), z = table.clone(points.z) }
end

local function moved(points, x: number, y: number, z: number)
	local shifted = copy(points)
	for index = 1, COUNT do
		shifted.x[index] += x
		shifted.y[index] += y
		shifted.z[index] += z
	end
	return shifted
end

-- `points` turned by `angle` about the upright line through (cx, cz), the way the
-- rules count a board's turn: a quarter of a turn brings what pointed down the hill
-- (-z) round to point across it (+x).
local function turned(points, angle: number, cx: number, cz: number)
	local round = copy(points)
	local c, s = math.cos(angle), math.sin(angle)
	for index = 1, COUNT do
		local x, z = points.x[index] - cx, points.z[index] - cz
		round.x[index], round.z[index] = cx + x * c - z * s, cz + z * c + x * s
	end
	return round
end

-- `points` rolled over by `angle` about the line of their own back: from the middle
-- of the hips to the middle of the shoulders.
local function rolled(points, angle: number)
	local function between(name: string): (number, number, number)
		local a, b = POINTS[name][1], POINTS[name][2]
		return (points.x[a] + points.x[b]) / 2, (points.y[a] + points.y[b]) / 2, (points.z[a] + points.z[b]) / 2
	end
	local ox, oy, oz = between("hips")
	local kx, ky, kz = between("shoulders")
	kx, ky, kz = kx - ox, ky - oy, kz - oz
	local long = math.sqrt(kx * kx + ky * ky + kz * kz)
	kx, ky, kz = kx / long, ky / long, kz / long
	local over = copy(points)
	local c, s = math.cos(angle), math.sin(angle)
	for index = 1, COUNT do
		local x, y, z = points.x[index] - ox, points.y[index] - oy, points.z[index] - oz
		local along = (kx * x + ky * y + kz * z) * (1 - c)
		over.x[index] = ox + x * c + (ky * z - kz * y) * s + kx * along
		over.y[index] = oy + y * c + (kz * x - kx * z) * s + ky * along
		over.z[index] = oz + z * c + (kx * y - ky * x) * s + kz * along
	end
	return over
end

-- `points` laid on the hill at the scene's zero: tipped with the slope.
local function onHill(points)
	local tipped = copy(points)
	for index = 1, COUNT do
		tipped.y[index] = (points.y[index] + points.z[index] * GRADE) / LONG
		tipped.z[index] = (points.z[index] - points.y[index] * GRADE) / LONG
	end
	return tipped
end

-- The middle of a body's weight.
local function middle(points): (number, number, number)
	local x, y, z, whole = 0, 0, 0, 0
	for index = 1, COUNT do
		x += points.x[index] * WEIGHT[index]
		y += points.y[index] * WEIGHT[index]
		z += points.z[index] * WEIGHT[index]
		whole += WEIGHT[index]
	end
	return x / whole, y / whole, z / whole
end

-- Which way the board's nose points, as the rules count it: 0 down the hill.
local function boardYaw(points): number
	return math.atan2(points.x[POINTS.nose] - points.x[POINTS.tail], -(points.z[POINTS.nose] - points.z[POINTS.tail]))
end

local function apart(points, a: number, b: number): number
	return math.sqrt((points.x[a] - points.x[b]) ^ 2 + (points.y[a] - points.y[b]) ^ 2 + (points.z[a] - points.z[b]) ^ 2)
end

-- How unlike `shape` a body is, wherever it is and whichever way round: the most
-- (m) any two of its points are from as far apart as the shape has them.
local function unlike(points, shape): number
	local worst = 0
	for a = 1, COUNT do
		for b = a + 1, COUNT do
			worst = math.max(worst, math.abs(apart(points, a, b) - apart(shape, a, b)))
		end
	end
	return worst
end

local function run(body, seconds: number, ground, how)
	for _ = 1, math.round(seconds / FRAME) do
		body.step(FRAME, ground, how)
	end
end

-- A body that has fallen over and lies still on level snow: a pose its own bones and
-- joints are at rest in. (One let go in a pose they are not, as the skeleton's
-- standing one is not, spends what turning and swinging it has on being put right.)
local rested
local function lain()
	if not rested then
		local body = ragdoll.create()
		body.start(standing())
		run(body, 4, LEVEL)
		assert(body.quiet(), "the body that was to lie still is not still")
		rested = copy(body.points())
	end
	return copy(rested)
end

-- A body let go as `points`, the whole of it turning at `rate` radians a second
-- about the upright line through the middle of its weight.
local function spun(points, rate: number)
	local cx, _, cz = middle(points)
	local body = ragdoll.create()
	body.start(points, turned(points, -rate * 0.001, cx, cz), 0.001)
	return body
end

-- A body let go as `points` with one point of it going `speed` m/s against the rest.
local function flung(points, index: number, speed: number)
	local before = copy(points)
	before.x[index] -= speed * 0.001
	local body = ragdoll.create()
	body.start(points, before, 0.001)
	return body
end

-- How fast (m/s) point `index` goes against the waist, in each of `frames` frames.
local function against(body, index: number, frames: number, how): { number }
	local points = body.points()
	local waist = POINTS.waist
	local lx, ly, lz = points.x[index] - points.x[waist], points.y[index] - points.y[waist], points.z[index] - points.z[waist]
	local speeds = {}
	for frame = 1, frames do
		body.step(FRAME, LEVEL, how)
		local x, y, z = points.x[index] - points.x[waist], points.y[index] - points.y[waist], points.z[index] - points.z[waist]
		speeds[frame] = math.sqrt((x - lx) ^ 2 + (y - ly) ^ 2 + (z - lz) ^ 2) / FRAME
		lx, ly, lz = x, y, z
	end
	return speeds
end

-- Which way a turn (as `along` gives one) takes each of a shape's own lines.
local function lines(turn)
	local q = THREE.Quaternion.new(turn.x, turn.y, turn.z, turn.w)
	return THREE.Vector3.new(1, 0, 0):applyQuaternion(q), THREE.Vector3.new(0, 1, 0):applyQuaternion(q),
		THREE.Vector3.new(0, 0, 1):applyQuaternion(q)
end

local function expectLine(line, x: number, y: number, z: number, label: string)
	expect.near(line.x, x, 1e-9, label)
	expect.near(line.y, y, 1e-9, label)
	expect.near(line.z, z, 1e-9, label)
end

return {
	["a body holding a shape takes it; one that holds nothing stays as it was"] = function()
		local shapes = form.shapes(RULE)
		local stood = moved(standing(), 0, ALOFT, 0)
		for _, side in { "front", "back" } do
			local shape = shapes.down[side]
			expect.truthy(unlike(stood, shape) > 0.8, `{side}: (standing is nothing like it: {unlike(stood, shape)} m)`)
			local held, loose = ragdoll.create(), ragdoll.create()
			held.start(stood)
			loose.start(stood)
			run(held, 0.75, LEVEL, { shape = shape, hold = 10, firm = 16 })
			run(loose, 0.75, LEVEL)
			expect.truthy(unlike(held.points(), shape) < 0.25, `{side}: holding it, {unlike(held.points(), shape)} m from it`)
			expect.truthy(unlike(loose.points(), shape) > 0.6, `{side}: holding nothing, {unlike(loose.points(), shape)} m from it`)
		end
	end,

	["holding itself moves a body nowhere: the middle of its weight goes on as if it held nothing, however unevenly it pulls"] = function()
		local shape = form.shapes(RULE).down.front
		local stood = moved(standing(), 0, ALOFT, 0)
		local going = { x = 3, y = 1, z = -5 }
		-- Its arms alone, and hard.
		local arms = table.create(COUNT, 0)
		for _, name in { "elbows", "hands" } do
			for side = 1, 2 do
				arms[POINTS[name][side]] = 20
			end
		end
		local loose = ragdoll.create()
		loose.start(stood, nil, 0, going)
		run(loose, 0.4, LEVEL)
		local x, y, z = middle(loose.points())
		for _, case in { { "all of it", 10 }, { "its arms alone", arms } } do
			local body = ragdoll.create()
			body.start(stood, nil, 0, going)
			run(body, 0.4, LEVEL, { shape = shape, hold = case[2], firm = 16 })
			local hx, hy, hz = middle(body.points())
			expect.near(hx, x, 1e-9, case[1])
			expect.near(hy, y, 1e-9, case[1])
			expect.near(hz, z, 1e-9, case[1])
			expect.truthy(unlike(body.points(), loose.points()) > 0.3, `{case[1]}: (it did pull itself into another shape)`)
		end
	end,

	["without a turn a body holds its shape whichever way round it lies; given one, it brings itself round to it"] = function()
		local rest = moved(lain(), 0, ALOFT, 0)
		local cx, _, cz = middle(rest)
		-- The shape it is in already, a quarter of a turn round from how it lies.
		local quarter = turned(rest, math.pi / 2, cx, cz)
		local function held(turn): (number, number)
			local body = ragdoll.create()
			body.start(rest)
			local began = boardYaw(body.points())
			run(body, 1, LEVEL, { shape = quarter, hold = 10, firm = 16, steady = 16, turn = turn })
			return boardYaw(body.points()) - began, unlike(body.points(), quarter)
		end
		local round, off = held(nil)
		-- (All but: finding which way round the shape lies on it takes a moment, and
		-- for that moment it is pulled a degree or so.)
		expect.near(round, 0, 0.05, "no turn: it is left lying the way it was")
		expect.truthy(off < 0.01, `no turn: and is still that shape ({off} m off it)`)
		round, off = held({ x = 0, y = 0, z = 0, w = 1 })
		expect.near(round, math.pi / 2, 0.02, "the shape's own way round: it comes round to it")
		expect.truthy(off < 0.01, `the shape's own way round: and is that shape ({off} m off it)`)
	end,

	["holding its shape with no turn given, a body goes on turning as it was"] = function()
		local rest = moved(lain(), 0, ALOFT, 0)
		local function round(how): number
			local body = spun(rest, 2)
			local began = boardYaw(body.points())
			run(body, 0.25, LEVEL, how)
			return boardYaw(body.points()) - began
		end
		local loose = round(nil)
		expect.near(loose, 0.5, 0.01, "(holding nothing: 2 radians a second for a quarter of a second)")
		expect.near(round({ shape = rest, hold = 10, firm = 16 }), loose, 0.005, "holding its shape")
	end,

	["steadying takes the turning out of the whole of a body, so much of it each second; the snow's settling does nothing in the air"] = function()
		local rest = moved(lain(), 0, ALOFT, 0)
		-- How fast it turns (radians a second) over each of two quarters of a second.
		local function rates(how): { number }
			local body = spun(rest, 2)
			local last = boardYaw(body.points())
			local found = {}
			for quarter = 1, 2 do
				run(body, 0.25, LEVEL, how)
				local now = boardYaw(body.points())
				found[quarter] = (now - last) / 0.25
				last = now
			end
			return found
		end
		local loose = rates(nil)
		expect.truthy(loose[2] > 1.9, `(left alone it turns on: {loose[2]} radians a second)`)
		-- A fourth of it each second... 2 e^(-4t), taken over each quarter.
		local steadied = rates({ steady = 4 })
		expect.near(steadied[1], 2 * (1 - math.exp(-1)), 0.02, "the first quarter of a second")
		expect.near(steadied[2], 2 * (math.exp(-1) - math.exp(-2)), 0.02, "the second")
		local settled = rates({ settle = 4 })
		expect.near(settled[1], loose[1], 1e-12, "settling, off the snow")
		expect.near(settled[2], loose[2], 1e-12, "settling, off the snow")
	end,

	["lying on the snow, settling takes the turning out of a body sooner than the snow's rub alone"] = function()
		local rest = lain()
		local function round(settle: number): number
			local body = spun(rest, 2)
			local began = boardYaw(body.points())
			run(body, 8 * FRAME, LEVEL, { settle = settle })
			return boardYaw(body.points()) - began
		end
		local rubbed, settled = round(0), round(8)
		expect.truthy(rubbed > 0.1, `(rubbed alone it turns {rubbed} radians)`)
		expect.truthy(settled > 0 and settled < rubbed * 0.85, `settling it turns {settled} radians, of {rubbed}`)
	end,

	["holding a shape, a limb's own swinging is lost faster; never slower than a body's own tone, and not at all without a shape"] = function()
		local rest = moved(lain(), 0, ALOFT, 0)
		local hand = POINTS.hands[1]
		local function swinging(how): { number }
			return against(flung(rest, hand, 10), hand, 6, how)
		end
		local loose = swinging(nil)
		local firm = swinging({ shape = rest, hold = 0, firm = 16 })
		expect.truthy(loose[6] > 4, `(left alone the hand is still going {loose[6]} m/s after a tenth of a second)`)
		expect.truthy(firm[6] < loose[6] * 0.5, `held firm it goes {firm[6]} m/s, of {loose[6]}`)
		expect.deepNear(swinging({ firm = 16 }), loose, 1e-12, "firm, with no shape")
		expect.deepNear(swinging({ shape = rest, hold = 0, firm = 1 }), loose, 1e-12, "less firm than its own tone")
	end,

	["an arm is brought, not snapped: against the rest of the body it goes no faster than it is let, and a head or a leg is not held back"] = function()
		local rest = moved(lain(), 0, ALOFT, 0)
		local hand = POINTS.hands[1]
		local loose = against(flung(rest, hand, 10), hand, 4)
		local brought = against(flung(rest, hand, 10), hand, 4, { quick = 2 })
		for frame = 2, 4 do
			expect.truthy(loose[frame] > 5, `(left alone the hand goes {loose[frame]} m/s)`)
			expect.truthy(brought[frame] < 2.3, `let 2 m/s, the hand goes {brought[frame]} m/s`)
		end
		for _, index in { POINTS.head, POINTS.knees[1] } do
			expect.deepNear(against(flung(rest, index, 10), index, 4, { quick = 2 }), against(flung(rest, index, 10), index, 4),
				1e-9, `point {index}`)
		end
	end,

	["let go spinning, the whole of a body turns no faster than it is let; one within that is left exactly as it is"] = function()
		local rest = moved(lain(), 0, ALOFT, 0)
		-- How fast it turns over a quarter of a second, and where that leaves it.
		local function after(spin: number?)
			local body = spun(rest, 2)
			if spin then
				body.calm(spin, math.huge)
			end
			local began = boardYaw(body.points())
			run(body, 0.25, LEVEL)
			return (boardYaw(body.points()) - began) / 0.25, copy(body.points())
		end
		local loose, where = after(nil)
		local calmed, there = after(1.2)
		expect.near(calmed / loose, 0.6, 0.01, "1.2 of its 2 radians a second")
		local x, y, z = middle(where)
		local cx, cy, cz = middle(there)
		expect.near(cx, x, 1e-9, "the middle of its weight goes on as it was")
		expect.near(cy, y, 1e-9)
		expect.near(cz, z, 1e-9)
		local within, same = after(3)
		expect.near(within, loose, 1e-12, "let 3, turning at 2")
		expect.deepNear(same, where, 1e-12, "let 3, turning at 2")
	end,

	["let go flailing, no part of a body goes faster against the rest than it is let"] = function()
		local rest = moved(lain(), 0, ALOFT, 0)
		local hand = POINTS.hands[1]
		local loose = against(flung(rest, hand, 10), hand, 1)[1]
		local body = flung(rest, hand, 10)
		body.calm(math.huge, 4)
		expect.near(against(body, hand, 1)[1] / loose, 0.4, 0.05, "4 of its 10 m/s")
		body = flung(rest, hand, 10)
		body.calm(math.huge, 12)
		expect.near(against(body, hand, 1)[1], loose, 1e-12, "let 12, going 10")
	end,

	["however hard a body came down, it is left going into the snow no faster than it is let: along the snow it goes on as it was"] = function()
		local stood = moved(standing(), 0, ALOFT, 0)
		-- Where a body going `velocity` is a tenth of a second on, landed or not.
		local function gone(velocity, most: number?, normal)
			local body = ragdoll.create()
			body.start(stood, nil, 0, velocity)
			if most then
				body.land(most, normal)
			end
			run(body, 0.1, LEVEL)
			return copy(body.points())
		end
		-- Level snow: 9 m/s down onto it, and 12 along it.
		expect.deepNear(gone({ x = 0, y = -9, z = -12 }, 2.5), gone({ x = 0, y = -2.5, z = -12 }), 1e-9, "level")
		-- Coming down no harder than that, or going up, it is left alone.
		expect.deepNear(gone({ x = 0, y = -1, z = -12 }, 2.5), gone({ x = 0, y = -1, z = -12 }), 0, "slower")
		expect.deepNear(gone({ x = 0, y = 4, z = -12 }, 2.5), gone({ x = 0, y = 4, z = -12 }), 0, "going up")
		-- A hill: into the snow is square to it. 12 m/s down the hill and `into` into it.
		local normal = HILL.normal
		local function onto(into: number)
			return { x = -normal.x * into, y = -12 * GRADE / LONG - normal.y * into, z = -12 / LONG - normal.z * into }
		end
		expect.deepNear(gone(onto(6), 2.5, normal), gone(onto(2.5)), 1e-9, "a hill")
	end,

	["what a body feels of how it lies: its chest to the sky or to the snow, by the snow's own lie"] = function()
		local shapes = form.shapes(RULE)
		local function facing(points, normal): number
			local body = ragdoll.create()
			body.start(points)
			return body.sense(normal).facing
		end
		expect.near(facing(standing()), 0, 0.05, "standing, its chest faces along the snow")
		local back, front = facing(shapes.slide.back), facing(shapes.slide.front)
		expect.truthy(back > 0.9, `on its back: {back}`)
		expect.truthy(front < -0.9, `on its front: {front}`)
		-- On a hill the sky is the way the snow faces.
		local tipped = onHill(shapes.slide.back)
		expect.near(facing(tipped, HILL.normal), back, 1e-9, "on its back on a hill")
		expect.truthy(facing(tipped) < back - 0.03, `(by straight up it is less: {facing(tipped)})`)
	end,

	["what a body feels of the snow: how much of its weight is on it, and whether its trunk is"] = function()
		local function felt(points)
			local body = ragdoll.create()
			body.start(points)
			for _ = 1, 3 do
				body.step(FRAME, LEVEL)
			end
			local feel = body.sense()
			return feel.weight, feel.trunk
		end
		local weight, trunk = felt(moved(standing(), 0, ALOFT, 0))
		expect.equal(weight, 0, "in the air")
		expect.equal(trunk, false, "in the air")
		weight, trunk = felt(standing())
		expect.truthy(weight > 0 and weight < 0.2, `standing on its board: {weight} of its weight`)
		expect.equal(trunk, false, "standing on its board")
		weight, trunk = felt(lain())
		expect.truthy(weight > 0.5, `lying down: {weight} of its weight`)
		expect.equal(trunk, true, "lying down")
	end,

	["how a body lies along the snow: the turn of a shape that is the same way round as it is"] = function()
		local sat = form.shapes(RULE).stop.sit
		local angle = 0.7
		local c, s = math.cos(angle), math.sin(angle)
		local body = ragdoll.create()
		body.start(turned(sat, angle, 0, 0))
		local faces, up, across = lines(body.along(nil))
		expectLine(faces, c, 0, s, "the way it faces")
		expectLine(up, 0, 1, 0, "off the snow")
		expectLine(across, -s, 0, c, "along its hips")
		-- On a hill, it is the hill it lies along.
		body.start(onHill(turned(sat, angle, 0, 0)))
		faces, up, across = lines(body.along(HILL.normal))
		expectLine(faces, c, s * GRADE / LONG, s / LONG, "on a hill: the way it faces")
		expectLine(up, HILL.normal.x, HILL.normal.y, HILL.normal.z, "on a hill: off the snow")
		expectLine(across, -s, c * GRADE / LONG, c / LONG, "on a hill: along its hips")
		-- With one hip all but over the other there is nothing to tell by: it is as it last was.
		body.start(turned(sat, angle, 0, 0))
		local was = lines(body.along(nil))
		local stacked = { x = {}, y = {}, z = {} }
		stacked.x[POINTS.hips[1]], stacked.y[POINTS.hips[1]], stacked.z[POINTS.hips[1]] = 0, 1, 0
		stacked.x[POINTS.hips[2]], stacked.y[POINTS.hips[2]], stacked.z[POINTS.hips[2]] = 0.05, 1.23, 0
		body.settle(stacked, 1)
		faces = lines(body.along(nil))
		expectLine(faces, was.x, was.y, was.z, "on its side")
	end,

	["lying flat, a body is told by its back wherever its hips have rolled: toward its head on its front, away from it on its back"] = function()
		local shapes = form.shapes(RULE)
		local angle = 0.7
		for _, case in { { "front", 1 }, { "back", -1 } } do
			local flat = shapes.slide[case[1]]
			local body = ragdoll.create()
			body.start(turned(flat, angle, 0, 0))
			local faces, up = lines(body.along(nil, case[2]))
			expectLine(faces, math.cos(angle), 0, math.sin(angle), `on its {case[1]}`)
			expectLine(up, 0, 1, 0, `on its {case[1]}`)
			-- Rolled most of the way onto its side, and lying another way round.
			body.start(turned(rolled(flat, 1.3), angle + 1, 0, 0))
			faces, up = lines(body.along(nil, case[2]))
			expectLine(faces, math.cos(angle + 1), 0, math.sin(angle + 1), `on its {case[1]}, rolled`)
			expectLine(up, 0, 1, 0, `on its {case[1]}, rolled`)
		end
		-- Upright, there is no lying to go by: it is told by its hips.
		local body = ragdoll.create()
		body.start(standing())
		local faces = lines(body.along(nil))
		local lying = lines(body.along(nil, 1))
		expectLine(lying, faces.x, faces.y, faces.z, "standing")
	end,

	["how a body lies on a hill is told by the hill: a board flat on it is flat"] = function()
		-- Stood across the hill, the board's toe edge up it.
		local body = ragdoll.create()
		body.start(onHill(turned(standing(), math.pi / 2, 0, 0)))
		expect.near(body.lying(HILL.normal).tipped, 0, 1e-9, "by the hill")
		expect.near(body.lying().tipped, GRADE / LONG, 1e-9, "(by straight up it stands on its heel edge)")
	end,

	["on the snow a body brings its feet round to where they are wanted, no faster than it is let, and stops there; in the air it cannot"] = function()
		-- Which way the board is from the hips, along the snow.
		local function feet(points): (number, number)
			return (points.x[POINTS.nose] + points.x[POINTS.tail] - points.x[POINTS.hips[1]] - points.x[POINTS.hips[2]]) / 2,
				(points.z[POINTS.nose] + points.z[POINTS.tail] - points.z[POINTS.hips[1]] - points.z[POINTS.hips[2]]) / 2
		end
		-- How far round (radians) its feet are from the way (x, z).
		local function left(points, x: number, z: number): number
			local fx, fz = feet(points)
			return math.acos(math.clamp((fx * x + fz * z) / math.sqrt((fx * fx + fz * fz) * (x * x + z * z)), -1, 1))
		end
		-- A body lying still, asked to bring its feet a quarter of a turn round.
		local function asked(way: number, rate: number, height: number)
			local body = ragdoll.create()
			body.start(moved(lain(), 0, height, 0))
			run(body, 0.2, LEVEL)
			local fx, fz = feet(body.points())
			return body, { x = -fz * way, z = fx * way, rate = rate }
		end
		for _, way in { 1, -1 } do
			local body, swing = asked(way, 3, 0)
			local x, _, z = middle(body.points())
			run(body, 0.2, LEVEL, { swing = swing })
			expect.near(left(body.points(), swing.x, swing.z), math.pi / 2 - 0.6, 0.05, "3 radians a second, for a fifth of a second")
			local nx, _, nz = middle(body.points())
			expect.truthy(math.sqrt((nx - x) ^ 2 + (nz - z) ^ 2) < 0.02, "about the middle of its weight")
			run(body, 2.4, LEVEL, { swing = swing })
			expect.truthy(left(body.points(), swing.x, swing.z) < 0.05, `and stops there: {left(body.points(), swing.x, swing.z)} radians off`)
		end
		-- Let faster than it comes, it eases in: a sixth of what is left... six times a second.
		local body, swing = asked(1, 100, 0)
		run(body, 0.2, LEVEL, { swing = swing })
		expect.near(left(body.points(), swing.x, swing.z), math.pi / 2 * math.exp(-6 * 0.2), 0.03, "eased in")
		body, swing = asked(1, 3, ALOFT)
		run(body, 0.2, LEVEL, { swing = swing })
		expect.near(left(body.points(), swing.x, swing.z), math.pi / 2, 1e-6, "in the air")
	end,

	["what lies between a body and the rider is made up so much each second: at its own pace, unless it is asked for faster"] = function()
		-- How far (m) the board is from a rider put a metre from it, after a step and
		-- then after `frames` more.
		local function gap(gather: number?, frames: number): (number, number)
			local body = ragdoll.create()
			body.start(lain())
			local points = body.points()
			local function board(): (number, number)
				return (points.x[POINTS.nose] + points.x[POINTS.tail]) / 2, (points.z[POINTS.nose] + points.z[POINTS.tail]) / 2
			end
			local x, z = board()
			local toward = { x = x + 0.6, z = z - 0.8 }
			local how = { toward = toward, board = 1, gather = gather }
			local function far(): number
				local bx, bz = board()
				return math.sqrt((bx - toward.x) ^ 2 + (bz - toward.z) ^ 2)
			end
			body.step(FRAME, LEVEL, how)
			local first = far()
			for _ = 1, frames do
				body.step(FRAME, LEVEL, how)
			end
			return far(), first
		end
		local own, first = gap(nil, 6)
		expect.near(first, 1, 0.005, "(not knowing where the rider was, it is left where it is for a step)")
		expect.near(own, math.exp(-3 * 0.1), 0.005, "its own pace: 3 a second")
		expect.near(gap(0.5, 6), math.exp(-3 * 0.1), 0.005, "asked for slower than that, it keeps its own")
		expect.near(gap(30, 6), math.exp(-30 * 0.1), 0.005, "asked for 30 a second")
	end,

	["handed back, a body goes a share of the way to where it is wanted, and at the end all of it"] = function()
		local stood = standing()
		local wanted = moved(stood, 1, 2, 3)
		local body = ragdoll.create()
		body.start(stood)
		local points = body.points()
		body.settle(wanted, 0.25)
		for index = 1, COUNT do
			expect.near(points.x[index], stood.x[index] + 0.25, 1e-12, `a quarter of the way: point {index}`)
			expect.near(points.y[index], stood.y[index] + 0.5, 1e-12)
			expect.near(points.z[index], stood.z[index] + 0.75, 1e-12)
		end
		-- All of the way; more than all of it is all of it; and no share at all is none.
		for _, case in { { 1, 1 }, { 5, 1 }, { 0 / 0, 0 }, { -1, 0 } } do
			body.start(stood)
			body.settle(wanted, case[1])
			for index = 1, COUNT do
				expect.near(points.x[index], stood.x[index] + case[2], 1e-12, `share {case[1]}: point {index}`)
				expect.near(points.y[index], stood.y[index] + 2 * case[2], 1e-12)
				expect.near(points.z[index], stood.z[index] + 3 * case[2], 1e-12)
			end
		end
		-- A point nobody said where to put is left where it is.
		local head = POINTS.head
		wanted.x[head], wanted.y[head], wanted.z[head] = nil, nil, nil
		body.start(stood)
		body.settle(wanted, 1)
		expect.equal(points.y[head], stood.y[head], "the head, not said")
		expect.near(points.y[POINTS.waist], stood.y[POINTS.waist] + 2, 1e-12, "the waist, said")
	end,
}
