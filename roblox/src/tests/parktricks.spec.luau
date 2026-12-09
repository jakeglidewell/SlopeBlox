-- Tricks in the park, ridden by the rules (park.step with shared/rider/tricks): a pop
-- in front of a rail or a box hops onto it, the arrows slide it across, and W and S
-- flip off a kicker.

local expect = require(script.Parent.expect)
local parkrides = require(script.Parent.parkrides)
local shared = script.Parent.Parent.SlopeBlox
local park = require(shared.mountain.park)

local standing, the = parkrides.standing, parkrides.the
local SURFACE = { box = "ice", rail = "rail" }

-- A ride down a rail's or a box's line from 15 m before its ride-on, pressing jump
-- once when `popAt` metres short of where its deck starts (never, if nil), and
-- holding `keys` once on the deck.
local function railRide(feature, popAt: number?, keys)
	local popped = false
	local peak = 0
	local turned = 0
	local result = parkrides.over(feature, "usual", {
		from = feature.from - 15,
		input = function(state)
			local input = {}
			if popAt and not popped and state.position.downhill >= feature.slide.from - popAt then
				popped = true
				input.jump = 1
			end
			if keys and park.deck(state.position.across, state.position.downhill) then
				for key, value in keys do
					input[key] = value
				end
			end
			return input
		end,
		watch = function(state)
			if state.position.downhill < feature.slide.to then
				peak = math.max(peak, state.air)
			end
			turned = math.max(turned, math.abs(state.slideTurn or 0))
		end,
	})
	return result, peak, turned
end

return {
	["a jump pressed in front of a rail or a box hops onto its deck and slides it, rather than flying over"] = standing(function()
		for _, kind in { "rail", "box" } do
			for _, block in { 0, 1 } do
				local feature = the(kind, block)
				for _, popAt in { 2, 6, 10 } do
					local label = `{feature.id} popped {popAt} m short`
					local result, peak = railRide(feature, popAt)
					expect.equal(result.crash, nil, label .. ": " .. parkrides.told(result))
					local slid = result.surfaces[SURFACE[kind]] or 0
					expect.truthy(slid > 0.6 * park.SIZES[kind].length, `{label}: slid {slid} m`)
					expect.truthy(peak < 1.2, `{label}: {peak} m up, a hop not a flight`)
				end
			end
		end
	end),

	["the same jump with no rail ahead is the rules' own pop"] = standing(function()
		local peak = 0
		parkrides.over(the("rail", 0), "usual", {
			from = 5, across = 3,
			input = function(state)
				return { jump = if state.position.downhill > 10 and state.position.downhill < 10.2 then 1 else 0 }
			end,
			watch = function(state)
				if state.position.downhill < 40 then
					peak = math.max(peak, state.air)
				end
			end,
		})
		expect.truthy(peak > 0.5, `an ollie on the open snow goes {peak} m up`)
	end),

	["on a deck an arrow boardslides it, either side, and it is slid as far"] = standing(function()
		for _, kind in { "rail", "box" } do
			local feature = the(kind, 0)
			for _, side in { -1, 1 } do
				local label = `{feature.id} boardslid {side}`
				local result, _, turned = railRide(feature, nil, { steer = side })
				expect.equal(result.crash, nil, label .. ": " .. parkrides.told(result))
				expect.truthy(turned > 1.4, `{label}: the board turned {turned}`)
				local slid = result.surfaces[SURFACE[kind]] or 0
				expect.truthy(slid > 0.7 * park.SIZES[kind].length, `{label}: slid {slid} m`)
			end
		end
	end),

	["a boardslide keeps its line and its pace, as a 50-50 does"] = standing(function()
		for _, kind in { "rail", "box" } do
			local feature = the(kind, 1)
			local along = railRide(feature)
			local across = railRide(feature, nil, { steer = 1 })
			expect.truthy(math.abs(across.last.speed - along.last.speed) < 1,
				`{feature.id}: off it at {across.last.speed} m/s boardslid, {along.last.speed} slid along`)
			expect.truthy(math.abs(across.last.position.across - along.last.position.across) < 0.5, "and where it was slid along")
		end
	end),

	["an arrow held as they hop onto a rail has the board across it as they land on it"] = standing(function()
		local rail = the("rail", 0)
		local landedTurn, popped = nil, false
		parkrides.over(rail, "usual", {
			from = rail.from - 15,
			input = function(state)
				local now = state.position.downhill >= rail.slide.from - 6 and not popped
				popped = popped or now
				return { jump = if now then 1 else 0, steer = if popped then 1 else 0 }
			end,
			watch = function(state, before)
				-- (The first step riding it: landing right at its start, the step that lands
				-- still rides as the snow it came from.)
				if state.grounded and landedTurn == nil and state.surface == "rail" then
					landedTurn = state.slideTurn
				end
			end,
		})
		expect.truthy(landedTurn and landedTurn > 1, `landing on it the board is turned {landedTurn}`)
	end),

	["off a kicker a tap of W lands a front flip, and of S a backflip"] = standing(function()
		for _, block in { 0, 1, 2 } do
			local kicker = the("kicker", block)
			for _, press in { -1, 1 } do
				local thrown, landed = false, nil
				local result = parkrides.over(kicker, "usual", {
					watch = function(state, before)
						if state.grounded and not before.grounded and thrown and landed == nil then
							landed = state.landedFlips or 0
						end
					end,
					from = kicker.from - 10,
					input = function(state)
						if not state.grounded and state.air > 0.5 and not thrown then
							thrown = true
							return { press = press }
						end
						return {}
					end,
				})
				local label = `{kicker.id} {if press < 0 then "front" else "back"}flip`
				expect.equal(result.crash, nil, label .. ": " .. parkrides.told(result))
				expect.equal(landed, -press, label .. " landed")
			end
		end
	end),

}
