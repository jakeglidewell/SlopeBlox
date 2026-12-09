-- The park's jumps, ridden by the rules: a rider who rides straight at a kicker or
-- a hip at the hill's slowest, usual and fastest pace flies from its lip through
-- the rules' own air and rides away, and so does one who pops at the lip.

local expect = require(script.Parent.expect)
local parkrides = require(script.Parent.parkrides)
local shared = script.Parent.Parent.SlopeBlox
local park = require(shared.mountain.park)

local standing, the = parkrides.standing, parkrides.the

-- The stretches of park ridden: every lane a line takes, twice over.
local BLOCKS = { 0, 1, 2, 3, 4, 5 }
-- No honest flight is this long, in seconds: the server keeps none longer than 8.
local TOO_LONG = 6
-- The least air off each lip, in seconds.
local LEAST = { kicker = 1.2, hip = 0.8 }
-- A soft landing, as the rules count a landing's impact (2.5 for each m/s it is
-- met at): the legs take 4.5 m/s (11.25) for free, and a metre a second past it
-- costs a few hundredths of a metre a second of speed and wears next to nothing.
local SOFT = 14

-- A ride that left from the lip, flew, came down on its board and rode on.
local function flown(result, feature, label: string)
	expect.equal(result.crash, nil, label .. ": " .. parkrides.told(result))
	-- (From its lip: the faster in, the sooner a rider leaves the line the rules
	-- smooth the snow to, which rounds a lip off over a metre or so.)
	local flight = parkrides.flightFrom(result, math.max(2, result.speed * 0.1))
	expect.truthy(flight, label .. " left the lip: " .. parkrides.told(result))
	expect.equal(flight.unfinished, nil, label .. " came down")
	expect.truthy(flight.meter < 100, `{label} landed within what legs take: {flight.meter}`)
	expect.truthy(result.longest < TOO_LONG, `{label}: {result.longest} s in the air`)
	expect.truthy(result.last.grounded and not result.last.crashed, label .. " rode away")
	-- (Checking their speed on the way in, a rider's skids carry them a little aside.)
	expect.truthy(feature.kind == "hip" or result.aside < 1, `{label} kept its line: {result.aside} m aside`)
	expect.truthy(result.last.speed > 8, `{label} still moving: {result.last.speed}`)
	return flight
end

-- Ridden from where its ride-up starts: down its line (a hip's, at its angle).
local function onLine(feature, pace, options)
	local given = options or {}
	local from = feature.from - 6
	given.from = given.from or from
	-- (A hip's line runs at its angle along its ramp, straight down the hill above it.)
	given.across = given.across
		or (feature.across - (feature.approach or 0) * math.clamp(feature.lip.at - given.from, 0, feature.rampLength))
	given.heading = given.heading or math.atan(feature.approach or 0)
	return parkrides.over(feature, pace, given)
end

-- Whatever the pace they ride in at, the ride-up brings them to the speed its
-- landing is shaped for: they come down near its sweet spot, softly.
local function straightAt(kind: string)
	return standing(function()
		for _, block in BLOCKS do
			local feature = the(kind, block)
			for _, pace in parkrides.PACES do
				local label = `{feature.id} at the {pace} pace`
				local flight = flown(onLine(feature, pace), feature, label)
				expect.truthy(flight.seconds >= LEAST[kind], `{label}: {flight.seconds} s of air`)
				local sweet = feature.sweet - feature.at
				expect.truthy(math.abs(flight.to - sweet) < 9, `{label} came down {flight.to} m on, its sweet spot {sweet}`)
				expect.truthy(flight.impact < SOFT, `{label}: landed at {flight.impact}`)
			end
		end
	end)
end

return {
	["a rider who rides straight at a kicker flies from its lip and rides away, at the slowest, the usual and the fastest pace"] = straightAt("kicker"),

	["and at a hip the same"] = straightAt("hip"),

	["on a jump's ride-up a rider is brought to the speed it is built for, slowed or sped up"] = standing(function()
		for _, kind in { "kicker", "hip" } do
			local feature = the(kind, 0)
			for _, pace in { 12, 28, 40 } do
				local at = nil
				onLine(feature, pace, {
					watch = function(state, before)
						if before.grounded and not state.grounded and not at then
							at = state.speed
						end
					end,
				})
				expect.truthy(at and math.abs(at - feature.speed) < 1.5, `{feature.id} ridden in at {pace} m/s: off its lip at {at}`)
			end
		end
	end),

	["too fast at a jump, a rider checks their speed in skids to both sides, never braking harder than a skid, and is straight again by its lip"] = standing(function()
		local kicker = the("kicker", 0)
		local skid = park.SKID
		local left, right, hardest, last = 0, 0, 0, nil
		local atStraight = nil
		onLine(kicker, 30, {
			from = kicker.lip.at - 60,
			watch = function(state, before)
				local ahead = kicker.lip.at - state.position.downhill
				if state.grounded and before.grounded and ahead > 0 and ahead < 55 then
					left = math.min(left, state.boardOffset)
					right = math.max(right, state.boardOffset)
					local dt = state.elapsed - before.elapsed
					if dt > 0 then
						hardest = math.max(hardest, (before.speed - state.speed) / dt)
					end
				end
				if not atStraight and ahead <= park.FLY.steady then
					atStraight = { offset = state.boardOffset, speed = state.speed }
				end
			end,
		})
		expect.truthy(left < -0.3 and right > 0.3, `skidded both ways: {left} and {right}`)
		expect.truthy(hardest < skid.hardest + 1, `never braked harder than a skid: {hardest} m/s/s`)
		expect.truthy(atStraight and math.abs(atStraight.offset) < 0.15, `straight by its lip: {atStraight and atStraight.offset}`)
		expect.truthy(atStraight and math.abs(atStraight.speed - kicker.speed) < 3, `near its speed: {atStraight and atStraight.speed}`)
	end),

	["off a hip a rider flies out toward the edge, lands on its landing, and is turned back down the hill, never off the run"] = standing(function()
		for _, block in BLOCKS do
			local hip = the("hip", block)
			local side = hip.side
			local outward, widest = 0, 0
			local result = parkrides.over(hip, "usual", {
				from = hip.from - 15, across = hip.across - hip.approach * hip.rampLength - side * 2,
				watch = function(state, before)
					if before.grounded and not state.grounded and outward == 0 then
						outward = math.atan2(state.velocity.across, state.velocity.downhill) * side
					end
					widest = math.max(widest, math.abs(state.position.across))
				end,
			})
			expect.equal(result.crash, nil, hip.id .. ": " .. parkrides.told(result))
			expect.truthy(outward > 0.1, `{hip.id}: off its lip heading {outward} out`)
			expect.truthy(widest < 23.5, `{hip.id}: as far out as {widest} m`)
			local heading = math.atan2(result.last.velocity.across, result.last.velocity.downhill)
			expect.truthy(heading * side < 0.12, `{hip.id}: riding away {heading}`)
		end
	end),

	["a carve or a spin held into the lip neither slows them nor turns them off it"] = standing(function()
		local kicker = the("kicker", 1)
		local function off(keys)
			local took = nil
			onLine(kicker, "usual", {
				input = function(state)
					return if kicker.lip.at - state.position.downhill < 8 then keys else {}
				end,
				watch = function(state, before)
					if before.grounded and not state.grounded and not took
						and math.abs(state.position.downhill - kicker.lip.at) < 2 then
						took = { speed = state.speed, heading = math.atan2(state.velocity.across, state.velocity.downhill) }
					end
				end,
			})
			return took
		end
		local clean = off({})
		for _, keys in { { carve = 1 }, { carve = -1 }, { steer = 1 }, { steer = -1 } } do
			local took = off(keys)
			expect.truthy(math.abs(took.speed - clean.speed) < 0.3, `{took.speed} m/s off the lip against {clean.speed}`)
			expect.truthy(math.abs(took.heading - clean.heading) < 0.03, `heading {took.heading} against {clean.heading}`)
		end
	end),

	["a carve held as they land neither slows them nor sends them off their way"] = standing(function()
		local kicker = the("kicker", 0)
		local function after(keys)
			local landedAt, seen = nil, nil
			onLine(kicker, "usual", {
				input = function(state)
					return if landedAt and state.elapsed - landedAt < 0.4 then keys else {}
				end,
				watch = function(state, before)
					if state.grounded and not before.grounded and before.airtime > 0.5 and not landedAt then
						landedAt = state.elapsed
					end
					if landedAt and not seen and state.elapsed - landedAt >= 0.45 then
						seen = { speed = state.speed, heading = math.atan2(state.velocity.across, state.velocity.downhill) }
					end
				end,
			})
			return seen
		end
		local clean = after({})
		for _, keys in { { carve = 1 }, { carve = -1 } } do
			local seen = after(keys)
			expect.truthy(math.abs(seen.speed - clean.speed) < 0.6, `{seen.speed} m/s after landing against {clean.speed}`)
			expect.truthy(math.abs(seen.heading - clean.heading) < 0.05, `heading {seen.heading} against {clean.heading}`)
		end
	end),

	["at the usual pace a kicker's flight clears its gap and knuckle and comes down on the landing or past it"] = standing(function()
		for _, block in BLOCKS do
			local kicker = the("kicker", block)
			local flight = parkrides.flightFrom(parkrides.over(kicker, "usual"), 2)
			expect.truthy(flight.to > kicker.knuckle - kicker.lip.at, `{kicker.id} came down {flight.to} m past the lip, short of its knuckle`)
			expect.truthy(flight.peak > 2, `{kicker.id}: {flight.peak} m over the snow`)
		end
	end),

	["a pop timed at the lip flies higher and longer, and still comes down on the landing"] = standing(function()
		for _, block in BLOCKS do
			for _, kind in { "kicker", "hip" } do
				local feature = the(kind, block)
				for _, pace in { "usual", "fastest" } do
					local label = `{feature.id} popped at the {pace} pace`
					local plain = parkrides.flightFrom(parkrides.over(feature, pace), 2)
					-- (Ridden in from as far as a rider comes at it, with room to check their speed.)
					local popped = flown(onLine(feature, pace, { input = parkrides.pop, from = feature.lip.at - 90, heading = 0 }), feature, label)
					-- (The pop buys time for tricks, not distance: down where its landing is.)
					local sweet = feature.sweet - feature.at
					expect.truthy(math.abs(popped.to - sweet) < 6, `{label} came down {popped.to} m on, its sweet spot {sweet}`)
					-- (A popped landing comes down steeper, and may be firmer: up to 17, a 6.8 m/s
					-- touchdown, costing a tenth of a m/s and a few points on the impact meter.)
					expect.truthy(popped.impact < SOFT + 3, `{label}: landed at {popped.impact}`)
					if pace == "usual" then
						expect.truthy(popped.seconds > plain.seconds + 0.05,
							`{label}: {popped.seconds} s against {plain.seconds} s unpopped`)
						expect.truthy(popped.peak > plain.peak + 0.1, `{label}: {popped.peak} m up against {plain.peak}`)
					end
				end
			end
		end
	end),

	["a rider just up from a fall, going slower than the hill's slowest pace, rides off a lip and on"] = standing(function()
		for _, block in { 0, 1, 2 } do
			for _, kind in { "kicker", "hip" } do
				local feature = the(kind, block)
				local result = parkrides.over(feature, 5, { slowest = 0, from = feature.lip.at - 14 })
				expect.equal(result.crash, nil, feature.id .. ": " .. parkrides.told(result))
				expect.truthy(result.last.position.downhill > feature.lip.at + 5, feature.id .. " got past the lip")
			end
		end
	end),

	["a rider who rides up a jump's side bank, or off the side of its deck, is not thrown down"] = standing(function()
		for _, block in { 0, 1 } do
			for _, kind in { "kicker", "hip" } do
				local feature = the(kind, block)
				local sizes = park.SIZES[kind]
				for _, pace in parkrides.PACES do
					-- Straight down the middle of the bank at its side, and along the lip's very end.
					for _, out in { sizes.half + sizes.skirt / 2, sizes.half - 0.05, -(sizes.half + sizes.skirt - 0.3) } do
						local result = parkrides.over(feature, pace, { across = feature.across + out })
						expect.equal(result.crash, nil, `{feature.id} {out} m off its middle at the {pace} pace: `
							.. parkrides.told(result))
						expect.truthy(result.longest < TOO_LONG, `{feature.id} {out} m off: {result.longest} s`)
					end
				end
			end
		end
	end),

	["a rider who cuts across a jump at an angle is not thrown down either"] = standing(function()
		for _, block in { 0, 2 } do
			for _, kind in { "kicker", "hip" } do
				local feature = the(kind, block)
				for _, pace in parkrides.PACES do
					for _, way in { -1, 1 } do
						-- From one side of the ramp across its lip to the other.
						local result = parkrides.over(feature, pace, {
							across = feature.across - way * 5, heading = way * 0.22, from = feature.lip.at - 24,
						})
						expect.equal(result.crash, nil, `{feature.id} cut across at the {pace} pace: ` .. parkrides.told(result))
					end
				end
			end
		end
	end),
}
