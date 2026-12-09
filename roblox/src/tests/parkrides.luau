-- Rides at a park feature by the rules alone, at one of the hill's paces, and says
-- what happened: every flight, how far a deck was slid, and whether it ended in a fall.

local shared = script.Parent.Parent.SlopeBlox
local park = require(shared.mountain.park)
local physics = require(shared.rider.physics)
local terrain3d = require(shared.mountain.terrain3d)

local parkrides = {}

parkrides.STEP = 1 / 120
-- What a rider who points it down the hill and leaves it there settles at, in metres a second.
parkrides.USUAL = 28
parkrides.PACES = table.freeze({ "slowest", "usual", "fastest" })
-- Metres before a feature the ride starts, and past it that it is followed.
local RUN_IN = 3
local RUN_OUT = 12
-- The longest a ride is followed, in seconds.
local LONGEST = 16

-- Run a test with the park standing, and take it away again whatever happens.
function parkrides.standing(test: () -> ())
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

-- The first feature of a kind in a stretch of the park (or the `nth`).
function parkrides.the(kind: string, block: number?, nth: number?)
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

function parkrides.pace(name: string, downhill: number): number
	local range = physics.riderSpeedRangeAt(downhill)
	return if name == "slowest" then range.min elseif name == "fastest" then range.max else parkrides.USUAL
end

-- One step as the game takes it (client/ride): the hill's snow, the mountain's
-- heights, the side hits' lips, through the park. `slowest` is how slow the rider
-- is let go (a rider just up from a fall is let go slower than the hill's pace).
function parkrides.step(state, input, slowest: number?)
	return park.step(state, input, parkrides.STEP, {
		surface = park.SNOW,
		surfaceHeight = terrain3d.snowSurfaceHeight,
		lipDistance = terrain3d.sideHitLipDistance(state.position.across, state.position.downhill),
		slowest = slowest,
	})
end

-- Ride at `feature` at a pace ("slowest", "usual", "fastest", or metres a second).
-- `options.across` is the line taken (the feature's own otherwise), `options.heading`
-- the way the rider points, `options.input(state)` what is held each step,
-- `options.from` where the ride starts (just before the feature otherwise),
-- `options.slowest` how slow they are let go, `options.watch(state, before)` is
-- called after every step.
-- Answers the pace, the `flights` (each `from` and `to` in metres from the feature's
-- `at`, its `seconds`, its `peak` over the snow, the landing's `impact` and the
-- `meter` after it), the `longest` of them in seconds, how far was `slid` on a
-- deck and on what (`surfaces`), the `crash` if there was one, how far `aside` the
-- rider got from their line, and the `last` state.
function parkrides.over(feature, pace: string | number, options: { [string]: any }?)
	local given = options or {}
	local across = given.across or feature.across
	local from = given.from or feature.from - RUN_IN
	local speed = if type(pace) == "number" then pace else parkrides.pace(pace, feature.from)
	local state = physics.createRiderState({
		speed = speed, surface = park.SNOW, heading = given.heading or 0,
		position = { across = across, downhill = from },
	})
	local result = { speed = speed, flights = {}, slid = 0, surfaces = {}, crash = nil, aside = 0, last = state, longest = 0 }
	local flight = nil
	local hold = given.input
	for _ = 1, LONGEST / parkrides.STEP do
		local before = state
		state = parkrides.step(state, if hold then hold(state) else {}, given.slowest)
		if state.grounded and before.grounded and state.surface ~= park.SNOW then
			local moved = state.position.downhill - before.position.downhill
			result.slid += moved
			result.surfaces[state.surface] = (result.surfaces[state.surface] or 0) + moved
		end
		if before.grounded and not state.grounded then
			flight = { from = before.position.downhill - feature.at, seconds = 0, peak = 0 }
		end
		if flight and not state.grounded then
			flight.seconds += parkrides.STEP
			flight.peak = math.max(flight.peak, state.air)
		elseif flight then
			flight.to = state.position.downhill - feature.at
			flight.impact = state.landingImpact
			flight.meter = state.impactMeter
			table.insert(result.flights, flight)
			result.longest = math.max(result.longest, flight.seconds)
			flight = nil
		end
		result.last = state
		result.aside = math.max(result.aside, math.abs(state.position.across - across))
		if given.watch then
			given.watch(state, before)
		end
		if state.crashed then
			result.crash = state.crashReason or "crashed"
			break
		end
		if not flight and state.position.downhill > feature.to + RUN_OUT then
			break
		end
	end
	if flight then
		-- Still in the air when the ride was let go.
		flight.unfinished = true
		table.insert(result.flights, flight)
		result.longest = math.max(result.longest, flight.seconds)
	end
	return result
end

-- The longest flight of a ride that left the snow within `reach` metres of the
-- feature's `at` (its lip, for a jump), or nil.
function parkrides.flightFrom(result, reach: number)
	local found = nil
	for _, flight in result.flights do
		if math.abs(flight.from) <= reach and (not found or flight.seconds > found.seconds) then
			found = flight
		end
	end
	return found
end

-- What to hold for the biggest air a jump gives: down on the way up its ramp, and
-- up at the lip. (Give it as `options.input`.)
function parkrides.pop(state)
	local ahead = park.lipDistance(state.position.across, state.position.downhill)
	return {
		crouch = if ahead < math.huge and ahead > 1.5 then 1 else 0,
		jump = if state.grounded and ahead < 0.6 then 1 else 0,
	}
end

-- A ride in a line of a report.
function parkrides.told(result): string
	local parts = { string.format("%.0f m/s", result.speed) }
	if result.crash then
		table.insert(parts, "FELL (" .. result.crash .. ")")
	end
	if result.slid > 0.5 then
		table.insert(parts, string.format("slid %.1f m", result.slid))
	end
	for _, flight in result.flights do
		if flight.seconds > 0.15 then
			table.insert(parts, string.format("air %.2f s, %.0f m, %.1f m up, landing %.0f%s", flight.seconds,
				(flight.to or 0 / 0) - flight.from, flight.peak, flight.impact or 0 / 0,
				if flight.unfinished then " (still up)" else ""))
		end
	end
	return table.concat(parts, "; ")
end

return parkrides
