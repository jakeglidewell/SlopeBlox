-- A little help onto the park (park.ASSIST): heading for a rail, a box or a jump,
-- a rider a few metres off its line is drawn onto it; holding a carve away still
-- takes them past it, and a rider aimed nowhere near it is left alone.

local expect = require(script.Parent.expect)
local parkrides = require(script.Parent.parkrides)
local shared = script.Parent.Parent.SlopeBlox
local park = require(shared.mountain.park)
local physics = require(shared.rider.physics)

local standing, the = parkrides.standing, parkrides.the

-- Where a feature is aimed at: the start of a deck, or a jump's lip.
local function entry(feature): number
	return if feature.slide then feature.slide.from else feature.lip.at
end

-- A ride at `feature` from 25 m before it begins (its ride-on, its ramp), `off`
-- metres to one side of its line, holding `carve` the whole way.
local function from(feature, off: number, carve: number?)
	local start = feature.from - 25
	return parkrides.over(feature, "usual", {
		from = start, across = feature.across + off,
		input = function()
			return { carve = carve or 0 }
		end,
	})
end

local function slid(result, kind: string): number
	return result.surfaces[if kind == "rail" then "rail" else "ice"] or 0
end

return {
	["a rider riding a little off a rail's or a box's line is drawn onto it, and slides it"] = standing(function()
		for _, kind in { "rail", "box" } do
			for _, block in { 0, 1 } do
				local feature = the(kind, block)
				for _, off in { -2.5, 2.5 } do
					local result = from(feature, off)
					expect.equal(result.crash, nil, `{feature.id} from {off} m: {parkrides.told(result)}`)
					expect.truthy(slid(result, kind) > 0.5 * park.SIZES[kind].length,
						`{feature.id} from {off} m off its line slid {slid(result, kind)} m`)
				end
			end
		end
	end),

	["and a rider a little off a jump's line is drawn onto it, and flies from its lip"] = standing(function()
		for _, kind in { "kicker", "hip" } do
			for _, block in { 0, 1 } do
				local feature = the(kind, block)
				for _, off in { -2.5, 2.5 } do
					local result = from(feature, (if off > 0 then 1 else -1) * (feature.lip.half + 1))
					expect.equal(result.crash, nil, `{feature.id}: {parkrides.told(result)}`)
					local flight = parkrides.flightFrom(result, math.max(2, result.speed * 0.1))
					expect.truthy(flight and flight.seconds > 0.4, `{feature.id} from beside its lip: {parkrides.told(result)}`)
				end
			end
		end
	end),

	["holding a carve away, a rider goes past it"] = standing(function()
		for _, kind in { "rail", "box", "kicker" } do
			local feature = the(kind, 0)
			for _, off in { -2.5, 2.5 } do
				local away = if off > 0 then 1 else -1
				local result = from(feature, off, away)
				if feature.slide then
					expect.equal(slid(result, kind), 0, `{feature.id}: carving away from {off} m, it was slid`)
				end
				local at = entry(feature)
				local beside = math.huge
				parkrides.over(feature, "usual", {
					from = feature.from - 25, across = feature.across + off,
					input = function()
						return { carve = away }
					end,
					watch = function(state)
						if math.abs(state.position.downhill - at) < 0.5 then
							beside = math.abs(state.position.across - feature.across)
						end
					end,
				})
				local half = if feature.slide then feature.slide.right - feature.across else feature.lip.half
				expect.truthy(beside > half, `{feature.id}: carving away from {off} m they passed {beside} m from its line`)
			end
		end
	end),

	["a little carve either way is still felt: the line it ends on moves with it"] = standing(function()
		local box = the("box", 0)
		local function acrossAt(carve: number): number
			local at, seen = box.slide.from + 4, nil
			parkrides.over(box, "usual", {
				from = box.from - 25, across = box.across,
				input = function()
					return { carve = carve }
				end,
				watch = function(state)
					if not seen and state.position.downhill >= at then
						seen = state.position.across
					end
				end,
			})
			return seen
		end
		local left, middle, right = acrossAt(-0.35), acrossAt(0), acrossAt(0.35)
		expect.truthy(left < middle - 0.15 and right > middle + 0.15, `on the box at {left}, {middle}, {right}`)
	end),

	["nobody is drawn far across, from behind, in the air, or faster than they were going"] = standing(function()
		local rail = the("rail", 0)
		local function assisted(state)
			return park.assist(state, {}, parkrides.STEP)
		end
		-- Aimed well wide of it.
		local wide = physics.createRiderState({ speed = 20, grounded = true, position = { across = rail.across + 7, downhill = rail.slide.from - 15 } })
		expect.equal(assisted(wide), wide, "aimed wide")
		-- Past where it starts.
		local past = physics.createRiderState({ speed = 20, grounded = true, position = { across = rail.across + 2, downhill = rail.slide.from + 1 } })
		expect.equal(assisted(past), past, "past it")
		-- In the air.
		local flying = physics.createRiderState({ speed = 20, grounded = false, air = 1, position = { across = rail.across + 2, downhill = rail.slide.from - 15 } })
		expect.equal(assisted(flying), flying, "in the air")
		-- Drawn on, but no faster.
		local near = physics.createRiderState({ speed = 20, grounded = true, position = { across = rail.across + 2, downhill = rail.slide.from - 15 } })
		local drawn = assisted(near)
		expect.truthy(drawn.velocity.across < near.velocity.across, "drawn toward it")
		expect.near(math.sqrt(drawn.velocity.across ^ 2 + drawn.velocity.downhill ^ 2), 20, 1e-6, "as fast as before")
	end),
}
