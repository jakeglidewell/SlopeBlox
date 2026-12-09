-- Tricks the park asks for, on top of the riding rules (shared/rider/tricks): flips
-- off W and S in the air, the side a rail or a box is slid on off the arrows, and
-- how both are drawn.

local expect = require(script.Parent.expect)
local shared = script.Parent.Parent.SlopeBlox
local THREE = require(shared.three)
local physics = require(shared.rider.physics)
local tricks = require(shared.rider.tricks)

local STEP = 1 / 120
local TURN = 2 * math.pi

local function flying(changes: { [string]: any }?)
	local given = { speed = 15, grounded = false, air = 2, position = { across = 0, downhill = 300 } }
	for key, value in changes or {} do
		given[key] = value
	end
	return physics.createRiderState(given)
end

-- `seconds` of the air, holding `input` for the first `held` of them (all, if not
-- given): the state after each step is what tricks.step makes of the one before.
local function fly(seconds: number, input, held: number?, from)
	local state = from or flying()
	local most = 0
	for tick = 1, math.floor(seconds / STEP + 0.5) do
		local keys = if (held == nil or tick * STEP <= held) then input else {}
		local after = table.clone(state)
		after.elapsed = state.elapsed + STEP
		state = tricks.step(state, keys, table.freeze(after), STEP, false)
		most = math.max(most, math.abs(state.flip or 0))
	end
	return state, most
end

-- The same rider touching down.
local function land(state)
	local after = table.clone(state)
	after.grounded = true
	after.air = 0
	after.elapsed = state.elapsed + STEP
	return tricks.step(state, {}, table.freeze(after), STEP, false)
end

return {
	["in the air a tap of W throws a front flip that carries on round to a whole turn, and S a backflip"] = function()
		local front = fly(1.6, { press = -1 }, 0.05)
		expect.near(front.flip, TURN, 1e-9, "a front flip, all the way round")
		expect.equal(front.flipVelocity, 0, "and stopped there")
		local back = fly(1.6, { press = 1 }, 0.05)
		expect.near(back.flip, -TURN, 1e-9, "a backflip, the other way")
		-- About as long as a big air gives: one turn in under a second.
		local part = fly(0.5, { press = -1 }, 0.05)
		expect.truthy(part.flip > 0.45 * TURN and part.flip < 0.75 * TURN, `half a second in: {part.flip / TURN} of a turn`)
	end,

	["held, it goes on: two turns, stopping on the whole turn after the key is let go"] = function()
		local held = fly(2.8, { press = 1 }, 1.3)
		expect.near(held.flip, -2 * TURN, 1e-9, "a double backflip")
	end,

	["a flip landed whole rides on, and one landed part way round is a fall"] = function()
		local whole = land(fly(1.6, { press = -1 }, 0.05))
		expect.equal(whole.crashed, false)
		expect.equal(whole.flip, 0, "on the snow, upright")
		expect.equal(whole.landedFlips, 1, "one front flip landed")
		-- Nearly round is round.
		local nearly = land(fly(0.82, { press = 1 }, 0.05))
		expect.equal(nearly.crashed, false, `landed at {nearly.landedFlips}`)
		expect.equal(nearly.landedFlips, -1)
		local half = land(fly(0.4, { press = -1 }, 0.05))
		expect.equal(half.crashed, true, "half way round, on their head")
		expect.equal(half.crashReason, "flip")
	end,

	["on the snow W and S are the rules' own, and too near it no flip starts"] = function()
		local grounded = flying({ grounded = true, air = 0 })
		local after = tricks.step(grounded, { press = -1 }, grounded, STEP, false)
		expect.equal(after.flip or 0, 0)
		local low = fly(0.2, { press = -1 }, nil, flying({ air = 0.1 }))
		expect.equal(low.flip or 0, 0, "a hand's width off the snow")
	end,

	["on a deck the arrows turn the board across it, a quarter turn to that side; it stays without the key, and squares up off the deck"] = function()
		local state = flying({ grounded = true, air = 0, surface = "rail" })
		local function slide(seconds: number, keys, onDeck: boolean)
			for _ = 1, math.floor(seconds / STEP + 0.5) do
				local after = table.clone(state)
				after.elapsed = state.elapsed + STEP
				state = tricks.step(state, keys, table.freeze(after), STEP, onDeck)
			end
		end
		slide(0.5, {}, true)
		expect.equal(state.slideTurn or 0, 0, "nothing held: board along it")
		slide(0.5, { steer = 1 }, true)
		expect.near(state.slideTurn, math.pi / 2, 0.02, "right: a quarter turn")
		slide(0.5, {}, true)
		expect.near(state.slideTurn, math.pi / 2, 0.02, "let go: still across it")
		slide(0.6, { steer = -1 }, true)
		expect.near(state.slideTurn, -math.pi / 2, 0.02, "left: the other way")
		slide(0.6, {}, false)
		expect.near(state.slideTurn, 0, 0.02, "off the deck, square again")
		expect.equal(state.slideSide, 0)
	end,

	["drawn, a slide turns the board across and the body part way with it"] = function()
		local plain = flying({ grounded = true, air = 0 })
		expect.equal(tricks.shown(plain), plain, "nothing to turn")
		local sliding = table.clone(plain)
		sliding.slideTurn = math.pi / 2
		local shown = tricks.shown(table.freeze(sliding))
		expect.near(shown.boardYaw - plain.boardYaw, math.pi / 2, 1e-9)
		expect.near(shown.boardRotation - plain.boardRotation, math.pi / 2, 1e-9)
		local body = shown.torsoRotation - plain.torsoRotation
		expect.truthy(body > 0.1 and body < math.pi / 2 - 0.3, `the body turns {body}`)
	end,

	["a flip winds up, spins, and slows into the whole turn"] = function()
		local early = fly(0.15, { press = -1 }, 0.05)
		local middle = fly(0.5, { press = -1 }, 0.05)
		local late = fly(0.95, { press = -1 }, 0.05)
		expect.truthy(early.flipVelocity < 0.8 * tricks.FLIP.rate, `winding up: {early.flipVelocity}`)
		expect.truthy(middle.flipVelocity > 0.95 * tricks.FLIP.rate, `flat out: {middle.flipVelocity}`)
		expect.truthy(late.flipVelocity > 0 and late.flipVelocity < 0.5 * tricks.FLIP.rate, `slowing into it: {late.flipVelocity}`)
	end,

	["drawn, a flipping rider tucks"] = function()
		local flipping = fly(0.5, { press = -1 }, 0.05)
		expect.truthy(tricks.shown(flipping).crouchAmount > 0.8, "knees up")
		expect.equal(tricks.shown(flying()).crouchAmount, flying().crouchAmount, "not flipping, as they were")
	end,

	["drawn, a flip turns the whole rider about the board's length, a front flip head over the toes"] = function()
		local V = THREE.Vector3.new
		local function frame()
			return {
				origin = V(0, 0, -300),
				joints = { hips = { V(0, 1, -300.1), V(0, 1, -299.9) }, ankles = { V(0, 0.1, -300.2), V(0, 0.1, -299.8) } },
				parts = { head = { position = V(0, 1.8, -300), rotation = THREE.Quaternion.new() } },
				grips = { V(0, 1.2, -300), V(0, 1.2, -300) },
			}
		end
		local given = frame()
		local still = flying()
		expect.equal(tricks.flipped(given, still), given, "no flip, the frame as it is")
		local function quarter(flip: number, boardYaw: number)
			local state = table.clone(still)
			state.flip, state.boardYaw = flip, boardYaw
			return tricks.flipped(given, state).parts.head.position
		end
		-- Down the hill with the nose ahead (board yaw 0), the toes are to the right (+x).
		local front = quarter(math.pi / 2, 0)
		expect.truthy(front.x > 0.6 and math.abs(front.y - 1) < 0.05 and math.abs(front.z + 300) < 1e-6,
			`a quarter front flip has the head over the toes: {front.x}, {front.y}, {front.z}`)
		local back = quarter(-math.pi / 2, 0)
		expect.truthy(back.x < -0.6, `a backflip, over the heels: {back.x}`)
		-- The board turned round (goofy, or riding the other way): the toes are to the left.
		local round = quarter(math.pi / 2, math.pi)
		expect.truthy(round.x < -0.6, `toes to the left, the head goes left: {round.x}`)
		expect.near(given.parts.head.position.y, 1.8, 1e-9, "what was given is left as it was")
		local whole = table.clone(still)
		whole.flip = TURN
		local all = tricks.flipped(given, whole).parts.head.position
		expect.truthy(math.abs(all.y - 1.8) < 1e-6 and math.abs(all.x) < 1e-6, "a whole flip: as they were")
	end,
}
