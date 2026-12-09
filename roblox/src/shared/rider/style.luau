-- Port of src/rider/style.js: where the hands go, and the small moves the rider
-- makes unprompted.

local js = require(script.Parent.Parent.js)
local rig = require(script.Parent.rig)

local style = {}

local REST_ARMS = rig.REST_ARMS
local SHOULDER_SPAN = rig.SHOULDER_SPAN
local clamp = js.clamp
local orNil = js.orNil
local max = js.max
local sin, cos, pi = math.sin, math.cos, math.pi

-- One smooth rise and fall over 0..1.
local function swell(progress: number): number
	return sin(pi * clamp(progress, 0, 1)) ^ 2
end

-- Where the hands go, as offsets from each shoulder (x toward the toes, y up,
-- out away from the body), lead hand first. Everything is optional; with nothing
-- passed the arms hang loose.
--
-- `float`, `sway` and `swing` are how far the arms currently trail the body:
-- metres up, lean still to catch up, and radians turned about the spine.
function style.armTargets(options: { [string]: any }?)
	local given = options or {}
	local airborne = orNil(given.airborne, 0)
	local airOpen = orNil(given.airOpen, 0)
	local airStyle = orNil(given.airStyle, 0)
	local collapse = orNil(given.collapse, 0)
	local crouch = orNil(given.crouch, 0.3)
	local drift = orNil(given.drift, 0)
	local elapsed = orNil(given.elapsed, 0)
	local float = orNil(given.float, 0)
	local leadExtra = given.lead
	local lift = orNil(given.lift, 0)
	local speed = orNil(given.speed, 0)
	local stumble = orNil(given.stumble, 0)
	local sway = orNil(given.sway, 0)
	local swing = orNil(given.swing, 0)
	local switchRiding = orNil(given.switchRiding, false)
	local tilt = orNil(given.tilt, 0)
	local trailExtra = given.trail

	-- `lead` is whichever hand is going first: the other one when riding switch.
	-- `tilt` is positive toward the toes whichever way the rider is going.
	local lead = { x = REST_ARMS[1].x, y = REST_ARMS[1].y, out = REST_ARMS[1].out }
	local trail = { x = REST_ARMS[2].x, y = REST_ARMS[2].y, out = REST_ARMS[2].out }
	local low = max(0, crouch - 0.3)
	local toe = max(0, tilt)
	local heel = max(0, -tilt)
	-- Tucked in the air the hands stay down by the knees instead of rising with them.
	local lifted = low * (1 - airborne * 0.7)
	for _, arm in { lead, trail } do
		-- Getting low brings the hands forward and up off the knees; sitting back on
		-- the heels brings them forward for balance; in the air they open a little.
		arm.x += lifted * 0.16 + heel * 0.22 - sway * 0.3
		arm.y += lifted * 0.18 + airborne * 0.12 + airOpen * 0.08 + lift * 0.1 + collapse * 0.3
		arm.out += lifted * 0.07 + airborne * 0.07 + airOpen * 0.1 - speed * 0.03 + collapse * 0.3
	end
	lead.y += float
	trail.y += float * 0.85
	-- Toe side: the back hand reaches down for the snow and the front one rises.
	trail.x += toe * 0.12 - speed * 0.06
	trail.y -= toe * 0.2 + heel * 0.05
	trail.out += toe * 0.1 + heel * 0.12
	lead.x += airborne * 0.1
	lead.y += toe * 0.12 + heel * 0.08
	trail.x -= airborne * 0.08
	lead.out += toe * 0.08
	-- Styling an air: front hand points down the line, back hand trails high.
	lead.x += airStyle * 0.12
	lead.y -= airStyle * 0.06
	trail.x -= airStyle * 0.12
	trail.y += airStyle * 0.12
	trail.out += airStyle * 0.08
	-- Never perfectly still.
	lead.x += drift * 0.012
	lead.y += drift * 0.02
	trail.y -= drift * 0.016
	-- Catching balance: both arms fly up and out, a beat apart.
	lead.x -= stumble * 0.05
	lead.y += stumble * (0.3 + sin(elapsed * 13) * 0.1)
	lead.out += stumble * 0.22
	trail.x -= stumble * 0.12
	trail.y += stumble * (0.24 + sin(elapsed * 13 + 2.1) * 0.1)
	trail.out += stumble * 0.26
	for _, pair in { { lead, leadExtra }, { trail, trailExtra } } do
		local arm, extra = pair[1], pair[2]
		if extra then
			arm.x += orNil(extra.x, 0)
			arm.y += orNil(extra.y, 0)
			arm.out += orNil(extra.out, 0)
		end
	end
	if js.truthy(swing) then
		-- Both arms turn together about the spine, the way a positive board yaw turns.
		local turnCos = cos(swing)
		local turnSin = sin(swing)
		local sides = if switchRiding then { { lead, 1 }, { trail, -1 } } else { { lead, -1 }, { trail, 1 } }
		for _, pair in sides do
			local arm, side = pair[1], pair[2]
			local across = side * (SHOULDER_SPAN + arm.out)
			local x = arm.x * turnCos - across * turnSin
			arm.out = side * (arm.x * turnSin + across * turnCos) - SHOULDER_SPAN
			arm.x = x
		end
	end
	table.freeze(lead)
	table.freeze(trail)
	return table.freeze(if switchRiding then { trail, lead } else { lead, trail })
end

-- Small moves the rider makes unprompted on a quiet straight. Each lasts
-- `seconds` and returns what it adds to the pose at `progress` 0..1. None of
-- them reach the physics: the board's real line never changes.
style.FLOURISHES = table.freeze({
	-- A loose left-right wiggle of the board under still shoulders.
	shimmy = table.freeze({
		seconds = 0.9,
		at = function(progress: number)
			local wave = sin(2 * pi * progress) * sin(pi * progress)
			return { styleYaw = wave * 0.22, styleRoll = wave * 0.06, crouch = swell(progress) * 0.03 }
		end,
	}),
	-- Sink into the knees and bounce back out.
	pump = table.freeze({
		seconds = 0.85,
		at = function(progress: number)
			local rebound = swell((progress - 0.5) / 0.5)
			return { crouch = swell(progress / 0.62) * 0.13 - rebound * 0.05, stylePitch = rebound * 0.04 }
		end,
	}),
	-- Rock back onto the tail and float the nose for a moment.
	press = table.freeze({
		seconds = 0.95,
		at = function(progress: number)
			local hold = swell(progress)
			return { stylePitch = hold * 0.09, foreAft = -hold * 0.5, spineSide = hold * 0.09, crouch = hold * 0.05 }
		end,
	}),
	-- Dip a shoulder and trail the back hand toward the snow.
	reach = table.freeze({
		seconds = 1.2,
		at = function(progress: number)
			local hold = swell(progress)
			return { crouch = hold * 0.1, spineSide = hold * 0.1, headLook = hold * 0.12,
				trail = { x = -hold * 0.1, y = -hold * 0.17, out = hold * 0.1 } }
		end,
	}),
})

local FLOURISH_ORDER = table.freeze({ "shimmy", "pump", "reach", "press", "pump", "shimmy", "press", "reach" })

function style.flourishAfter(count: number): string
	return FLOURISH_ORDER[count % #FLOURISH_ORDER + 1]
end

-- Seconds of quiet riding before move number `count`: uneven, but repeatable.
function style.flourishGap(count: number): number
	local noise = sin(count * 127.1 + 311.7) * 43758.5453
	return 2.2 + (noise - math.floor(noise)) * 2.1
end

return style
