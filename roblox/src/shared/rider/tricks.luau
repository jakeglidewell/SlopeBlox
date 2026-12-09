-- (Roblox only: the browser game has neither.) Tricks the park asks for, on top of
-- the riding rules, which are left as they are:
--
--   flips   In the air W throws a front flip and S a backflip, as snowboarders flip:
--           about the board's own length, the head going over the toes (a tamedog)
--           or back over the heels (a wildcat). A flip thrown winds up, carries on
--           round to a whole turn by itself and slows into it; held, it goes on, and
--           stops on the whole turn after the key is let go. Landed within
--           `FLIP.land` of upright it rides on; any further round and it is a fall.
--           Whether there is air enough is the rider's call. Flipping, they tuck.
--   slides  On the deck of a rail or a box the arrows turn the board across it, a
--           quarter turn to that side (a boardslide), and it stays so until the
--           other arrow or the end of the deck. Nothing pressed, it is slid along.
--
-- What a rider is doing is kept on their state, next to the rules' own: `flip` (the
-- turn so far, radians, front flips forward), `flipVelocity`, `flipGoal` (the whole
-- turn it stops on), `landedFlips` (whole flips, front positive, on the last landing),
-- `slideSide` (-1, 0, 1) and `slideTurn` (the board's turn across the deck, radians).

local js = require(script.Parent.Parent.js)
local THREE = require(script.Parent.Parent.three)
local physics = require(script.Parent.physics)

local tricks = {}

local TURN = 2 * math.pi
local abs, sign = math.abs, js.sign

tricks.FLIP = table.freeze({
	-- Radians a second, flipping flat out: one turn in about nine tenths of a second.
	rate = 8.5,
	-- How fast a flip winds up to that, a second.
	spinUp = 9,
	-- Coming round to the turn it stops on it slows: no faster than `settle`
	-- radians a second for each radian left, and `least` at the very end.
	settle = 4.5, slowest = 1.5,
	-- How far they tuck (as a crouch, 0..1) flipping flat out.
	tuck = 0.9,
	-- How far from upright (radians) a landing still rides away.
	land = 0.8,
	-- How high off the snow (metres) a flip can be started.
	least = 0.3,
	-- How hard W or S is held to throw one.
	held = 0.5,
})
local FLIP = tricks.FLIP

tricks.SLIDE = table.freeze({
	-- How far the board turns across the deck, and how fast (a second) it gets there.
	turn = math.pi / 2,
	pace = 14,
	-- How hard an arrow is held to choose a side.
	held = 0.3,
})
local SLIDE = tricks.SLIDE

-- The fields this file keeps, and what each is with nothing going on.
local REST = table.freeze({ flip = 0, flipVelocity = 0, flipGoal = 0, slideSide = 0, slideTurn = 0,
	-- (park.step's: seconds left of a landing's steadiness, park.FLY.)
	steadyFor = 0 })
tricks.FIELDS = REST

local function blend(rate: number, delta: number): number
	return 1 - math.exp(-rate * delta)
end

-- `after` (the rules' step from `before`, holding `input`) with the tricks carried
-- on through it. `onDeck`: whether `after` is on the deck of a rail or a box, or
-- hopping onto one.
function tricks.step(before, input, after, delta: number, onDeck: boolean)
	local out = table.clone(after)
	for name, rest in REST do
		out[name] = js.finiteOr(before[name], rest)
	end
	out.landedFlips = before.landedFlips
	if out.crashed then
		for name, rest in REST do
			out[name] = rest
		end
		return table.freeze(out)
	end
	local press = js.clamp(js.finiteOr(input and input.press, 0), -1, 1)
	local steer = js.clamp(js.finiteOr(input and input.steer, 0), -1, 1)

	-- Flips.
	if not out.grounded then
		local thrown = if abs(press) >= FLIP.held then -sign(press) else 0
		local way = sign(out.flipGoal - out.flip)
		if way == 0 and thrown ~= 0 and js.finiteOr(out.air, 0) >= FLIP.least then
			-- A flip begins: it stops a whole turn on, at least.
			way = thrown
			out.flipGoal = out.flip + way * TURN
		end
		if way ~= 0 then
			if thrown == way then
				-- Held: the turn it stops on is always the next whole one ahead.
				local ahead = math.floor(abs(out.flip) / TURN + 1e-9) + 1
				out.flipGoal = way * math.max(ahead * TURN, abs(out.flipGoal))
			end
			local left = abs(out.flipGoal - out.flip)
			local pace = math.min(FLIP.rate, FLIP.slowest + left * FLIP.settle)
			out.flipVelocity += (way * pace - out.flipVelocity) * blend(FLIP.spinUp, delta)
			if abs(out.flipVelocity) > pace then
				out.flipVelocity = way * pace
			end
			out.flip += out.flipVelocity * delta
			if (out.flipGoal - out.flip) * way <= 0 then
				out.flip, out.flipVelocity = out.flipGoal, 0
			end
		end
	else
		if not before.grounded then
			-- Down: upright enough, it is ridden away; any further round, a fall.
			local turns = math.round(out.flip / TURN)
			if abs(out.flip - turns * TURN) > FLIP.land then
				local fallen = table.clone(physics.crashRiderOnHazard(out, { kind = "flip" }))
				fallen.crashReason = "flip"
				for name, rest in REST do
					fallen[name] = rest
				end
				fallen.landedFlips = nil
				return table.freeze(fallen)
			end
			out.landedFlips = if turns ~= 0 then turns else nil
		end
		out.flip, out.flipVelocity, out.flipGoal = 0, 0, 0
	end

	-- Slides.
	if onDeck then
		if abs(steer) >= SLIDE.held then
			out.slideSide = sign(steer)
		end
	else
		-- (Off the end of it, the board comes square in the air: it is landed along.)
		out.slideSide = 0
	end
	local want = out.slideSide * SLIDE.turn
	out.slideTurn += (want - out.slideTurn) * blend(SLIDE.pace, delta)
	if abs(out.slideTurn - want) < 1e-4 then
		out.slideTurn = want
	end
	return table.freeze(out)
end

-- How the rider is drawn sliding: the board turned across the deck, and the body
-- `BODY` of the way with it, as a rider's hips go round under shoulders that stay.
local BODY = 0.35
function tricks.shown(state)
	local turn = js.finiteOr(state.slideTurn, 0)
	local tuck = math.min(abs(js.finiteOr(state.flipVelocity, 0)) / FLIP.rate, 1) * FLIP.tuck
	if turn == 0 and tuck <= js.finiteOr(state.crouchAmount, 0) then
		return state
	end
	local shown = table.clone(state)
	-- (Flipping, they tuck: knees to the chest.)
	shown.crouchAmount = math.max(js.finiteOr(state.crouchAmount, 0), tuck)
	shown.boardYaw = js.finiteOr(state.boardYaw, 0) + turn
	shown.boardRotation = js.finiteOr(state.boardRotation, 0) + turn
	shown.torsoYaw = js.finiteOr(state.torsoYaw, 0) + turn * BODY
	shown.torsoRotation = js.finiteOr(state.torsoRotation, 0) + turn * BODY
	return table.freeze(shown)
end

-- A drawn frame of the rider (skeleton's or tumble's) turned by their flip: about
-- the middle of their hips, about the board's length (the line from its tail to
-- its nose, level), a front flip turning the head toward the toes. (The skeleton
-- stands every rider with the toes to the right of the board's nose: a goofy one
-- is a board turned round. A spin turns the board, and the flip with it.)
-- Answers a new frame; the one given is left as it was.
function tricks.flipped(frame, state)
	local flip = js.finiteOr(state.flip, 0)
	if flip == 0 then
		return frame
	end
	local yaw = js.finiteOr(state.boardYaw, js.finiteOr(state.heading, 0))
	-- (The nose, in the scene, is toward (sin b, 0, -cos b), and the toes toward
	-- (cos b, 0, sin b): turning about the nose's line, the head goes to the toes.)
	local axis = THREE.Vector3.new(math.sin(yaw), 0, -math.cos(yaw))
	local turn = THREE.Quaternion.new():setFromAxisAngle(axis, flip)
	local hips = frame.joints.hips
	local middle = THREE.Vector3.new():copy(hips[1]):add(hips[2]):multiplyScalar(0.5)
	local function moved(point)
		return THREE.Vector3.new():copy(point):sub(middle):applyQuaternion(turn):add(middle)
	end
	local out = table.clone(frame)
	out.joints = {}
	for name, pair in frame.joints do
		out.joints[name] = { moved(pair[1]), moved(pair[2]) }
	end
	out.parts = {}
	for name, part in frame.parts do
		out.parts[name] = {
			position = moved(part.position),
			rotation = THREE.Quaternion.new():copy(part.rotation):premultiply(turn),
		}
	end
	if frame.grips then
		out.grips = { moved(frame.grips[1]), moved(frame.grips[2]) }
	end
	return out
end

return tricks
