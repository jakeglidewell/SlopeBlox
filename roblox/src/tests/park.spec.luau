-- The park: what stands down the mountain to be ridden, where, and how high its
-- surfaces are. Worked out from how far down the hill a place is and nothing else.

local expect = require(script.Parent.expect)
local shared = script.Parent.Parent.SlopeBlox
local course = require(shared.mountain.course)
local park = require(shared.mountain.park)
local terrain3d = require(shared.mountain.terrain3d)

local SIZES = park.SIZES

-- Run with the park standing, and take it away again whatever happens.
local function standing(test: () -> ())
	return function()
		park.install()
		local passed, problem = xpcall(test, function(message)
			return tostring(message)
		end)
		park.remove()
		if not passed then
			error(problem, 0)
		end
	end
end

local function the(kind: string, block: number?, nth: number?)
	local wanted = nth or 1
	for _, feature in park.block(block or 0) do
		if feature.kind == kind then
			wanted -= 1
			if wanted == 0 then
				return feature
			end
		end
	end
	error(`block {block or 0} has no {kind} number {nth or 1}`)
end

local function bare(across: number, downhill: number): number
	return terrain3d.bareSnowHeight(across, downhill, park.SNOW)
end

-- The stretch of the run's edge a side hit takes up, on its own side.
local function sideHitsBeside(side: number, from: number, to: number): boolean
	for id = 0, 60 do
		local hit = terrain3d.sideHitFeatureAt(id)
		if hit.side == side and hit.landingEnd > from and hit.start < to then
			return true
		end
	end
	return false
end

return {
	["with no park standing the snow is the mountain's own, wherever a feature would be"] = function()
		expect.equal(park.installed(), false)
		for _, feature in park.block(0) do
			local across, downhill = feature.across, (feature.from + feature.to) / 2
			expect.equal(terrain3d.snowSurfaceHeight(across, downhill), bare(across, downhill), feature.id)
			expect.equal(terrain3d.snowSurfaceHeight(across, downhill, "ice"),
				terrain3d.bareSnowHeight(across, downhill, "ice"), feature.id .. " on ice")
		end
	end,

	["a park standing is the snow's height wherever the snow is read, and taken away it is gone"] = function()
		local box = the("box")
		local across, downhill = box.across, box.slide.from + 9
		local before = terrain3d.snowSurfaceHeight(across, downhill)
		local flat = terrain3d.snowSurfaceNormal(across + SIZES.box.half, downhill)
		park.install()
		local on = terrain3d.snowSurfaceHeight(across, downhill)
		local edge = terrain3d.snowSurfaceNormal(across + SIZES.box.half, downhill)
		local installed = park.installed()
		park.remove()
		expect.equal(installed, true)
		expect.truthy(on > before + 0.1, `the box's deck is over the snow: {on} for {before}`)
		expect.equal(on, park.height(across, downhill))
		-- The snow's lie is read from the same heights: at the box's side it is a wall.
		expect.truthy(math.abs(edge.x) > math.abs(flat.x) + 0.3, "the normal at the box's side leans out")
		expect.equal(terrain3d.snowSurfaceHeight(across, downhill), before, "taken away")
		expect.equal(park.installed(), false)
	end,

	["the park's snow is the hill's own whatever a rider is sliding on"] = standing(function()
		for _, feature in park.block(1) do
			local across, downhill = feature.across + 0.4, feature.from + 3
			local height = terrain3d.snowSurfaceHeight(across, downhill)
			expect.equal(terrain3d.snowSurfaceHeight(across, downhill, "rail"), height, feature.id .. " asked as a rail")
			expect.equal(terrain3d.snowSurfaceHeight(across, downhill, "ice"), height, feature.id .. " asked as ice")
		end
		-- And off every feature it is the powder everyone rides.
		expect.equal(terrain3d.snowSurfaceHeight(3, 20, "rail"), bare(3, 20))
	end),

	["it is the same park whoever works it out, and however often"] = function()
		local first = {}
		for _, feature in park.block(3) do
			table.insert(first, { feature.id, feature.kind, feature.across, feature.at, feature.from, feature.to,
				park.over(feature, feature.across, (feature.from + feature.to) / 2) })
		end
		-- Far down the hill and back, so that nothing is answered from memory.
		for block = 40, 60 do
			park.block(block)
		end
		for place, feature in park.block(3) do
			expect.deepNear({ feature.id, feature.kind, feature.across, feature.at, feature.from, feature.to,
				park.over(feature, feature.across, (feature.from + feature.to) / 2) }, first[place], 0, feature.id)
		end
	end,

	["it starts after a clean stretch at the top, and nothing stands above that"] = function()
		expect.equal(#park.block(-1), 0)
		local first = math.huge
		for _, feature in park.block(0) do
			first = math.min(first, feature.from)
		end
		expect.truthy(first >= 80, `the first feature starts {first} m down`)
		expect.equal(#park.between(0, 79), 0)
		expect.equal(park.height(0, 40), bare(0, 40))
	end,

	["every stretch of park has two boxes, two rails, a kicker, a hip, a ball and a wall"] = function()
		for block = 0, 23 do
			local count = {}
			for _, feature in park.block(block) do
				count[feature.kind] = (count[feature.kind] or 0) + 1
			end
			expect.deepNear(count, { box = 2, rail = 2, kicker = 1, hip = 1, ball = 1, wall = 1 }, 0, `block {block}`)
		end
	end,

	["room to ride: the kicker's lane is clear a long way up from its ride-up, and rows stand well apart"] = function()
		for block = 0, 11 do
			local kicker = the("kicker", block)
			local rideUp = kicker.lip.at - kicker.rampLength
			for _, feature in park.block(block) do
				if feature ~= kicker and feature.across == kicker.across then
					expect.truthy(feature.to < rideUp - 80, `{feature.id} stands {rideUp - feature.to} m before {kicker.id}'s ride-up`)
				end
			end
			-- Features in the lanes, by where they start: no two rows nearer than 30 m.
			local starts = {}
			for _, feature in park.block(block) do
				if feature.kind == "box" or feature.kind == "rail" or feature.kind == "ball" then
					table.insert(starts, if feature.slide then feature.slide.from else feature.at)
				end
			end
			table.sort(starts)
			for index = 2, #starts do
				local gap = starts[index] - starts[index - 1]
				expect.truthy(gap < 0.01 or gap >= 30, `block {block}: rows {gap} m apart`)
			end
		end
	end,

	["a stretch of park is as long as the hill's own long wave, and holds everything that stands in it"] = function()
		-- The hill is steepest every 2 pi / 0.024 metres: the park keeps step with it.
		expect.near(park.BLOCK, 2 * math.pi / 0.024, 1e-3)
		for block = 0, 11 do
			local start = park.FIRST + block * park.BLOCK
			for _, feature in park.block(block) do
				expect.truthy(feature.from >= start and feature.to < start + park.BLOCK, feature.id .. " within its block")
				expect.equal(feature.block, block)
			end
		end
	end,

	["features stand in three lanes, and every row leaves a lane open to ride round"] = function()
		expect.deepNear(park.LANES, { -10, 0, 10 }, 0)
		for block = 0, 5 do
			for _, feature in park.block(block) do
				-- (A wall and a hip stand at the edge of the run.)
				if feature.kind ~= "wall" and feature.kind ~= "hip" then
					expect.truthy(table.find(park.LANES, feature.across), `{feature.id} stands in a lane, not at {feature.across}`)
				end
			end
			local start = park.FIRST + block * park.BLOCK
			for downhill = start, start + park.BLOCK, 2 do
				local taken = 0
				for _, lane in park.LANES do
					for _, feature in park.block(block) do
						if feature.kind ~= "wall" and feature.across == lane and downhill >= feature.from
							and downhill <= feature.to then
							taken += 1
							break
						end
					end
				end
				expect.truthy(taken <= 2, `{downhill} m down every lane is taken`)
			end
		end
	end,

	["the lines swap lanes from one stretch of park to the next"] = function()
		local lanes = {}
		for block = 0, 2 do
			lanes[the("kicker", block).across] = true
		end
		expect.truthy(lanes[-10] and lanes[0] and lanes[10], "the kicker has stood in every lane after three")
		expect.equal(the("kicker", 3).across, the("kicker", 0).across)
	end,

	["two features in a lane never stand on one another, and nothing leaves the run"] = function()
		for block = 0, 11 do
			local features = park.block(block)
			for place, feature in features do
				expect.truthy(feature.left >= -course.COURSE_HALF_WIDTH and feature.right <= course.COURSE_HALF_WIDTH,
					feature.id .. " is on the run")
				for other = place + 1, #features do
					local next = features[other]
					if next.across == feature.across then
						expect.truthy(next.from >= feature.to or feature.from >= next.to,
							`{feature.id} and {next.id} share a lane and overlap`)
					end
				end
			end
		end
	end,

	["the lanes keep clear of the side hits, and a wall stands at the edge where no side hit is"] = function()
		for block = 0, 23 do
			for _, feature in park.block(block) do
				if feature.kind == "hip" then
					expect.equal(sideHitsBeside(feature.side, feature.from - 1, feature.to + 1), false, feature.id .. " beside a side hit")
				elseif feature.kind == "wall" then
					expect.truthy(math.abs(feature.across) > 20, feature.id .. " is at the edge")
					expect.equal(sideHitsBeside(feature.side, feature.from, feature.to), false, feature.id .. " beside a side hit")
				else
					-- A side hit's bank reaches 3.6 m in from 4 m inside the edge line.
					expect.truthy(math.max(math.abs(feature.left), math.abs(feature.right)) <= course.COURSE_HALF_WIDTH - 7.6,
						feature.id .. " keeps off the side hits")
				end
			end
		end
	end,

	["a box is a flat deck over the snow with a ride-on up to it, and slides like ice"] = standing(function()
		local box = the("box")
		local sizes = SIZES.box
		expect.near(box.slide.to - box.slide.from, sizes.length, 1e-9)
		local first = park.height(box.across, box.slide.from + 0.5)
		local last = park.height(box.across, box.slide.to - 0.5)
		for share = 0, 1, 0.125 do
			local downhill = box.slide.from + 0.5 + share * (sizes.length - 1)
			local height = park.height(box.across, downhill)
			expect.near(height, first + (last - first) * share, 1e-9, "a straight deck")
			expect.equal(park.height(box.across - sizes.half + 0.05, downhill), height, "level from side to side")
			expect.truthy(height > bare(box.across, downhill) + 0.05, `over the snow {downhill} m down`)
			expect.equal(park.surface(box.across, downhill), "ice")
		end
		-- Beside it and beyond it the snow, and no ice.
		expect.equal(park.height(box.across + sizes.half + 0.1, box.slide.from + 9), bare(box.across + sizes.half + 0.1, box.slide.from + 9))
		expect.equal(park.surface(box.across + sizes.half + 0.1, box.slide.from + 9), nil)
		expect.equal(park.surface(box.across, box.slide.to + 0.1), nil)
		expect.equal(park.height(box.across, box.slide.to + 0.2), bare(box.across, box.slide.to + 0.2), "its end is a drop to the snow")
		-- The ride-on climbs to the deck with no step at either end of it.
		local low = park.height(box.across, box.slide.from - sizes.ramp + 0.01)
		expect.near(low, bare(box.across, box.slide.from - sizes.ramp + 0.01), 1e-9, "it comes out of the snow")
		expect.near(park.height(box.across, box.slide.from - 0.001), park.height(box.across, box.slide.from + 0.001), 0.01,
			"it meets the deck")
		local before = -math.huge
		for back = sizes.ramp, 0, -1 do
			local height = park.over(box, box.across, box.slide.from - back)
			local fall = terrain3d.bareSnowHeight(box.across, box.slide.from - back, "rail")
			expect.truthy(height - fall > before, "it only climbs")
			before = height - fall
		end
		expect.equal(park.surface(box.across, box.slide.from - 1), nil, "the ride-on is snow")
	end),

	["a rail is the same, narrower, and slides like a rail"] = standing(function()
		local rail = the("rail")
		local sizes = SIZES.rail
		expect.truthy(sizes.half < SIZES.box.half / 2, "a rail is under half a box's width")
		expect.near(rail.slide.to - rail.slide.from, sizes.length, 1e-9)
		for share = 0.05, 0.95, 0.15 do
			local downhill = rail.slide.from + share * sizes.length
			expect.truthy(park.height(rail.across, downhill) > bare(rail.across, downhill) + 0.05, "over the snow")
			expect.equal(park.surface(rail.across, downhill), "rail")
			expect.equal(park.surface(rail.across + sizes.half - 0.02, downhill), "rail")
			expect.equal(park.surface(rail.across + sizes.half + 0.02, downhill), nil)
			expect.equal(park.height(rail.across + sizes.half + 0.02, downhill), bare(rail.across + sizes.half + 0.02, downhill))
		end
	end),

	["a kicker is a jump: a takeoff curving up to its lip, snow in the gap, and a landing of its own"] = standing(function()
		for block = 0, 5 do
			local kicker = the("kicker", block)
			local sizes = SIZES.kicker
			local lip = kicker.lip.at
			local label = kicker.id
			-- How far the kicker's own surface stands over the smooth hill under it.
			local function over(downhill: number): number
				return park.over(kicker, kicker.across, downhill) - terrain3d.bareSnowHeight(kicker.across, downhill, "rail")
			end
			local function world(downhill: number): number
				return park.height(kicker.across, downhill)
			end
			-- The takeoff: out of the snow, steeper and steeper, to the lip.
			local start = lip - kicker.rampLength
			expect.truthy(over(start + 0.5) < 0.1, `{label} comes out of the snow`)
			local grade = -math.huge
			for along = start + 1, lip - 1, 1 do
				local now = (over(along + 1) - over(along)) / 1
				expect.truthy(now > grade - 0.04, `{label} the takeoff never eases ({along})`)
				grade = now
			end
			expect.near(over(lip - 0.01), sizes.lip, 0.05, label .. " the lip's height")
			-- Leaving the lip, the snow points up, in the world, at what it is built for.
			local leaves = (world(lip - 0.05) - world(lip - 1.05)) / 1
			expect.truthy(leaves > sizes.up / kicker.speed - 0.1, `{label} leaves the snow at {leaves}`)
			-- Behind the lip it falls away to the snow, and there is snow before the landing.
			expect.truthy(over(lip + 1) < sizes.lip - 0.8, `{label} falls away behind its lip`)
			local gap = 0
			for along = lip + 0.5, kicker.knuckle, 0.5 do
				if over(along) <= 0.01 then
					gap += 0.5
				end
			end
			expect.truthy(gap >= sizes.gap - 0.5, `{label}: {gap} m of snow in its gap`)
			-- The landing's knuckle is a flat top, and the flight clears it.
			local high = over(kicker.knuckle)
			expect.truthy(high > 0.7, `{label} its knuckle stands {high} up`)
			expect.near(over(kicker.knuckle - sizes.top + 0.1), high, 0.15, label .. " a flat top")
			-- Shaped to a flight off its lip at the speed it is ridden at: under it all
			-- the way, and met at the sweet spot, a third of the lip's height up.
			local top = world(lip - 0.001)
			local function flight(x: number): number
				return top + leaves * x - 0.5 * 9.81 * x * x / (kicker.speed * kicker.speed)
			end
			for x = 1, kicker.sweet - lip - 0.5, 1 do
				expect.truthy(park.over(kicker, kicker.across, lip + x) <= flight(x) + 0.3, `{label} {x} m on the flight is over it`)
			end
			expect.truthy(over(kicker.sweet) > 0.3 * sizes.lip and over(kicker.sweet) < sizes.lip, `{label} met {over(kicker.sweet)} up, below its lip, above the snow`)
			-- And on past it, only falling, to under the snow.
			local before = park.over(kicker, kicker.across, kicker.sweet)
			for along = kicker.sweet + 2, kicker.to - 1, 2 do
				local height = park.over(kicker, kicker.across, along)
				expect.truthy(height < before, label .. " the landing only falls")
				before = height
			end
			expect.truthy(kicker.to - kicker.sweet >= 6, `{label} and goes on falling past it: {kicker.to - kicker.sweet} m`)
			expect.truthy(kicker.to - kicker.sweet < 40, `{label} but not for ever: {kicker.to - kicker.sweet} m`)
			expect.truthy(park.over(kicker, kicker.across, kicker.to - 0.1) < bare(kicker.across, kicker.to - 0.1), label .. " where it ends")
		end
		local kicker = the("kicker")
		local sizes = SIZES.kicker
		local lip = kicker.lip.at
		-- As wide as its lip all the way, with banks down to the snow either side.
		expect.near(park.height(kicker.across + sizes.half - 0.05, lip - 0.01), park.height(kicker.across, lip - 0.01), 0.1)
		expect.truthy(park.height(kicker.across + sizes.half + sizes.skirt / 2, lip - 0.01)
			< park.height(kicker.across, lip - 0.01) - 1, "its side is a bank")
		expect.equal(kicker.lip.half, sizes.half)
	end),

	["a hip stands at an edge of the run with no side hit beside it, ridden out toward the edge, its landing reaching nearly to it"] = standing(function()
		local sizes = SIZES.hip
		for block = 0, 5 do
			local hip = the("hip", block)
			local side = hip.side
			expect.near(hip.across, side * sizes.edge, 1e-9, hip.id .. " at an edge")
			expect.near(hip.lip.skew, side * math.tan(sizes.angle), 1e-9, "its lip square to the way out")
			expect.equal(sideHitsBeside(side, hip.from - 1, hip.to + 1), false, hip.id .. " beside a side hit")
			-- On the other edge from the kicker, beside the lane that is empty by then.
			for _, other in park.block(block) do
				if other ~= hip and other.right >= hip.left and other.left <= hip.right then
					expect.truthy(other.to < hip.from or other.from > hip.to, `{hip.id} stands on {other.id}`)
				end
			end
			-- Its landing reaches toward the edge, and stays on the run.
			expect.truthy(park.over(hip, side * 20, hip.sweet) > bare(side * 20, hip.sweet) + 0.3, hip.id .. ": landing at 20 m out")
			expect.truthy(math.max(math.abs(hip.left), math.abs(hip.right)) <= math.max(sizes.outer, sizes.edge + sizes.half + sizes.skirt) + 0.01
				and math.max(math.abs(hip.left), math.abs(hip.right)) < course.COURSE_HALF_WIDTH, hip.id .. " stays on the run")
			expect.near(park.height(hip.across, hip.lip.at - 0.05) - terrain3d.bareSnowHeight(hip.across, hip.lip.at - 0.05, "rail"),
				sizes.lip, 0.1, "the lip's height")
		end
		expect.truthy(the("hip", 0).side ~= the("hip", 1).side or the("hip", 1).side ~= the("hip", 2).side, "not always the same edge")
	end),

	["a ball is a ball: round over the top, standing out of the snow"] = standing(function()
		local ball = the("ball")
		local sizes = SIZES.ball
		local top = park.height(ball.across, ball.at)
		expect.near(top - terrain3d.bareSnowHeight(ball.across, ball.at, "rail"), sizes.radius - sizes.sunk, 1e-9)
		for _, out in { 0.3, 0.7, 1.1 } do
			local drop = sizes.radius - math.sqrt(sizes.radius ^ 2 - out ^ 2)
			expect.near(park.over(ball, ball.across + out, ball.at), top - drop, 1e-9, "round across")
			expect.near(park.over(ball, ball.across, ball.at - out), top - drop, 1e-9, "round along")
		end
		expect.equal(park.over(ball, ball.across + sizes.radius + 0.01, ball.at), -math.huge)
	end),

	["a wall's face stands far steeper than snow lies, from its foot to its crest, behind a long way up to it"] = standing(function()
		local wall = the("wall")
		local sizes = SIZES.wall
		local side = wall.side
		local middle = wall.to - sizes.length / 2
		local foot, crest = side * sizes.foot, side * sizes.crest
		local low = park.over(wall, foot + side * 0.05, middle)
		local high = park.over(wall, crest - side * 0.05, middle)
		local grade = (high - low) / (math.abs(crest - foot) - 0.1)
		expect.truthy(grade > 1.3, `the face climbs {grade} for one`)
		expect.near(high - terrain3d.bareSnowHeight(crest, middle, "rail"), sizes.rise, 0.6, "as high as it says at its crest")
		expect.truthy(sizes.rise >= 3, "taller than a rider")
		-- The same face all along it.
		expect.near(park.over(wall, wall.across, middle + 6) - park.over(wall, wall.across, middle - 6),
			park.over(wall, foot + side * 0.05, middle + 6) - park.over(wall, foot + side * 0.05, middle - 6), 1e-9)
		-- Its back and its far end are drops; its near end is a way up that only climbs.
		expect.equal(park.over(wall, crest + side * 0.05, middle), -math.huge)
		expect.equal(park.over(wall, wall.across, wall.to + 0.05), -math.huge)
		local before = -math.huge
		for along = 0, sizes.entry, 4 do
			local height = park.over(wall, wall.across, wall.from + along)
				- terrain3d.bareSnowHeight(wall.across, wall.from + along, "rail")
			expect.truthy(height > before + 0.05, "the way up only climbs")
			before = height
		end
		expect.near(before, (sizes.rise - park.BURIED) / 2 + park.BURIED, 0.05, "to the wall's own height")
		expect.near(park.over(wall, wall.across, wall.to - sizes.length - 0.001),
			park.over(wall, wall.across, wall.to - sizes.length + 0.001), 0.01, "and meets the wall")
	end),

	["the snow wins wherever it lies over a feature: every edge but a drop is buried, never a step"] = standing(function()
		for block = 0, 2 do
			for _, feature in park.block(block) do
				if feature.kind == "kicker" or feature.kind == "hip" then
					-- Round the outside of the whole mound.
					for share = 0, 1, 0.05 do
						local downhill = feature.from + share * (feature.to - feature.from)
						-- (Its own surface: a jump in the next lane may bank up against it.)
						for _, across in { feature.left + 0.01, feature.right - 0.01 } do
							expect.truthy(park.over(feature, across, downhill) < bare(across, downhill) - 0.2,
								`{feature.id} at its side, {downhill} m down`)
						end
					end
					expect.near(park.height(feature.across, feature.to - 0.3), bare(feature.across, feature.to - 0.3), 0.05,
						feature.id .. " where its landing runs out")
				end
				if feature.slide then
					local start = feature.slide.from - SIZES[feature.kind].ramp
					expect.equal(park.height(feature.across, start + 0.05), bare(feature.across, start + 0.05), feature.id .. " ride-on")
				end
			end
		end
	end),

	["a lip is told from 12 m out across the ramp's width, and not beside it or past it"] = standing(function()
		for _, kind in { "kicker", "hip" } do
			local jump = the(kind)
			local lip = jump.lip
			expect.near(park.lipDistance(jump.across, lip.at - 5), 5, 1e-9, kind)
			expect.near(park.lipDistance(jump.across, lip.at - 12), 12, 1e-9, kind)
			expect.equal(park.lipDistance(jump.across, lip.at - 12.5), math.huge, kind .. " further out")
			expect.equal(park.lipDistance(jump.across, lip.at + 0.5), math.huge, kind .. " past it")
			expect.equal(park.lipDistance(jump.across + lip.half + 0.2, lip.at - 5), math.huge, kind .. " beside it")
			-- Where the lip itself is, across a ramp whose lip is at an angle.
			local offset = lip.half - 0.2
			expect.near(park.lipDistance(jump.across + offset, lip.at - 5), 5 + lip.skew * offset, 1e-9, kind .. " off its middle")
		end
		expect.equal(park.lipDistance(the("box").across, the("box").slide.from - 3), math.huge, "a box has no lip")
	end),

	["what stands between two places down the hill is found, whichever stretch of park it is in"] = function()
		local found = {}
		for _, feature in park.between(park.FIRST + park.BLOCK - 50, park.FIRST + park.BLOCK + 40) do
			found[feature.id] = true
			expect.truthy(feature.to >= park.FIRST + park.BLOCK - 50 and feature.from <= park.FIRST + park.BLOCK + 40, feature.id)
		end
		expect.truthy(found[the("kicker", 0).id], "the end of one block")
		expect.truthy(found[the("rail", 1).id], "and the start of the next")
		expect.equal(found[the("ball", 0).id], nil)
	end,
}
