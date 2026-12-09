-- Getting up (shared/rider/getup): the poses a fallen rider pulls themselves
-- through, from gathered on the snow to standing as the skeleton stands them.

local expect = require(script.Parent.expect)
local shared = script.Parent.Parent.SlopeBlox
local getup = require(shared.rider.getup)
local ragdoll = require(shared.rider.ragdoll)
local skeleton = require(shared.rider.skeleton)

local POINTS = ragdoll.POINTS
local LEVEL = table.freeze({ x = 0, y = 1, z = 0 })
-- A hill that rises 0.36 m for each metre up it.
local SLOPE = table.freeze({ x = 0, y = 1 / math.sqrt(1 + 0.36 ^ 2), z = -0.36 / math.sqrt(1 + 0.36 ^ 2) })

local function standing(normal)
	return skeleton.create().update({}, { crouch = 0, spineHinge = -0.08 }, 0, normal or LEVEL)
end

-- The body posed as getting up has it `share` of the way through.
local function posed(share: number, way: string, lieYaw: number, normal)
	local stood = standing(normal)
	local targets = getup.targets(share, way, lieYaw, stood, normal or LEVEL, ragdoll.arrays())
	local body = ragdoll.create()
	body.start(targets)
	return targets, body, stood
end

local function apart(points, a: number, b: number): number
	return math.sqrt((points.x[a] - points.x[b]) ^ 2 + (points.y[a] - points.y[b]) ^ 2 + (points.z[a] - points.z[b]) ^ 2)
end

local function worstBone(points): number
	local worst = 0
	for _, bone in ragdoll.BONES do
		worst = math.max(worst, math.abs(apart(points, bone[1], bone[2]) - bone[3]) / bone[3])
	end
	return worst
end

-- How far the hips are from the middle of where the board lay, toward the edge its
-- toes were at (lying flat at `lieYaw`, at the scene's zero).
local function hipsToeward(points, lieYaw: number): number
	local x = (points.x[POINTS.hips[1]] + points.x[POINTS.hips[2]]) / 2
	local z = (points.z[POINTS.hips[1]] + points.z[POINTS.hips[2]]) / 2
	return x * math.cos(lieYaw) + z * math.sin(lieYaw)
end

-- How far a point is off the plane of the snow through `through`.
local function offSnow(points, index: number, through, normal): number
	return (points.x[index] - through.x) * normal.x + (points.y[index] - through.y) * normal.y
		+ (points.z[index] - through.z) * normal.z
end

-- How far (m, level) the middle of a body's weight is from the middle of its board:
-- most of it is in the trunk.
local HEAVY = { hips = 8, waist = 12, shoulders = 8, head = 5, knees = 5, elbows = 2.5, hands = 1.5, ankles = 3 }
local function offBoard(points): number
	local x, z, whole = 0, 0, 0
	for name, weight in HEAVY do
		local at = POINTS[name]
		for _, index in if type(at) == "table" then at else { at } do
			x += points.x[index] * weight
			z += points.z[index] * weight
			whole += weight
		end
	end
	local bx, bz = (points.x[POINTS.toe] + points.x[POINTS.heel]) / 2, (points.z[POINTS.toe] + points.z[POINTS.heel]) / 2
	return math.sqrt((x / whole - bx) ^ 2 + (z / whole - bz) ^ 2)
end

return {
	["on a hill they balance by gravity, not square to the snow: off the snow, their weight is over their board"] = function()
		for _, way in { "sit", "kneel" } do
			local lieYaw = getup.yaw(way, SLOPE)
			for _, share in { getup.crouched(way), 0.7, 0.82, 0.9 } do
				local targets = posed(share, way, lieYaw, SLOPE)
				expect.truthy(offBoard(targets) < 0.22,
					string.format("%s, %.2f of the way up: their weight is %.2f m from over the board", way, share, offBoard(targets)))
				-- And their back is as upright as it is on the level.
				local level = posed(share, way, lieYaw, LEVEL)
				local function lean(points): number
					local up = points.y[POINTS.head] - (points.y[POINTS.hips[1]] + points.y[POINTS.hips[2]]) / 2
					local along = math.sqrt((points.x[POINTS.head] - (points.x[POINTS.hips[1]] + points.x[POINTS.hips[2]]) / 2) ^ 2
						+ (points.z[POINTS.head] - (points.z[POINTS.hips[1]] + points.z[POINTS.hips[2]]) / 2) ^ 2)
					return math.atan2(along, up)
				end
				expect.near(lean(targets), lean(level), 0.12, string.format("%s, %.2f of the way up: how far the back leans", way, share))
			end
		end
	end,

	["across a hill they come up over a board set on its uphill edge: tipped under them as it is on the level, and let down flat to ride"] = function()
		for _, way in { "sit", "kneel" } do
			local lieYaw = getup.yaw(way, SLOPE)
			-- Sat above it the heel edge is the one up the hill; knelt, the toe edge.
			local upper = if way == "sit" then POINTS.heel else POINTS.toe
			local lower = if way == "sit" then POINTS.toe else POINTS.heel
			-- Up over the board, low, before it has begun to swing round.
			local share = getup.crouched(way)
			local hill, _, stood = posed(share, way, lieYaw, SLOPE)
			local level = posed(share, way, lieYaw, LEVEL)
			local board = stood.parts.board.position
			local through = { x = stood.origin.x + board.x, y = stood.origin.y + board.y, z = stood.origin.z + board.z }
			-- (Lying flat on this hill its lower edge would be 0.135 m under its upper one.)
			expect.near(hill.y[lower] - hill.y[upper], level.y[lower] - level.y[upper], 0.012,
				`{way}: how far its lower edge is above its upper one, as on the level`)
			expect.truthy(hill.y[lower] >= hill.y[upper], `{way}: it does not point down the hill`)
			expect.near(offSnow(hill, upper, through, SLOPE), 0, 0.005, `{way}: the edge up the hill is on the snow`)
			expect.truthy(offSnow(hill, lower, through, SLOPE) > 0.1,
				`{way}: the edge down the hill is {offSnow(hill, lower, through, SLOPE)} m off it`)
			-- Standing, it is flat on the snow under them.
			hill = posed(1, way, lieYaw, SLOPE)
			expect.near(offSnow(hill, upper, through, SLOPE), 0, 0.005, `{way}, standing: flat on the snow`)
			expect.near(offSnow(hill, lower, through, SLOPE), 0, 0.005, `{way}, standing: flat on the snow`)
		end
	end,

	["which way a rider gets up goes by how they lie"] = function()
		expect.equal(getup.way({ tipped = 0.6, toeward = 0.5, faceUp = false }), "sit", "board on its heel edge: on their back")
		expect.equal(getup.way({ tipped = -0.6, toeward = -0.5, faceUp = true }), "kneel", "on its toe edge: on their front")
		expect.equal(getup.way({ tipped = 0, toeward = -0.3, faceUp = false }), "sit", "board flat, hips behind the heels")
		expect.equal(getup.way({ tipped = 0, toeward = 0.3, faceUp = true }), "kneel", "board flat, hips past the toes")
		expect.equal(getup.way({ tipped = 0, toeward = 0, faceUp = true }), "sit", "over the board, facing the sky")
		expect.equal(getup.way({ tipped = 0, toeward = 0, faceUp = false }), "kneel", "over the board, facing the snow")
	end,

	["they start gathered low beside the board: sat behind its heel edge, or knelt past its toe edge"] = function()
		for _, lieYaw in { 0, math.pi / 2, -2.2 } do
			local sat, sitting = posed(0, "sit", lieYaw)
			local lying = sitting.lying()
			expect.near(lying.boardYaw, lieYaw, 1e-6, "the board lies as it fell")
			expect.truthy(hipsToeward(sat, lieYaw) < -0.4, `sat {hipsToeward(sat, lieYaw)} m toward the toes`)
			expect.equal(getup.way(lying), "sit", "and lying like that, sitting up is how they would get up")
			expect.truthy(lying.tipped > 0.3, "the board up on its heel edge")
			expect.truthy(sat.y[POINTS.head] < 1.6, `head at {sat.y[POINTS.head]}`)
			expect.truthy(math.max(sat.y[POINTS.hips[1]], sat.y[POINTS.hips[2]]) < 0.5, "hips on the snow")

			local knelt, kneeling = posed(0, "kneel", lieYaw)
			lying = kneeling.lying()
			expect.near(lying.boardYaw, lieYaw, 1e-6)
			expect.truthy(hipsToeward(knelt, lieYaw) > 0.4, `knelt {hipsToeward(knelt, lieYaw)} m toward the toes`)
			expect.equal(getup.way(lying), "kneel")
			expect.truthy(lying.tipped < -0.3, "the board up on its toe edge")
			expect.truthy(math.max(knelt.y[POINTS.hands[1]], knelt.y[POINTS.hands[2]]) < 0.3, "hands on the snow")
		end
	end,

	["the poses on the snow are ones a body can make: every bone its own length"] = function()
		for _, way in { "sit", "kneel" } do
			for _, share in { 0, 0.3, 0.64 } do
				local targets = posed(share, way, 0.7)
				expect.truthy(worstBone(targets) < 0.05, `{way} at {share}: a bone is off by {worstBone(targets)}`)
			end
		end
	end,

	["on a hill the board lies on the snow, on the edge the rider gets up over"] = function()
		for _, lieYaw in { 0, math.pi / 2, math.pi, 0.7 } do
			local stood = standing(SLOPE)
			local through = { x = stood.origin.x + stood.parts.board.position.x,
				y = stood.origin.y + stood.parts.board.position.y, z = stood.origin.z + stood.parts.board.position.z }
			local sat = getup.targets(0, "sit", lieYaw, stood, SLOPE, ragdoll.arrays())
			expect.near(offSnow(sat, POINTS.heel, through, SLOPE), 0, 0.02, `heel edge on the snow, lying at {lieYaw}`)
			expect.truthy(offSnow(sat, POINTS.toe, through, SLOPE) > 0.1, "toe edge up off it")
			local knelt = getup.targets(0, "kneel", lieYaw, stood, SLOPE, ragdoll.arrays())
			expect.near(offSnow(knelt, POINTS.toe, through, SLOPE), 0, 0.02, `toe edge on the snow, lying at {lieYaw}`)
			expect.truthy(offSnow(knelt, POINTS.heel, through, SLOPE) > 0.1, "heel edge up off it")
		end
	end,

	["they come up through a crouch over the board, higher all the way"] = function()
		for _, way in { "sit", "kneel" } do
			local last = -math.huge
			for step = 0, 20 do
				local targets = posed(step / 20, way, 1.1)
				local hips = (targets.y[POINTS.hips[1]] + targets.y[POINTS.hips[2]]) / 2
				expect.truthy(hips >= last - 0.02, `{way}: hips at {hips} after {last}`)
				last = hips
			end
			local crouched, crouching = posed(getup.crouched(way), way, 1.1)
			expect.near(crouching.lying().toeward, 0, 0.3, `{way}: crouched over the board`)
			expect.near(crouching.lying().boardYaw, 1.1, 0.5, "which has only begun to swing round")
			expect.truthy(crouched.y[POINTS.head] < 2, "not yet standing")
		end
	end,

	["at the end they stand exactly as the skeleton has them, the board swung round to ride"] = function()
		-- (On a hill that falls away to one side as well, the board they stand on is
		-- tipped across: it is as the skeleton has it there too, not held on an edge.)
		local long = math.sqrt(1 + 0.36 ^ 2 + 0.2 ^ 2)
		local sidelong = table.freeze({ x = 0.2 / long, y = 1 / long, z = -0.36 / long })
		for name, hill in { ["the hill"] = SLOPE, ["a sidelong hill"] = sidelong } do
			for _, way in { "sit", "kneel" } do
				for _, lieYaw in { 0, 2.4 } do
					local targets, _, stood = posed(1, way, lieYaw, hill)
					expect.deepNear(targets, ragdoll.from(stood), 1e-9, `{name}: {way} from {lieYaw}`)
				end
			end
		end
	end,

	["they pull harder as they go: holding themselves sat at first, then holding each pose to the centimetre"] = function()
		expect.equal(getup.pull(0), getup.HELD, "as they held themselves sat")
		expect.truthy(getup.HELD >= 12 and getup.HELD <= 16, "which sags a few centimetres under their weight")
		expect.truthy(getup.pull(0.2) > getup.pull(0), "then more")
		expect.truthy(getup.pull(0.45) >= 25, "then firmly")
		expect.equal(getup.pull(1), getup.pull(0.45))
	end,
}
