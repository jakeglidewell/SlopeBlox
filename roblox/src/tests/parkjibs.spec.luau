-- The park's jibs, each with a way off it that feels like one: a rail's or a box's
-- end is a lip to pop off (with the arrows, spun out), a ball's crest is a lip to
-- ollie off, and a wall's face is ridden and popped off, back toward the run. And
-- each scored.

local expect = require(script.Parent.expect)
local parkrides = require(script.Parent.parkrides)
local shared = script.Parent.Parent.SlopeBlox
local park = require(shared.mountain.park)
local parkscore = require(shared.game.parkscore)

local standing, the = parkrides.standing, parkrides.the

-- The awards of a ride, and the ride.
local function scored(feature, options)
	local tracker = parkscore.create()
	local got = {}
	local watch = options.watch
	options.watch = function(state, before)
		local step = parkscore.step(tracker, before, state, {})
		tracker = step.tracker
		if step.award then
			table.insert(got, step.award.label)
		end
		if watch then
			watch(state, before)
		end
	end
	local result = parkrides.over(feature, options.pace or "usual", options)
	return got, result
end

local function find(labels, word: string): string?
	for _, label in labels do
		if string.find(label, word, 1, true) then
			return label
		end
	end
	return nil
end

-- Crouched over the last few metres of a deck, jump held over the last one (and
-- `steer` with it).
local function popAtEnd(feature, steer: number?)
	return function(state)
		local onDeck = park.sliding(state) ~= nil and state.grounded
		local left = feature.slide.to - state.position.downhill
		-- (Wound up first, crouched, as every pop is: the rules spin a wound-up pop further.)
		return {
			crouch = if onDeck and left >= 1.2 then 1 else 0,
			jump = if onDeck and left < 1.2 then 1 else 0,
			steer = if onDeck and left < 1.2 then steer or 0 else 0,
		}
	end
end

return {
	["on a rail or a box, its end is a lip told to the rules; nowhere else on it"] = standing(function()
		for _, kind in { "rail", "box" } do
			local deck = the(kind).slide
			local across = the(kind).across
			expect.near(park.lipDistance(across, deck.to - 5), 5, 1e-9, kind .. " 5 m from its end")
			expect.equal(park.lipDistance(across, deck.to - 14), math.huge, kind .. " further back than 12 m")
			expect.equal(park.lipDistance(across, deck.from - 3), math.huge, kind .. " before it")
		end
	end),

	["a ball's crest is a lip told to the rules, ridden over its middle"] = standing(function()
		local ball = the("ball")
		expect.near(park.lipDistance(ball.across, ball.at - 3), 3, 1e-9)
		expect.equal(park.lipDistance(ball.across + 1.4, ball.at - 3), math.huge, "not off its side")
		expect.equal(park.lipDistance(ball.across, ball.at + 0.5), math.huge, "not past it")
	end),

	["a pop at the end of a rail flies further than dropping off it, rides away, and is scored as a pop out"] = standing(function()
		for _, kind in { "rail", "box" } do
			local feature = the(kind, 1)
			local _, plain = scored(feature, {})
			local labels, popped = scored(feature, { input = popAtEnd(feature) })
			expect.equal(popped.crash, nil, kind .. ": " .. parkrides.told(popped))
			local off = parkrides.flightFrom(popped, 100)
			local dropped = parkrides.flightFrom(plain, 100)
			expect.truthy(off and off.seconds > (dropped and dropped.seconds or 0) + 0.25,
				`{kind}: {off and off.seconds} s popped against {dropped and dropped.seconds} s dropped`)
			expect.truthy(find(labels, "POP OUT"), `{kind}: {table.concat(labels, " / ")}`)
		end
	end),

	["an arrow held into the pop at a deck's end spins them out"] = standing(function()
		local rail = the("rail", 1)
		local takeoff, most, spin, steered = nil, 0, 0, 0
		local keys = popAtEnd(rail, 1)
		local labels, result = scored(rail, {
			input = function(state)
				local held = keys(state)
				steered = math.max(steered, held.steer)
				return held
			end,
			watch = function(state, before)
				if before.grounded and not state.grounded and not takeoff then
					takeoff = state.boardRotation
					spin = state.angularMomentum or 0
				end
				if takeoff and not state.grounded then
					most = math.max(most, math.abs(state.boardRotation - takeoff))
				end
			end,
		})
		local out = find(labels, "POP OUT")
		expect.truthy(out and (string.find(out, "180", 1, true) or string.find(out, "360", 1, true)),
			`{table.concat(labels, " / ")}; turned {most}, spin {spin}, steered {steered}; {parkrides.told(result)}`)
	end),

	["a pop over a ball's crest is an ollie off it, scored"] = standing(function()
		local ball = the("ball", 1)
		local labels, result = scored(ball, { from = ball.at - 15, input = parkrides.pop })
		expect.equal(result.crash, nil, parkrides.told(result))
		local off = parkrides.flightFrom(result, 2)
		expect.truthy(off and off.seconds > 0.5, parkrides.told(result))
		expect.truthy(find(labels, "BALL"), table.concat(labels, " / "))
	end),

	["a wall's face is ridden along, and a pop off it kicks them back toward the run; both scored"] = standing(function()
		local wall = the("wall")
		local side = wall.side
		local sizes = park.SIZES.wall
		local face = side * (sizes.foot + sizes.crest) / 2
		local start = wall.at + sizes.entry + 2
		local kicked = nil
		local labels, result = scored(wall, {
			from = start, across = face, pace = 20,
			input = function(state)
				return { jump = if state.grounded and state.position.downhill > start + 8 and not kicked then 1 else 0 }
			end,
			watch = function(state, before)
				if before.grounded and not state.grounded and not kicked and state.position.downhill > start + 6 then
					kicked = state.velocity.across * side
				end
			end,
		})
		expect.equal(result.crash, nil, parkrides.told(result))
		expect.truthy(kicked and kicked < -2, `off the wall toward the run: {kicked}`)
		expect.truthy(find(labels, "WALLRIDE"), table.concat(labels, " / "))
	end),
}
