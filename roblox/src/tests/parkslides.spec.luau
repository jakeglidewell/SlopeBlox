-- The park's boxes and rails, ridden by the rules: a rider who rides straight at one
-- at the hill's slowest, usual and fastest pace goes up its ride-on, slides its
-- deck and drops off the end still riding. And what holds them there.

local expect = require(script.Parent.expect)
local parkrides = require(script.Parent.parkrides)
local shared = script.Parent.Parent.SlopeBlox
local park = require(shared.mountain.park)
local physics = require(shared.rider.physics)
local terrain3d = require(shared.mountain.terrain3d)

local standing, the = parkrides.standing, parkrides.the
local SIZES = park.SIZES

local BLOCKS = { 0, 1, 2, 3, 4, 5 }

-- The least of a deck that is slid, as a share of its length, riding straight at it.
local LEAST = { box = 0.8, rail = 0.7 }
local SURFACE = { box = "ice", rail = "rail" }

local function straightAt(kind: string)
	return standing(function()
		for _, block in BLOCKS do
			for nth = 1, 2 do
				local feature = the(kind, block, nth)
				for _, pace in parkrides.PACES do
					local label = `{feature.id} at the {pace} pace`
					local result = parkrides.over(feature, pace)
					expect.equal(result.crash, nil, label .. ": " .. parkrides.told(result))
					local slid = result.surfaces[SURFACE[kind]] or 0
					expect.truthy(slid >= LEAST[kind] * SIZES[kind].length, `{label} slid {slid} m of {SIZES[kind].length}`)
					expect.equal(result.slid, slid, label .. " slid nothing else")
					expect.truthy(result.aside < 0.2, `{label} kept its line: {result.aside} m aside`)
					expect.truthy(result.longest < 0.6, `{label}: a drop off the end, not a flight: {result.longest} s`)
					expect.truthy(result.last.grounded and not result.last.crashed, label .. " rode away")
					expect.equal(result.last.surface, park.SNOW, label .. " back on the snow")
				end
			end
		end
	end)
end

-- A rider on the snow at a place, going straight down at a pace.
local function riderAt(across: number, downhill: number, speed: number, changes: { [string]: any }?)
	local given = { speed = speed, surface = park.SNOW, position = { across = across, downhill = downhill } }
	for key, value in changes or {} do
		given[key] = value
	end
	return physics.createRiderState(given)
end

return {
	["drawn on a rail or a box, the board stands on its deck: along it, across it, and near its ends"] = standing(function()
		local skeleton = require(shared.rider.skeleton)
		for _, kind in { "rail", "box" } do
			local feature = the(kind, 1)
			local deck = feature.slide
			for _, along in { 0.5, deck.to - deck.from - 0.5, (deck.to - deck.from) / 2 } do
				local downhill = deck.from + along
				local top = deck.near + (deck.far - deck.near) * along / (deck.to - deck.from)
				for _, turn in { 0, math.pi / 2 } do
					local state = riderAt(feature.across, downhill, 20, { surface = SURFACE[kind] })
					local _, _, planed = skeleton.footing(state, { boardYaw = state.boardYaw + turn })
					-- (Measured in metres: expect.near's tolerance grows with the size of the numbers.)
					expect.truthy(math.abs(planed.height - top) < 0.06,
						`{kind} {along} m on, turned {turn}: the board {planed.height - top} m off the deck`)
				end
			end
		end
	end),

	["a rider who rides straight at a box slides it end to end and rides away, at the slowest, the usual and the fastest pace"] = straightAt("box"),

	["and a rail the same"] = straightAt("rail"),

	["with no park standing, a step through the park is the rules' own step, to the last number"] = function()
		expect.equal(park.installed(), false)
		local rail = the("rail")
		local plain = riderAt(rail.across, rail.slide.from - 12, 24)
		local through = plain
		for step = 1, 240 do
			local input = { carve = if step % 90 < 30 then 0.6 else 0, crouch = if step > 100 and step < 140 then 1 else 0 }
			local environment = {
				surface = park.SNOW, surfaceHeight = terrain3d.snowSurfaceHeight,
				lipDistance = terrain3d.sideHitLipDistance(plain.position.across, plain.position.downhill),
			}
			plain = physics.stepRider(plain, input, parkrides.STEP, environment)
			through = park.step(through, input, parkrides.STEP, environment)
		end
		expect.deepNear(through, plain, 0)
		expect.equal(through.surface, park.SNOW, "no rail was there")
	end,

	["with a park standing, a step away from every feature is the rules' own step too"] = standing(function()
		-- Down the open snow above the park, carving.
		local plain = riderAt(3, 5, 20)
		local through = plain
		for step = 1, 240 do
			local input = { carve = if step % 90 < 30 then 0.6 else 0, crouch = if step > 100 and step < 140 then 1 else 0 }
			local environment = {
				surface = park.SNOW, surfaceHeight = terrain3d.snowSurfaceHeight,
				lipDistance = terrain3d.sideHitLipDistance(plain.position.across, plain.position.downhill),
			}
			plain = physics.stepRider(plain, input, parkrides.STEP, environment)
			through = park.step(through, input, parkrides.STEP, environment)
		end
		expect.truthy(plain.position.downhill < park.FIRST + 20, "still above the park")
		-- (Beside the rules' own, the tricks it keeps, every one at rest.)
		local tricks = require(shared.rider.tricks)
		local own = table.clone(through)
		for name, rest in tricks.FIELDS do
			expect.equal(own[name], rest, name)
			own[name] = nil
		end
		expect.deepNear(own, plain, 0)
	end),

	["a rider on a deck is on the surface it rides as, and off it on the snow"] = standing(function()
		for _, kind in { "box", "rail" } do
			local feature = the(kind)
			local seen = {}
			parkrides.over(feature, "usual", { watch = function(state)
				if state.grounded then
					local over = park.deck(state.position.across, state.position.downhill) ~= nil
					seen[if over then "deck" else "snow"] = state.surface
					-- (The step that carries a rider onto a deck or off it is ridden as where it started.)
				end
			end })
			expect.equal(seen.deck, SURFACE[kind], kind)
			expect.equal(seen.snow, park.SNOW, kind)
		end
	end),

	["a rail draws a rider who comes at it a little off its line onto it, and holds them there"] = standing(function()
		for _, block in { 0, 1, 2 } do
			local rail = the("rail", block)
			for _, pace in parkrides.PACES do
				for _, off in { -0.6, 0.5 } do
					local label = `{rail.id}, {off} m off its line at the {pace} pace`
					local farthest = 0
					local result = parkrides.over(rail, pace, { across = rail.across + off, watch = function(state)
						if state.grounded and park.deck(state.position.across, state.position.downhill) then
							farthest = math.max(farthest, math.abs(state.position.across - rail.across))
						end
					end })
					expect.equal(result.crash, nil, label .. ": " .. parkrides.told(result))
					expect.truthy((result.surfaces.rail or 0) >= 0.6 * SIZES.rail.length,
						`{label} slid {result.surfaces.rail or 0} m`)
					expect.truthy(farthest < SIZES.rail.half, `{label} was {farthest} m off the rail's middle on it`)
					expect.near(result.last.position.across, rail.across, 0.25, label .. " left along the rail's line")
				end
			end
		end
	end),

	["a box straightens a rider who comes onto it drifting, so they slide its length"] = standing(function()
		for _, block in { 0, 1, 2 } do
			local box = the("box", block)
			for _, pace in parkrides.PACES do
				-- Onto the middle of the deck's start, drifting across it.
				local speed = parkrides.pace(pace, box.from)
				local drift = 0.05
				local result = parkrides.over(box, pace, {
					across = box.across - drift * SIZES.box.ramp, heading = drift, from = box.slide.from - SIZES.box.ramp,
				})
				local label = `{box.id} at {speed} m/s, drifting`
				expect.equal(result.crash, nil, label .. ": " .. parkrides.told(result))
				expect.truthy((result.surfaces.ice or 0) >= 0.6 * SIZES.box.length, `{label} slid {result.surfaces.ice or 0} m`)
			end
		end
	end),

	["a rider who sets an edge on a rail is not thrown down: they are let off it, and slip off its side"] = standing(function()
		for _, block in { 0, 1, 2 } do
			local rail = the("rail", block)
			for _, pace in parkrides.PACES do
				for _, way in { -1, 1 } do
					local label = `{rail.id} at the {pace} pace, carving {way}`
					local reasons = {}
					local result = parkrides.over(rail, pace, {
						-- Straight on, then a hard carve a third of the way along the rail.
						input = function(state)
							return { carve = if state.position.downhill > rail.slide.from + SIZES.rail.length / 3 then way else 0 }
						end,
						watch = function(state)
							-- The rules throw down a rider with an edge set on a rail: they are never asked to.
							if state.grounded and state.surface == "rail" then
								expect.truthy(math.abs(state.edge) < 0.22, `{label}: an edge of {state.edge} on the rail`)
							end
							if state.crashed then
								reasons[state.crashReason or "?"] = true
							end
						end,
					})
					expect.equal(next(reasons), nil, label .. " fell")
					expect.equal(result.crash, nil, label .. ": " .. parkrides.told(result))
					local slid = result.surfaces.rail or 0
					expect.truthy(slid > 2 and slid < SIZES.rail.length - 2, `{label} slid {slid} m and came off`)
					expect.truthy(math.abs(result.last.position.across - rail.across) > SIZES.rail.half,
						label .. " ended off the rail's line")
				end
			end
		end
	end),

	["a rider who carves across a rail or a box, not along it, bumps over it and rides on"] = standing(function()
		for _, block in { 0, 1 } do
			for _, kind in { "rail", "box" } do
				local feature = the(kind, block)
				local middle = (feature.slide.from + feature.slide.to) / 2
				for _, pace in parkrides.PACES do
					for _, way in { -1, 1 } do
						local label = `{feature.id} crossed at the {pace} pace, going {way}`
						local angle = 0.3
						local back = 12
						local result = parkrides.over(feature, pace, {
							across = feature.across - way * back * math.tan(angle), heading = way * angle, from = middle - back,
							-- Holding the carve that keeps them going that way.
							input = function()
								return { carve = way * 0.5 }
							end,
						})
						expect.equal(result.crash, nil, label .. ": " .. parkrides.told(result))
						expect.truthy(result.last.position.downhill > feature.to, label .. " got past it")
					end
				end
			end
		end
	end),

	["meeting the side of a deck on the snow, a rider goes up onto it no faster than climbing it takes: steel is not a ramp"] = standing(function()
		for _, kind in { "box", "rail" } do
			local feature = the(kind, 0)
			local middle = (feature.slide.from + feature.slide.to) / 2
			-- (From the snow just outside its bank.)
			local out = SIZES[kind].rampHalf + SIZES[kind].skirt + 0.3
			local rise = park.height(feature.across, middle) - park.height(feature.across - out, middle)
			for _, lateral in { 4, 9 } do
				local way = 1
				local state = riderAt(feature.across - way * out, middle, 20, {
					grounded = true, heading = math.atan2(way * lateral, 20),
					velocity = { across = way * lateral, downhill = 20 },
				})
				local quickest = 0
				for _ = 1, 120 do
					local before = state
					state = parkrides.step(state, {})
					quickest = math.max(quickest, state.worldVerticalVelocity - before.worldVerticalVelocity)
				end
				-- (Up its side as a hop onto it: what lifts them `rise` metres, and a little.)
				local climb = math.sqrt(2 * 9.81 * (rise + 0.2))
				expect.truthy(quickest < climb, `{feature.id} met at {lateral} m/s across: thrown up {quickest} m/s more in a step ({climb} climbs it)`)
				expect.equal(state.crashed, false, feature.id)
			end
		end
	end),

	["a rider just up from a fall, going slower than the hill's slowest pace, still slides a box and a rail"] = standing(function()
		for _, kind in { "box", "rail" } do
			local feature = the(kind, 1)
			local result = parkrides.over(feature, 5, { slowest = 0 })
			expect.equal(result.crash, nil, feature.id .. ": " .. parkrides.told(result))
			expect.truthy((result.surfaces[SURFACE[kind]] or 0) >= 0.7 * SIZES[kind].length,
				`{feature.id} slid {result.surfaces[SURFACE[kind]] or 0} m`)
		end
	end),

	["a rider who hops onto a deck from beside it, board flat, slides it"] = standing(function()
		for _, kind in { "box", "rail" } do
			local feature = the(kind, 2)
			local start = feature.slide.from + 2
			-- In the air over the start of the deck, coming down onto it.
			local top = park.height(feature.across, start)
			-- (Falling a little faster than the deck does: it follows the hill, and the
			-- hill there can fall away at more than half a metre to the metre.)
			local falls = (park.height(feature.across, start + 1) - top) * 20
			local state = riderAt(feature.across, start, 20, {
				grounded = false, air = 0.5, worldHeight = top + 0.5, worldVerticalVelocity = falls - 1, verticalVelocity = -1,
			})
			local slid = 0
			for _ = 1, 360 do
				local before = state
				state = parkrides.step(state, {})
				if state.grounded and before.grounded and state.surface == SURFACE[kind] then
					slid += state.position.downhill - before.position.downhill
				end
				expect.equal(state.crashed, false, feature.id)
			end
			expect.truthy(slid > 0.6 * SIZES[kind].length, `{feature.id} slid {slid} m from where it came down`)
		end
	end),
}
