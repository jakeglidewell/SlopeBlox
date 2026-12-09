-- Points for the park (shared/game/parkscore): an air off a kicker or a hip with
-- what was done in it, a flip off anything, and a rail or a box slid.

local expect = require(script.Parent.expect)
local parkrides = require(script.Parent.parkrides)
local shared = script.Parent.Parent.SlopeBlox
local parkscore = require(shared.game.parkscore)
local park = require(shared.mountain.park)

local standing, the = parkrides.standing, parkrides.the

-- The awards a ride at `feature` earns, holding what `keys(state)` says.
local function awards(feature, options)
	local tracker = parkscore.create()
	local got = {}
	options.watch = function(state, before)
		local scored = parkscore.step(tracker, before, state, { grab = options.grab and not state.grounded and 1 or 0 })
		tracker = scored.tracker
		if scored.award then
			table.insert(got, scored.award)
		end
	end
	parkrides.over(feature, options.pace or "usual", options)
	return got
end

local function has(award, word: string): boolean
	return string.find(award.label, word, 1, true) ~= nil
end

return {
	["an air off a kicker is scored, and more for a spin, a flip and a grab in it"] = standing(function()
		local kicker = the("kicker", 0)
		local plain = awards(kicker, { from = kicker.from - 10 })
		expect.equal(#plain, 1, "one award")
		expect.truthy(has(plain[1], "KICKER"), plain[1].label)
		local thrown = false
		local tricked = awards(kicker, {
			from = kicker.from - 10, grab = true,
			input = function(state)
				if not state.grounded and state.air > 0.5 and not thrown then
					thrown = true
					return { press = 1 }
				end
				return {}
			end,
		})
		expect.equal(#tricked, 1)
		expect.truthy(has(tricked[1], "KICKER") and has(tricked[1], "BACKFLIP") and has(tricked[1], "GRAB"), tricked[1].label)
		expect.truthy(tricked[1].points > plain[1].points + 250, `{tricked[1].points} against {plain[1].points}`)
	end),

	["a hip is scored as a hip"] = standing(function()
		local hip = the("hip", 0)
		local got = awards(hip, { from = hip.from - 10 })
		expect.equal(#got, 1)
		expect.truthy(has(got[1], "HIP"), got[1].label)
	end),

	["a rail slid along is a 50-50, slid across a boardslide, scored when they come off it"] = standing(function()
		for _, kind in { "rail", "box" } do
			local feature = the(kind, 0)
			local along = awards(feature, { from = feature.from - 5 })
			expect.equal(#along, 1, kind)
			expect.truthy(has(along[1], "50-50") and has(along[1], string.upper(kind)), along[1].label)
			local across = awards(feature, {
				from = feature.from - 5,
				input = function(state)
					return { steer = if park.deck(state.position.across, state.position.downhill) then 1 else 0 }
				end,
			})
			expect.equal(#across, 1, kind)
			expect.truthy(has(across[1], "BOARDSLIDE"), across[1].label)
			expect.truthy(across[1].points > along[1].points, "a boardslide is worth more")
		end
	end),

	["an air that ends in a fall is worth nothing"] = standing(function()
		local kicker = the("kicker", 0)
		local physics = require(shared.rider.physics)
		local lip = kicker.lip.at
		local function at(downhill: number, changes)
			local given = { speed = 20, grounded = true, position = { across = kicker.across, downhill = downhill } }
			for key, value in changes or {} do
				given[key] = value
			end
			return physics.createRiderState(given)
		end
		local onLip = at(lip - 0.5)
		local up = at(lip + 0.5, { grounded = false, air = 1, elapsed = 0.1 })
		local high = at(lip + 10, { grounded = false, air = 4, elapsed = 0.6 })
		local fallen = physics.crashRiderOnHazard(at(lip + 25, { elapsed = 1.2 }), { kind = "flip" })
		local tracker = parkscore.create()
		local scored = parkscore.step(tracker, onLip, up, {})
		scored = parkscore.step(scored.tracker, up, high, {})
		scored = parkscore.step(scored.tracker, high, fallen, {})
		expect.equal(scored.award, nil)
		-- And landed, the same air is scored.
		scored = parkscore.step(parkscore.step(parkscore.step(tracker, onLip, up, {}).tracker, up, high, {}).tracker,
			high, at(lip + 25, { elapsed = 1.2 }), {})
		expect.truthy(scored.award and string.find(scored.award.label, "KICKER", 1, true), "landed, it scores")
	end),
	["in a run the park's points count, and the trick is shown"] = standing(function()
		local run = require(shared.game.run)
		local box = the("box", 0)
		local going = run.start(run.create())
		parkrides.over(box, "usual", {
			from = box.from - 5,
			watch = function(state)
				going = run.step(going, state, {}, parkrides.STEP)
				if going.trickNotice then
					expect.truthy(string.find(going.trickNotice.label, "BOX", 1, true), going.trickNotice.label)
				end
			end,
		})
		expect.truthy(going.trickPoints > 100, `{going.trickPoints} trick points`)
	end),
}
