-- How the rider gets from one shape to the next. Not the browser's: its animator
-- (animation.luau) says what shape the rider is making, and gets there in a frame
-- or two; this comes after it and sets the game's own pace for the three changes
-- a player asks for: getting low, a grab, and a hand going down to the snow. Each
-- starts on the frame it is asked for and arrives without a snap, and can be
-- turned round part way. (And for what the snow asks for: on it the chest is
-- ducked over the knees and tipped to the hill, which landing and taking off would
-- otherwise do at once.)

local js = require(script.Parent.Parent.js)

local transitions = {}

local clamp = js.clamp
local isFinite = js.isFinite
local exp, sqrt, pi = math.exp, math.sqrt, math.pi

-- How quick each change is, in turns a second of a spring that never overshoots:
-- it is a tenth of the way after about 0.085 / pace seconds, half way after 0.27
-- / pace, and nine tenths of the way after 0.62 / pace. Higher is snappier.
transitions.PACE = table.freeze({
	-- Getting low, and standing up again. (Up is quick so that the animator's own
	-- easy rise shows through as it is.)
	low = 2.5,
	up = 7,
	-- A grab: the board drawn up, and let back down under the rider.
	tuck = 3,
	untuck = 2.6,
	-- The free arm in a grab follows the board at this pace, both ways: up after it,
	-- and still coming down when it is back.
	throw = 2.2,
	-- A hand going down to the snow, and coming up off it.
	lay = 2.4,
	lift = 3,
	-- Sitting down to lay it there, and getting up from that: slower than the hand,
	-- so the hand is down as they get low, and off the snow before they rise.
	sit = 1.8,
	rise = 2,
	-- The chest going down over the knees when they are low on the snow (after the
	-- hips, getting low; over a moment, landing low), and coming up off them. The
	-- body settles onto the snow, and comes off it, at the same pace.
	duck = 3.2,
	unduck = 2.6,
})
local PACE = transitions.PACE

-- The hand sets out for the board once the board is this much of the way up, and
-- they arrive together. (Letting go is the same the other way round: the hand is
-- off the board with this much of the way back still to go.)
local REACH_FROM = 0.3
-- A grab is let go in time to land. With less than `lead` seconds of air left
-- nothing is held, or gone for; `fade` seconds before that it starts to give.
-- From there the board goes back at least fast enough to be `settled` by the
-- snow (in the spring's own measure: 4 is nine tenths of the way), and never
-- faster than `quickest`.
local LAND = table.freeze({ lead = 0.3, fade = 0.1, settled = 4, quickest = 12 })
-- A hand on the snow stays down while the board only skips (up to `from` metres
-- clear of it); in the air for real, `over` metres higher, it is called up.
local SKIP = table.freeze({ from = 0.05, over = 0.2 })
-- They sit down to lay a hand on the snow once it is sent this far down, and
-- are sat right down to it when it is sent all the way.
local COMMIT = 0.6
-- Low on the snow the chest is ducked over the knees: from `from` of a crouch to
-- right over `over` more of it, and not at all `clear` metres off the snow. (The
-- animator's own measure of it: `duckHinge` in the skeleton.)
local DUCK = table.freeze({ from = 0.6, over = 0.26, clear = 0.25 })
-- And the body has settled onto the snow from this many metres off it (the
-- animator's own measure again: `sideBend` in the skeleton).
local SETTLE = 0.3
local EARTH_GRAVITY = 9.81

local NOTHING = table.freeze({})

local function amount(value: any): number
	return if isFinite(value) then clamp(value, 0, 1) else 0
end

-- 0 to 1, leaving 0 and arriving at 1 without a start or a stop.
local function ease(share: number): number
	local t = clamp(share, 0, 1)
	return t * t * (3 - 2 * t)
end

-- `spring` moved `delta` seconds toward `target` at `pace` turns a second: the
-- exact motion of a critically damped spring, so it is the same at any frame rate.
local function approach(spring, target: number, pace: number, delta: number): number
	local omega = pace * 2 * pi
	local offset = spring.value - target
	local carried = (spring.velocity + omega * offset) * delta
	local decay = exp(-omega * delta)
	spring.value = target + (offset + carried) * decay
	spring.velocity = (spring.velocity - omega * carried) * decay
	return spring.value
end

-- Seconds until a rider `air` metres up and rising at `rising` m/s is on the snow.
local function timeToSnow(air: number, rising: number): number
	if air <= 0 then
		return 0
	end
	return (rising + sqrt(rising * rising + 2 * EARTH_GRAVITY * air)) / EARTH_GRAVITY
end

--[[
	`step(state, pose, deltaSeconds)` is the animator's pose with these put in:
	  crouch     how low the rider is
	  grab       how far the board is drawn up into a grab
	  grabReach  how far the front hand has closed on it
	  grabThrow  how far the free arm is thrown up
	  handDown   how far a hand is down to the snow (`handDrag` is left as the
	             animator has it: how far it is sent)
	  handLaid   how far they have sat down to lay it there
	  duck       how far the chest is ducked over the knees
	  planted    how far the body has settled onto the snow
	Each rider needs their own: it remembers where they have got to. The first pose
	it is shown is shown as it is.
]]
function transitions.create()
	local springs
	local function settle()
		springs = nil
	end

	local function step(state, pose, deltaSeconds: number?)
		state = state or NOTHING
		pose = pose or NOTHING
		local delta = if isFinite(deltaSeconds) then clamp(deltaSeconds :: number, 0, 0.1) else 0
		local air = if isFinite(state.air) then math.max(0, state.air) else 0
		local left = timeToSnow(air, if isFinite(state.verticalVelocity) then state.verticalVelocity else 0)

		local low = amount(pose.crouch)
		local down = amount(pose.handDrag) * (1 - ease((air - SKIP.from) / SKIP.over))
		local sat = ease((down - COMMIT) / (1 - COMMIT))
		local held = amount(pose.grab) * ease((left - LAND.lead) / LAND.fade)
		local grounded = 1 - clamp(air / DUCK.clear, 0, 1)
		local settled = 1 - clamp(air / SETTLE, 0, 1)
		if not springs then
			springs = {}
			for name, value in { crouch = low, down = down, laid = sat, grab = held, throw = held,
				duck = clamp((low - DUCK.from) / DUCK.over, 0, 1) * grounded, planted = settled } do
				springs[name] = { value = value, velocity = 0 }
			end
		end
		if delta > 0 then
			approach(springs.crouch, low, if low > springs.crouch.value then PACE.low else PACE.up, delta)
			-- (As low as the hips have got to, so the chest follows them over.)
			local ducked = clamp((clamp(springs.crouch.value, 0, 1) - DUCK.from) / DUCK.over, 0, 1) * grounded
			approach(springs.duck, ducked, if ducked > springs.duck.value then PACE.duck else PACE.unduck, delta)
			approach(springs.planted, settled, if settled > springs.planted.value then PACE.duck else PACE.unduck, delta)
			approach(springs.down, down, if down > springs.down.value then PACE.lay else PACE.lift, delta)
			approach(springs.laid, sat, if sat > springs.laid.value then PACE.sit else PACE.rise, delta)
			local grabPace = PACE.tuck
			if held <= springs.grab.value then
				-- Letting go: as fast as the snow is coming, if that is faster.
				grabPace = clamp(LAND.settled / (2 * pi * math.max(left, 1e-3)), PACE.untuck, LAND.quickest)
			end
			approach(springs.grab, held, grabPace, delta)
			approach(springs.throw, clamp(springs.grab.value, 0, 1), PACE.throw, delta)
		end

		local grab = clamp(springs.grab.value, 0, 1)
		local eased = table.clone(pose)
		eased.crouch = clamp(springs.crouch.value, 0, 1)
		eased.handDown = clamp(springs.down.value, 0, 1)
		eased.handLaid = clamp(springs.laid.value, 0, 1)
		eased.duck = clamp(springs.duck.value, 0, 1)
		eased.planted = clamp(springs.planted.value, 0, 1)
		eased.grab = grab
		-- (Times `grab`, so that the hand is never further on than the board is.)
		eased.grabReach = grab * ease((grab - REACH_FROM) / (1 - REACH_FROM))
		eased.grabThrow = clamp(springs.throw.value, 0, 1)
		return table.freeze(eased)
	end

	return table.freeze({ step = step, reset = settle })
end

return transitions
