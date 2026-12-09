-- Port of src/rider/legs.js.
--
-- The rider's legs. The body aims for the hill's smooth line while the board
-- follows the true snow; legs with limited travel join the two.

local js = require(script.Parent.Parent.js)

local legs = {}

local GRAVITY = 9.81
local MAX_SUBSTEP = 1 / 120

-- Leg travel from the neutral stance, in metres: how far the legs fold and reach.
legs.LEG_COMPRESS = 0.42
legs.LEG_REACH = 0.45

-- Metres of fall line averaged into the smooth line. It matches the mountain's
-- main ripple, so that ripple cancels; shorter ones mostly cancel, rollers pass.
local SMOOTH_SPAN = 16.5
local SMOOTH_SAMPLES = 12
-- Before the legs run out of travel the body gives way and goes with the snow.
local CARRY_COMPRESS = 0.32
local CARRY_REACH = 0.38
-- In free fall, rising away from the line it aims for and this far above it:
-- the body has been thrown and the board has left the snow.
local THROWN_CLEAR = 0.25
-- The most upward speed, over the hill's own, that snow under folded legs hands
-- to the body: a kicker's ramp passes whole, a steep ripple face does not buck.
local CARRY_KICK = 3.5
local LEG_STIFFNESS = 9
local LEG_DAMPING = 0.7
-- A held crouch folds under a lip: this share of the kick never reaches the body.
local SOAK_KICK = 0.85
local AIR_LEG_SPEED = 2.5
-- Where the legs rest in the air: a little tucked.
legs.AIR_LEG_TUCK = -0.12

local LEG_COMPRESS = legs.LEG_COMPRESS
local LEG_REACH = legs.LEG_REACH
local clamp = js.clamp
local finiteOr = js.finiteOr

local function moveToward(value: number, target: number, distance: number): number
	return value + clamp(target - value, -distance, distance)
end

-- The hill's height with the ripples averaged out: the line the body rides.
function legs.smoothHeight(heightAt: (number, number) -> number, across: number, downhill: number): number
	local total = 0
	for sample = 0, SMOOTH_SAMPLES - 1 do
		total += heightAt(across, downhill + ((sample + 0.5) / SMOOTH_SAMPLES - 0.5) * SMOOTH_SPAN)
	end
	return total / SMOOTH_SAMPLES
end

-- Advance the body and legs by one step.
--
-- body:     { onSnow, ride, height, velocity, leg }. On snow `ride` is the body's
--           height above the smooth line; in the air `height` is its world height
--           and `leg` how far the legs are extended. `velocity` is vertical, world.
-- ground:   { snowFrom, snowTo, carryFrom, carryTo }: the snow and the smooth line
--           under the rider at the start and end of the step.
-- controls: { soak, airTarget }: how much of a lip's kick a held crouch soaks up
--           (0..1), and where the legs go in the air.
--
-- Returns the new legs plus `air` (board clearance), `load` (the snow's mean push
-- in g), `liftoff`, and `touchdown` when the board lands ({ closing }: how fast
-- the body met the hill's smooth line, in m/s).
function legs.stepLegs(body, ground, controls, deltaSeconds)
	controls = controls or {}
	local delta = math.max(0, finiteOr(deltaSeconds, 0))
	local soak = clamp(finiteOr(controls.soak, 0), 0, 1)
	local airTarget = clamp(finiteOr(controls.airTarget, legs.AIR_LEG_TUCK), -LEG_COMPRESS, LEG_REACH)
	local onSnow = js.truthy(body.onSnow)
	local velocity = finiteOr(body.velocity, 0)
	local leg = clamp(finiteOr(body.leg, 0), -LEG_COMPRESS, LEG_REACH)
	local height
	if onSnow then
		height = clamp(ground.carryFrom + finiteOr(body.ride, 0),
			ground.snowFrom - LEG_COMPRESS, ground.snowFrom + LEG_REACH)
	else
		height = finiteOr(body.height, ground.snowFrom)
	end
	local snow = ground.snowFrom
	local carry = ground.carryFrom
	local pushed = 0
	local liftoff = false
	local touchdown = nil

	local steps = if delta > 0 then math.max(1, math.ceil(delta / MAX_SUBSTEP - 1e-9)) else 0
	local step = if steps > 0 then delta / steps else 0
	local snowRate = if delta > 0 then (ground.snowTo - ground.snowFrom) / delta else 0
	local carryRate = if delta > 0 then (ground.carryTo - ground.carryFrom) / delta else 0
	local function carried(rate: number): number
		return math.min(rate, carryRate + CARRY_KICK)
	end
	local function aimAt(snowHeight: number, carryHeight: number): number
		return clamp(carryHeight, snowHeight - CARRY_COMPRESS, snowHeight + CARRY_REACH)
	end

	for index = 0, steps - 1 do
		local aimFrom = aimAt(snow, carry)
		local progress = (index + 1) / steps
		snow = ground.snowFrom + (ground.snowTo - ground.snowFrom) * progress
		carry = ground.carryFrom + (ground.carryTo - ground.carryFrom) * progress

		if onSnow then
			local aim = aimAt(snow, carry)
			local aimRate = carried((aim - aimFrom) / step)
			local acceleration = LEG_STIFFNESS ^ 2 * (aimFrom - height)
				+ 2 * LEG_DAMPING * LEG_STIFFNESS * (aimRate - velocity)
			-- Legs push; they cannot pull the body down.
			local falling = acceleration <= -GRAVITY
			acceleration = math.max(acceleration, -GRAVITY)
			velocity += acceleration * step
			height += velocity * step
			local push = acceleration + GRAVITY
			if height - snow < -LEG_COMPRESS then
				local before = velocity
				height = snow - LEG_COMPRESS
				velocity = math.max(velocity, carried(snowRate))
				push += (velocity - before) / step
			end
			pushed += math.max(0, push) / GRAVITY
			local thrown = falling and velocity > aimRate and height - aim > THROWN_CLEAR
			if height - snow > LEG_REACH or thrown then
				onSnow = false
				liftoff = true
				leg = clamp(height - snow, -LEG_COMPRESS, LEG_REACH)
				if velocity > carryRate then
					velocity = carryRate + (velocity - carryRate) * (1 - SOAK_KICK * soak)
				end
			end
		else
			velocity -= GRAVITY * step
			height += velocity * step
			leg = moveToward(leg, airTarget, AIR_LEG_SPEED * step)
			local bottomed = height - snow < -LEG_COMPRESS
			-- A crest that brushes the board while the body still rises is not a landing.
			if bottomed or (height - leg <= snow and velocity <= carryRate) then
				onSnow = true
				if touchdown == nil then
					touchdown = { closing = math.max(0, carryRate - velocity) }
				end
				if bottomed then
					height = snow - LEG_COMPRESS
					velocity = math.max(velocity, carried(snowRate))
				end
			end
		end
	end

	local load
	if steps > 0 then
		load = pushed / steps
	else
		load = if onSnow then 1 else 0
	end

	return {
		air = if onSnow then 0 else math.max(0, height - leg - snow),
		height = height,
		leg = if onSnow then clamp(height - snow, -LEG_COMPRESS, LEG_REACH) else leg,
		liftoff = liftoff,
		load = load,
		onSnow = onSnow,
		ride = height - carry,
		touchdown = touchdown,
		velocity = velocity,
	}
end

return legs
