-- The shapes of a body (shared/rider/form): what a falling rider holds, and the
-- poses they get up through.

local expect = require(script.Parent.expect)
local shared = script.Parent.Parent.SlopeBlox
local THREE = require(shared.three)
local form = require(shared.rider.form)
local ragdoll = require(shared.rider.ragdoll)

local POINTS = ragdoll.POINTS
local RULE = ragdoll.RULE
-- A hill a third of a radian steep, as a body over a board lying across it finds
-- it: which way is up, with the board's toe edge down the hill.
local STEEP = 0.35
local UP = table.freeze({ x = -math.sin(STEEP), y = math.cos(STEEP), z = 0 })

local function apart(points, a: number, b: number): number
	return math.sqrt((points.x[a] - points.x[b]) ^ 2 + (points.y[a] - points.y[b]) ^ 2 + (points.z[a] - points.z[b]) ^ 2)
end

-- The furthest any bone, or the board, is from its own length, as a share of it.
local function worstBone(points): number
	local worst = 0
	for _, bone in ragdoll.BONES do
		worst = math.max(worst, math.abs(apart(points, bone[1], bone[2]) - bone[3]) / bone[3])
	end
	return worst
end

-- The middle of a pair of points, seen from the side: (x, y).
local function mid(points, name: string): (number, number)
	local at = POINTS[name]
	return (points.x[at[1]] + points.x[at[2]]) / 2, (points.y[at[1]] + points.y[at[2]]) / 2
end

-- (x, y) as it is seen standing plumb on the hill, not square to its snow.
local function plumb(x: number, y: number): (number, number)
	return x * math.cos(STEEP) + y * math.sin(STEEP), -x * math.sin(STEEP) + y * math.cos(STEEP)
end

local function lowestOfBoard(points): number
	return math.min(points.y[POINTS.nose], points.y[POINTS.tail], points.y[POINTS.toe], points.y[POINTS.heel])
end

return {
	["every shape a body is asked to hold is one it can make: each bone its own length, the board in one piece"] = function()
		local shapes = form.shapes(RULE)
		local all = {
			["going down forward"] = shapes.down.front, ["going down backward"] = shapes.down.back,
			["sliding on its front"] = shapes.slide.front, ["sliding on its back"] = shapes.slide.back,
			["stopped on its knees"] = shapes.stop.kneel, ["stopped sat"] = shapes.stop.sit,
		}
		for _, way in { "sit", "kneel" } do
			for index, pose in ipairs(shapes.ways[way]) do
				all[`{way} {index}`] = form.over(RULE, pose)
				all[`{way} {index}, on a hill`] = form.over(RULE, pose, nil,
					if way == "sit" then UP else { x = -UP.x, y = UP.y, z = 0 })
			end
		end
		for name, points in all do
			expect.truthy(worstBone(points) < 0.05, `{name}: a bone is off by {worstBone(points)} of its length`)
		end
	end,

	["sliding, a body lies along the snow with its board held up off it: head first on its front, feet first on its back"] = function()
		local shapes = form.shapes(RULE)
		for side, way in { front = 1, back = -1 } do
			local lying = shapes.slide[side]
			local hipsX, hipsY = mid(lying, "hips")
			local shouldersX, shouldersY = mid(lying, "shoulders")
			expect.truthy((shouldersX - hipsX) * way > 0.4, `{side}: the shoulders are {shouldersX - hipsX} m along from the hips`)
			expect.truthy(math.abs(shouldersY - hipsY) < 0.35, `{side}: the shoulders lie {shouldersY - hipsY} m above the hips`)
			expect.truthy(lowestOfBoard(lying) > hipsY + 0.15,
				`{side}: the lowest of the board is {lowestOfBoard(lying) - hipsY} m above the hips`)
		end
	end,

	["going down, the hands go out at the snow: ahead of the shoulders onto the knees, behind them sat back"] = function()
		local shapes = form.shapes(RULE)
		local front, back = shapes.down.front, shapes.down.back
		local handsX, handsY = mid(front, "hands")
		local shouldersX = mid(front, "shoulders")
		local _, kneesY = mid(front, "knees")
		expect.truthy(handsX > shouldersX + 0.2, `forward: the hands are {handsX - shouldersX} m ahead of the shoulders`)
		expect.truthy(handsY < 0.2 and kneesY < 0.2, `forward: hands {handsY} m and knees {kneesY} m off the snow`)
		expect.truthy(front.y[POINTS.heel] > front.y[POINTS.toe] + 0.1, "forward: over the board's toe edge")
		handsX, handsY = mid(back, "hands")
		shouldersX = mid(back, "shoulders")
		local _, hipsY = mid(back, "hips")
		expect.truthy(handsX < shouldersX - 0.1, `backward: the hands are {shouldersX - handsX} m behind the shoulders`)
		expect.truthy(handsY < 0.2 and hipsY < 0.25, `backward: hands {handsY} m and hips {hipsY} m off the snow`)
		expect.truthy(back.y[POINTS.toe] > back.y[POINTS.heel] + 0.1, "backward: over the board's heel edge")
	end,

	["on a hill what is up on its feet goes by which way is up: hips over the ankles and the back as on the level, the board on its uphill edge"] = function()
		local crouched = form.ways(RULE).sit[4]
		local level, hill = form.over(RULE, crouched), form.over(RULE, crouched, nil, UP)
		local function hipsFromAnkles(points): (number, number)
			local hipsX, hipsY = mid(points, "hips")
			local anklesX, anklesY = mid(points, "ankles")
			return hipsX - anklesX, hipsY - anklesY
		end
		local function back(points): (number, number)
			return points.x[POINTS.head] - points.x[POINTS.waist], points.y[POINTS.head] - points.y[POINTS.waist]
		end
		local wasX, wasY = hipsFromAnkles(level)
		local x, y = plumb(hipsFromAnkles(hill))
		expect.near(x, wasX, 1e-9, "the hips as far over the ankles, seen plumb")
		expect.near(y, wasY, 1e-9)
		wasX, wasY = back(level)
		x, y = plumb(back(hill))
		expect.near(x, wasX, 1e-9, "the back leaning as far, seen plumb")
		expect.near(y, wasY, 1e-9)
		-- Square to the snow they would be hanging out over the hill.
		local squareX = hipsFromAnkles(hill)
		expect.truthy(squareX < wasX - 0.1, `the hips are {wasX - squareX} m up the hill of where the snow would have them`)
		-- The board: up on the edge up the hill until it is level across, and the edge it was on still on the snow.
		local _, toe = plumb(hill.x[POINTS.toe], hill.y[POINTS.toe])
		local _, heel = plumb(hill.x[POINTS.heel], hill.y[POINTS.heel])
		expect.truthy(toe >= heel, `the toe edge is {toe - heel} m above the heel edge, seen plumb`)
		expect.near(hill.y[POINTS.heel], level.y[POINTS.heel], 1e-9, "the heel edge on the snow")
		-- Told not to set it, the board lies as the snow has it.
		local unset = table.clone(crouched)
		unset.set = 0
		local lying = form.over(RULE, unset, nil, UP)
		expect.near(lying.y[POINTS.toe], level.y[POINTS.toe], 1e-9, "left as the snow has it")
	end,

	["on a hill what is on the snow stays on it: propped on the hands nothing moves, and sat up only the back does"] = function()
		local ways = form.ways(RULE)
		local level, hill = form.over(RULE, ways.sit[1]), form.over(RULE, ways.sit[1], nil, UP)
		for index = 1, ragdoll.COUNT do
			expect.near(hill.x[index], level.x[index], 1e-9, `propped: point {index}`)
			expect.near(hill.y[index], level.y[index], 1e-9)
		end
		level, hill = form.over(RULE, ways.sit[2]), form.over(RULE, ways.sit[2], nil, UP)
		for _, name in { "hips", "hands", "ankles" } do
			local wasX, wasY = mid(level, name)
			local x, y = mid(hill, name)
			expect.near(x, wasX, 1e-9, `sat up: the {name}`)
			expect.near(y, wasY, 1e-9)
		end
		local wasX = level.x[POINTS.head] - level.x[POINTS.waist]
		local x = plumb(hill.x[POINTS.head] - hill.x[POINTS.waist], hill.y[POINTS.head] - hill.y[POINTS.waist])
		expect.near(x, wasX, 1e-9, "sat up: the back as upright as on the level")
		expect.truthy(hill.x[POINTS.head] < level.x[POINTS.head] - 0.1, "which is further back than square to the snow")
	end,

	["on a hill free hands are carried with the back, and hands that are on something stay on it"] = function()
		local ways = form.ways(RULE)
		local function handFromShoulder(points, side: number): (number, number)
			local hand, shoulder = POINTS.hands[side], POINTS.shoulders[side]
			return points.x[hand] - points.x[shoulder], points.y[hand] - points.y[shoulder]
		end
		-- Crouched over the board, arms out: where the hands are from the shoulders is as on the level, seen plumb.
		local level, hill = form.over(RULE, ways.sit[4]), form.over(RULE, ways.sit[4], nil, UP)
		for side = 1, 2 do
			local wasX, wasY = handFromShoulder(level, side)
			local x, y = plumb(handFromShoulder(hill, side))
			expect.near(x, wasX, 1e-9, `crouched: hand {side} from its shoulder`)
			expect.near(y, wasY, 1e-9, `crouched: hand {side} from its shoulder`)
			local squareX = handFromShoulder(hill, side)
			expect.truthy(math.abs(squareX - wasX) > 0.05, "(which square to the snow it is not)")
		end
		-- Tucked, a hand on each knee: the back comes upright and the hands stay on the knees.
		level, hill = form.over(RULE, ways.sit[2]), form.over(RULE, ways.sit[2], nil, UP)
		for side = 1, 2 do
			local hand = POINTS.hands[side]
			expect.near(hill.x[hand], level.x[hand], 1e-9, `tucked: hand {side}`)
			expect.near(hill.y[hand], level.y[hand], 1e-9, `tucked: hand {side}`)
		end
	end,

	["part of the way from one pose to the next is that much of each of its numbers"] = function()
		local ways = form.ways(RULE)
		local from, to = ways.sit[2], ways.sit[3]
		local half = form.between(from, to, 0.5)
		expect.near(half.hips[1], (from.hips[1] + to.hips[1]) / 2, 1e-12)
		expect.near(half.hips[2], (from.hips[2] + to.hips[2]) / 2, 1e-12)
		expect.near(half.roll, (from.roll + to.roll) / 2, 1e-12)
		expect.near(half.spine[1], (from.spine[1] + to.spine[1]) / 2, 1e-12)
		expect.near(half.hands[2][3], (from.hands[2][3] + to.hands[2][3]) / 2, 1e-12)
		-- (Sat, to up on their feet; hands on the knees, to hands carried with the back.)
		expect.near(half.stand, 0.5, 1e-12)
		expect.near(half.upright, 1, 1e-12)
		expect.near(half.free, 0.5, 1e-12)
		expect.near(half.set, 0.5, 1e-12)
		expect.equal(half.edge, from.edge)
		local none, all = form.between(from, to, 0), form.between(from, to, 1)
		expect.near(none.hips[1], from.hips[1], 1e-12)
		expect.near(all.hips[1], to.hips[1], 1e-12)
		-- The board drawn in from where it lay with the legs out.
		local drawn = form.between(ways.sit[1], ways.sit[2], 0.25)
		expect.near(drawn.out, ways.sit[1].out * 0.75, 1e-12)
		expect.truthy(ways.sit[1].out > 0.1, "(it lay further out)")
	end,

	["the turn that stands a thing upright takes straight up to where up is"] = function()
		for _, up in { { -0.3, 0.9, 0.2 }, { 0.5, 0.8, -0.1 }, { 0, 1, 0 }, { 0, 0.6, 0.8 } } do
			local long = math.sqrt(up[1] ^ 2 + up[2] ^ 2 + up[3] ^ 2)
			local x, y, z = up[1] / long, up[2] / long, up[3] / long
			local ax, az, angle = form.tilt({ x = x, y = y, z = z })
			local turned = form.swung(THREE.Vector3.new(0, 1, 0), ax, az, angle)
			expect.near(turned.x, x, 1e-9)
			expect.near(turned.y, y, 1e-9)
			expect.near(turned.z, z, 1e-9)
			-- And back; and what lies along the line it is about is left where it is.
			form.swung(turned, ax, az, -angle)
			expect.near(turned.y, 1, 1e-9)
			local along = form.swung(THREE.Vector3.new(ax, 0, az), ax, az, angle)
			expect.near(along.x, ax, 1e-9)
			expect.near(along.z, az, 1e-9)
		end
		local _, _, none = form.tilt(nil)
		expect.equal(none, 0)
	end,
}
