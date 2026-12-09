-- Port of src/rider/camera.js: the chase camera.

local js = require(script.Parent.Parent.js)
local legs = require(script.Parent.legs)

local camera = {}

local smoothHeight = legs.smoothHeight

local MAX_STEP = 1 / 20
local CAMERA_RESPONSE = 4.6
local CAMERA_HEADING_RESPONSE = 3.4
local LANDING_HEADING_DAMPING = 0.58
-- Prediction balances the intentional follow lag at steady speed. When the
-- rider changes line or pace, the camera has real inertia to settle through.
local CHASE_DOWNHILL_PREDICTION = 0.22
local CHASE_ACROSS_PREDICTION = 0.065
local TRAVEL_ACROSS_LEAD = 0.8
local DOWNHILL_LOOK_AHEAD = 8
-- The 3D chase rig, in metres: where the camera sits and what it looks at.
local RIG_BEHIND = 6.2
local RIG_BEHIND_AIR = 2.3
local RIG_LEFT = 1.3
local RIG_UP = 2.55
local RIG_UP_AIR = 3.8
local RIG_CLEARANCE = 1
local RIG_DIP = 0.25
local LOOK_AHEAD = 15
local LOOK_AHEAD_AIR = 20
local LOOK_RIGHT = 3
local LOOK_INTO_TURN = 5.8
local LOOK_UP = 3.7
-- These are deliberately small. The camera should reveal the rider's pressure
-- and line, not become another moving obstacle the player has to compensate for.
local TURN_SHOULDER_SHIFT = 0.96
local TURN_LOOK_SHIFT = 2.5
local SPEED_LOOK_AHEAD = 5.7
local SPEED_BEHIND = 1.15
local SPEED_FOV = 8.7
local AIR_FOV = 2.8
local ACTION_FOV = 3.1
local ACTION_LOOK_AHEAD = 2.9
local ACTION_BEHIND = 0.92
local ACTION_LIFT = 0.42
-- Seconds the rig takes to settle onto a new height.
local RIG_SETTLE = 0.35

local clamp = js.clamp
local isFinite = js.isFinite
local orDefault = js.orDefault
local sign = js.sign
local max = js.max
local abs, sin, cos, exp = math.abs, math.sin, math.cos, math.exp

-- finiteOr(value, fallback = 0)
local function finiteOr(value: any, fallback: any?): any
	if isFinite(value) then
		return value
	end
	if fallback == nil then
		return 0
	end
	return fallback
end

local function normalizeAngle(angle: number): number
	return math.atan2(sin(angle), cos(angle))
end

local function freezeCamera(position, roll: number, zoom: number, dip: number, fov: number,
	framing: number, action: number, travelHeading: any)
	return table.freeze({
		action = action,
		dip = dip,
		fov = fov,
		framing = framing,
		position = table.freeze(position),
		roll = roll,
		travelHeading = if isFinite(travelHeading) then travelHeading else nil,
		zoom = zoom,
	})
end

function camera.createCameraState(given: { [string]: any }?)
	local overrides = given or {}
	local position = js.orNil(overrides.position, {})

	return freezeCamera(
		{
			across = finiteOr(position.across),
			downhill = finiteOr(position.downhill),
		},
		finiteOr(overrides.roll),
		finiteOr(overrides.zoom, 1),
		finiteOr(overrides.dip),
		clamp(finiteOr(overrides.fov, 60), 58, 74),
		clamp(finiteOr(overrides.framing), -1, 1),
		clamp(finiteOr(overrides.action), 0, 1),
		if isFinite(overrides.travelHeading) then overrides.travelHeading else nil
	)
end

-- Follow the rider. Given `terrain` ({ height(across, downhill) }) the camera also
-- carries `rig`: where the 3D chase camera sits and what it looks at, in the
-- JavaScript scene's axes (z is minus downhill). Its heights hang off the hill's
-- smooth line under the rider and ease toward where they belong, so ripples under
-- the camera never reach the picture.
function camera.stepCamera(from, rider, deltaSeconds: number?, terrain: { height: (number, number) -> number }?)
	local delta = clamp(finiteOr(deltaSeconds), 0, MAX_STEP)
	local blend = 1 - exp(-CAMERA_RESPONSE * delta)
	local heading = finiteOr(rider.heading)
	local speed = max(0, finiteOr(rider.speed))
	-- Twenty metres per second is the settled cruising frame. Below it the view
	-- stays composed; past it, the camera gradually opens for the shorter time
	-- the player has to read a line.
	local speedResponse = clamp((speed - 20) / 14, 0, 1)
	local edge = clamp(finiteOr(rider.edge, rider.lean), -1, 1)
	local turnRate = clamp(finiteOr(rider.turnRate) / 1.8, -1, 1)
	local velocity = rider.velocity
	local riderPosition = rider.position
	local acrossVelocity = finiteOr(velocity and velocity.across)
	local downhillVelocity = finiteOr(velocity and velocity.downhill)
	local hasTravelVelocity = isFinite(velocity and velocity.across) or isFinite(velocity and velocity.downhill)
	local lateralVelocity = acrossVelocity / max(speed, 1)
	-- The board can be flicked far away from the line. The camera follows the
	-- travel vector, which is what a rider naturally looks down when judging snow.
	local travelHeading = if js.hypot(acrossVelocity, downhillVelocity) > 0.2
		then math.atan2(acrossVelocity, downhillVelocity)
		else heading
	-- The board can legitimately redirect a rider on touchdown. The camera watches
	-- that new line arrive rather than inheriting its one-frame velocity change.
	local landing = clamp(max(finiteOr(rider.landingImpact) / 12, finiteOr(rider.stumble) / 0.55), 0, 1)
	local previousTravelHeading = if isFinite(from.travelHeading) then from.travelHeading else travelHeading
	local headingBlend = 1 - exp(-CAMERA_HEADING_RESPONSE * (1 - landing * LANDING_HEADING_DAMPING) * delta)
	local cameraTravelHeading = normalizeAngle(previousTravelHeading
		+ normalizeAngle(travelHeading - previousTravelHeading) * headingBlend)
	-- The edge is the clearest signal. Turn rate and cross-slope movement add a
	-- little anticipation without letting a board flick drag the whole view away.
	local turn = clamp(edge * 0.72 + turnRate * 0.45 + lateralVelocity * 0.22, -1, 1)
	local airborne = clamp(finiteOr(rider.air) / 2, 0, 1)
	local slash = clamp(finiteOr(rider.slash), 0, 1)
	local tweak = clamp(finiteOr(rider.tweak), -1, 1)
	local steer = clamp(finiteOr(rider.steer), -1, 1)
	local verticalVelocity = clamp(finiteOr(rider.verticalVelocity) / 6, -1, 1)
	local gForce = clamp(finiteOr(rider.gForce) / 1.6, 0, 1)
	-- A board slash and an air tweak are quick rider actions. Let them nudge the
	-- composition, but filter the signal heavily enough that rapid arrow taps do
	-- not jiggle the horizon. The turn itself remains the dominant camera cue.
	local actionDirection = sign(orDefault(orDefault(orDefault(steer, tweak), turn), 1))
	local wantedFraming = clamp(turn + actionDirection * slash * 0.28 + tweak * airborne * 0.22, -1, 1)
	local wantedAction = clamp(
		abs(turn) * 0.52 + slash * 0.55 + abs(tweak) * airborne * 0.3
			+ max(0, verticalVelocity) * airborne * 0.54 + gForce * 0.17
			+ clamp(finiteOr(rider.landingImpact) / 12, 0, 1) * 0.32,
		0,
		1
	)
	local targetAcross = finiteOr(riderPosition and riderPosition.across)
		+ sin(cameraTravelHeading) * TRAVEL_ACROSS_LEAD
		+ acrossVelocity * CHASE_ACROSS_PREDICTION
	local targetDownhill = finiteOr(riderPosition and riderPosition.downhill) + DOWNHILL_LOOK_AHEAD
		+ downhillVelocity * CHASE_DOWNHILL_PREDICTION

	local eased = freezeCamera(
		{
			across = from.position.across + (targetAcross - from.position.across) * blend,
			downhill = from.position.downhill
				+ (targetDownhill + clamp(finiteOr(rider.air), 0, 2) * 1.5 - from.position.downhill) * blend,
		},
		finiteOr(from.roll)
			+ (clamp(edge * (0.03 + speedResponse * 0.043) + turnRate * 0.011
				+ sign(orDefault(orDefault(turn, edge), 1)) * gForce * 0.008 + lateralVelocity * 0.012,
				-0.08, 0.08) - finiteOr(from.roll))
				* (1 - exp(-2.9 * delta)),
		finiteOr(from.zoom, 1)
			+ (1 - clamp(finiteOr(rider.speed) / 34, 0, 1) * 0.14 - finiteOr(from.zoom, 1)) * (1 - exp(-2 * delta)),
		finiteOr(from.dip)
			+ (clamp(finiteOr(rider.landingImpact) / 9, 0, 1) - finiteOr(from.dip)) * (1 - exp(-8 * delta)),
		finiteOr(from.fov, 60)
			+ (60 + speedResponse * SPEED_FOV + airborne * AIR_FOV
				+ finiteOr(from.action) * ACTION_FOV - finiteOr(from.fov, 60))
				* (1 - exp(-2.4 * delta)),
		finiteOr(from.framing) + (wantedFraming - finiteOr(from.framing)) * (1 - exp(-3.35 * delta)),
		finiteOr(from.action) + (wantedAction - finiteOr(from.action)) * (1 - exp(-3.3 * delta)),
		cameraTravelHeading
	)
	if not terrain or type(terrain.height) ~= "function" then
		return eased
	end

	local across = finiteOr(riderPosition and riderPosition.across)
	local downhill = finiteOr(riderPosition and riderPosition.downhill)
	local heightAt = terrain.height
	local line = smoothHeight(heightAt, across, downhill)
	-- Sit just to the outside of a turn. This keeps the rider visible while it
	-- opens the sightline through the arc rather than hiding the exit behind them.
	local framing = clamp(finiteOr(eased.framing), -1, 1)
	local action = clamp(finiteOr(eased.action), 0, 1)
	local cameraAcross = eased.position.across - RIG_LEFT - framing * TURN_SHOULDER_SHIFT
	-- The anchor has been eased above. Taking the look lead back out here means
	-- it normally sits at the rider, yet keeps a little honest momentum whenever
	-- the rider speeds up, brakes, or crosses the fall line.
	local chaseDownhill = if hasTravelVelocity then eased.position.downhill - DOWNHILL_LOOK_AHEAD else downhill
	local cameraDownhill = chaseDownhill
		- RIG_BEHIND - airborne * RIG_BEHIND_AIR
		- speedResponse * SPEED_BEHIND - action * ACTION_BEHIND
	local lookAcross = across + LOOK_RIGHT + sin(cameraTravelHeading) * LOOK_INTO_TURN
		+ framing * TURN_LOOK_SHIFT
	local lookDownhill = downhill + LOOK_AHEAD + speedResponse * SPEED_LOOK_AHEAD
		+ airborne * LOOK_AHEAD_AIR + action * ACTION_LOOK_AHEAD
	local body = finiteOr(rider.worldHeight, line + finiteOr(rider.air))
	-- Wanted heights above the hill's line under the rider.
	local wantRise = max(
		smoothHeight(heightAt, cameraAcross, cameraDownhill) + RIG_UP,
		body + airborne * RIG_UP_AIR
	) - line + action * ACTION_LIFT
	local wantLookRise = smoothHeight(heightAt, lookAcross, lookDownhill) + LOOK_UP - line
	local settle = 1 - exp(-delta / RIG_SETTLE)
	local rise = if isFinite(from.rise) then from.rise + (wantRise - from.rise) * settle else wantRise
	local lookRise = if isFinite(from.lookRise)
		then from.lookRise + (wantLookRise - from.lookRise) * settle
		else wantLookRise
	local height = max(
		line + rise - clamp(eased.dip, 0, 1) * RIG_DIP,
		terrain.height(cameraAcross, cameraDownhill) + RIG_CLEARANCE
	)
	-- Rise with a pop to keep the rider in frame, then lower the aim a touch on
	-- descent so the landing is still visible below the board.
	local lookHeight = line + lookRise + verticalVelocity * airborne * 0.28
		- clamp(eased.dip, 0, 1) * 0.08

	local rigged = table.clone(eased)
	rigged.height = height
	rigged.lookHeight = lookHeight
	rigged.lookRise = lookRise
	rigged.rig = table.freeze({
		position = table.freeze({ x = cameraAcross, y = height, z = -cameraDownhill }),
		target = table.freeze({ x = lookAcross, y = lookHeight, z = -lookDownhill }),
	})
	rigged.rise = rise
	return table.freeze(rigged)
end

return camera
