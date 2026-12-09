-- Port of src/rider/physics.js. Names, constants and the order of the arithmetic
-- follow the JavaScript line for line, so the two can be read side by side.
-- States are frozen tables with the JavaScript's field names; a field the
-- JavaScript sets to null is simply absent here.

local js = require(script.Parent.Parent.js)
local landing = require(script.Parent.landing)
local legsRules = require(script.Parent.legs)

local physics = {}

local MIN_SPEED = 12
local MAX_SPEED = 34
local SPEED_RAMP_DISTANCE = 1200
local SPEED_GAIN = 10
local GRADE_GAIN = 0.12
local MAX_STEP = 1 / 20
local EARTH_GRAVITY = 9.81
local DEFAULT_SLOPE_GRADE = 0.34
local CRASH_RECOVERY = 2
local CROUCH_HEIGHT = 0.45
local CROUCH_TRAVEL_TIME = 0.15
local PRELOAD_FILL_TIME = 0.5
local PRELOAD_DRAIN_TIME = 0.15
local PRELOAD_HOLD_TIME = 1
local LATE_POP_WINDOW = 0.08
local POP_MIN = 4
local POP_MAX = 6.4
-- A hop is matched to the hill's line this far through its flight: 0.5 would give
-- every hop the same height, 1 the same airtime.
local POP_AIM = 0.7
-- An air the rider did not pop only counts as one after this long; until then the
-- legs hold still so a float over a dip comes straight back down.
local AIR_COMMIT = 0.25
-- Seconds before touchdown in which a released board eases round to a clean line.
local SPOT_WINDOW = 0.4
local SPOT_RATE = 10
-- `compression` follows the legs no faster than this, per second.
local COMPRESSION_RATE = 12
local GRIP_LOAD_MIN = 0.6
local GRIP_LOAD_MAX = 1.6
-- The legs take a touchdown up to this hard (m/s) for free: no speed lost and
-- nothing on the impact meter. Past it each further m/s costs this much speed,
-- times the surface's drag.
local LANDING_FREE = 4.5
local LANDING_FRICTION = 0.08
-- landingImpact per m/s of touchdown speed.
local LANDING_IMPACT_SCALE = 2.5
-- Leg offset, in metres, with the board pulled up for a grab.
local AIR_LEG_GRAB = -0.3
-- How fast a carve key turns the board in the air, rad/s.
local AIR_CARVE_YAW = 0.35
-- The board slides back into line this fast (rad/s): normally, and in a stumble.
local BOARD_RETURN = 9.2
local STUMBLE_RETURN = 3.2
-- Spin left at touchdown keeps turning the board while it dies away.
local SLIDE_SPIN_SHARE = 0.5
-- A crouched slide swings the board out this far (rad) straight away, and only
-- brings it on round to switch once it has been held this long (s).
local BUTTER_ANGLE = 1.15
local BUTTER_SWITCH_HOLD = 1.8
-- The spin a carve held into a pop throws, as a share of what a spin key throws:
-- half, so A or D gives a 180 where an arrow gives a 360.
local CARVE_SPIN_SHARE = 0.5
-- How far a heel-side skid swings the board, as a share of a toe-side one.
local HEEL_SKID_SHARE = 0.84
local SLIDE_SPIN_DECAY = 8
-- Seconds before touchdown at which the legs reach for the snow.
local LANDING_GEAR_TIME = 0.28

local SURFACE_PROFILES = {
	groomed = { baseGrip = 1, drag = 1, edgeGrip = 1, skid = 1 },
	ice = { baseGrip = 0.16, drag = 0.45, edgeGrip = 0.25, skid = 0.7 },
	powder = { baseGrip = 0.7, drag = 1.85, edgeGrip = 0.76, skid = 1.12 },
	slush = { baseGrip = 0.85, drag = 1.8, edgeGrip = 0.74, skid = 1.35 },
	chop = { baseGrip = 0.82, drag = 1.3, edgeGrip = 0.82, skid = 1.2 },
	rail = { baseGrip = 0.02, drag = 0.3, edgeGrip = 0.02, skid = 0.3 },
}

local TERRAIN_PROFILES = {
	groomed = { amplitude = 0.055, roughness = 0.2 },
	ice = { amplitude = 0.012, roughness = 0.07 },
	powder = { amplitude = 0.34, roughness = 0.95 },
	slush = { amplitude = 0.14, roughness = 0.55 },
	chop = { amplitude = 0.24, roughness = 0.9 },
	rail = { amplitude = 0, roughness = 0 },
}

local CLEAN_LANDING_ANGLE = landing.CLEAN_LANDING_ANGLE
local CRASH_LANDING_ANGLE = landing.CRASH_LANDING_ANGLE
local SOFT_TOUCH = landing.SOFT_TOUCH
local STUMBLE_TIME = landing.STUMBLE_TIME
local landingVerdict = landing.landingVerdict
local AIR_LEG_TUCK = legsRules.AIR_LEG_TUCK
local LEG_COMPRESS = legsRules.LEG_COMPRESS
local LEG_REACH = legsRules.LEG_REACH
local smoothHeight = legsRules.smoothHeight
local stepLegs = legsRules.stepLegs

local clamp = js.clamp
local finiteOr = js.finiteOr
local isFinite = js.isFinite
local orDefault = js.orDefault
local sign = js.sign
local truthy = js.truthy
local abs, atan2, cos, exp, sin, sqrt = math.abs, math.atan2, math.cos, math.exp, math.sin, math.sqrt
local PI = math.pi

local function hypot(a: number, b: number): number
	return sqrt(a * a + b * b)
end

local function runProgress(downhill: any): number
	return clamp(math.max(0, finiteOr(downhill, 0)) / SPEED_RAMP_DISTANCE, 0, 1)
end

function physics.riderSpeedRangeAt(downhill: any)
	local gain = runProgress(downhill) * SPEED_GAIN
	return table.freeze({ min = MIN_SPEED + gain, max = MAX_SPEED + gain })
end

function physics.baseSlopeHeightAt(downhill: any): number
	local d = finiteOr(downhill, 0)
	local progressed = clamp(d, 0, SPEED_RAMP_DISTANCE)
	local extraDrop = GRADE_GAIN * (progressed ^ 2 / (2 * SPEED_RAMP_DISTANCE) + math.max(0, d - SPEED_RAMP_DISTANCE))
	return -0.36 * d - extraDrop
		+ (0.2 / 0.024) * (cos(d * 0.024 - 0.3) - cos(-0.3))
		+ (0.03 / 0.061) * (cos(d * 0.061) - 1)
end
local baseSlopeHeightAt = physics.baseSlopeHeightAt

local function normalizeAngle(angle: number): number
	return atan2(sin(angle), cos(angle))
end

local function blend(response: number, delta: number): number
	return 1 - exp(-response * delta)
end

local function moveToward(value: number, target: number, distance: number): number
	return value + clamp(target - value, -distance, distance)
end

local function terrainWave(across: number, downhill: number): number
	return sin(downhill * 0.38 + across * 0.17) * 0.45
		+ sin(downhill * 1.07 - across * 0.42 + 0.8) * 0.3
		+ sin(downhill * 2.31 + across * 0.77 + 1.7) * 0.15
		+ sin(downhill * 0.11 + across * 1.6) * 0.1
end

function physics.sampleSnowTerrain(position: any, surface: string?)
	position = position or {}
	local across = finiteOr(position.across, 0)
	local downhill = finiteOr(position.downhill, 0)
	local profile = TERRAIN_PROFILES[if surface == nil then "groomed" else surface] or TERRAIN_PROFILES.groomed
	local amplitude = profile.amplitude
	local spacing = 0.08
	local height = terrainWave(across, downhill) * amplitude
	local slope = (terrainWave(across, downhill + spacing) * amplitude
		- terrainWave(across, downhill - spacing) * amplitude) / (spacing * 2)
	local roll = (terrainWave(across + spacing, downhill) * amplitude
		- terrainWave(across - spacing, downhill) * amplitude) / (spacing * 2)

	return table.freeze({
		height = height,
		roll = roll,
		roughness = profile.roughness * (0.65 + clamp((abs(slope) + abs(roll)) * 0.9, 0, 0.35)),
		slope = slope,
	})
end
local sampleSnowTerrain = physics.sampleSnowTerrain

-- Every caller hands over tables it has just built, so they are frozen in place.
local function freezeState(state)
	if not table.isfrozen(state.position) then
		table.freeze(state.position)
	end
	if not table.isfrozen(state.velocity) then
		table.freeze(state.velocity)
	end
	return table.freeze(state)
end

local function velocityFromHeading(speed: number, heading: number)
	return { across = sin(heading) * speed, downhill = cos(heading) * speed }
end

local function slopeHeight(position, surface: string): number
	return baseSlopeHeightAt(position.downhill) + sampleSnowTerrain(position, surface).height
end

-- The snow as a function of place: the mountain's, when the caller supplies one.
local function heightOver(surface: string, environment)
	local supplied = environment.surfaceHeight
	if type(supplied) == "function" then
		return function(across: number, downhill: number): number
			return supplied(across, downhill, surface)
		end
	end
	return function(across: number, downhill: number): number
		return slopeHeight({ across = across, downhill = downhill }, surface)
	end
end

local function sampleSlopeGrade(downhill: number): number
	return 0.36 + GRADE_GAIN * runProgress(downhill)
		+ sin(downhill * 0.024 - 0.3) * 0.2
		+ sin(downhill * 0.061) * 0.03
end

function physics.createRiderState(overrides: any)
	overrides = overrides or {}
	local position = overrides.position or {}
	local requestedHeading = finiteOr(overrides.heading, 0)
	local requestedSpeed = math.max(0, finiteOr(overrides.speed, 8))
	local suppliedVelocity = overrides.velocity
	local velocity
	if truthy(suppliedVelocity) then
		velocity = {
			across = finiteOr(suppliedVelocity.across, 0),
			downhill = finiteOr(suppliedVelocity.downhill, requestedSpeed),
		}
	else
		velocity = velocityFromHeading(requestedSpeed, requestedHeading)
	end
	local speed = hypot(velocity.across, velocity.downhill)
	local heading = if truthy(suppliedVelocity) then atan2(velocity.across, velocity.downhill) else requestedHeading
	local switchRiding = truthy(overrides.switchRiding)
	local turned = if switchRiding then PI else 0
	local boardYaw = finiteOr(overrides.boardYaw, heading + turned)
	local surface = if SURFACE_PROFILES[overrides.surface] then overrides.surface else "groomed"
	local terrain = sampleSnowTerrain(position, surface)
	local grounded
	if overrides.grounded == nil then
		grounded = finiteOr(overrides.air, 0) <= 0
	else
		grounded = truthy(overrides.grounded)
	end
	local across = finiteOr(position.across, 0)
	local downhill = finiteOr(position.downhill, 0)
	local edgeOrZero = if overrides.edge ~= nil then overrides.edge else 0
	local chargeOrZero = if overrides.popCharge ~= nil then overrides.popCharge else 0

	return freezeState({
		air = math.max(0, finiteOr(overrides.air, 0)),
		airtime = math.max(0, finiteOr(overrides.airtime, 0)),
		boardLightness = clamp(finiteOr(overrides.boardLightness, 0), 0, 1),
		boardOffset = finiteOr(overrides.boardOffset, normalizeAngle(boardYaw - heading - turned)),
		boardRotation = finiteOr(overrides.boardRotation, boardYaw),
		boardYaw = boardYaw,
		bodyHeave = finiteOr(overrides.bodyHeave, terrain.height),
		bumpImpact = clamp(finiteOr(overrides.bumpImpact, 0), 0, 1),
		butter = clamp(finiteOr(overrides.butter, 0), 0, 1),
		-- Seconds the current crouched slide has been held.
		butterHold = math.max(0, finiteOr(overrides.butterHold, 0)),
		carveQuality = clamp(finiteOr(overrides.carveQuality, 0), 0, 1),
		chatter = clamp(finiteOr(overrides.chatter, 0), 0, 1),
		compression = clamp(finiteOr(overrides.compression, 0), 0, 1),
		crouchAmount = clamp(finiteOr(overrides.crouchAmount, 0), 0, 1),
		crouchHeld = truthy(overrides.crouchHeld),
		crouchPressedAge = math.max(0, finiteOr(overrides.crouchPressedAge, 10)),
		crashed = truthy(overrides.crashed),
		crashReason = overrides.crashReason,
		-- Kept from the instant of impact so the visual crash can tell a slow spill
		-- from a high-speed edge catch after the rider has already scrubbed speed.
		crashSpeed = math.max(0, finiteOr(overrides.crashSpeed, 0)),
		-- Rotation carried by the actual impact, then bled off by snow contact.
		crashAngularVelocity = finiteOr(overrides.crashAngularVelocity, 0),
		crashSpin = finiteOr(overrides.crashSpin, 0),
		crashTimer = math.max(0, finiteOr(overrides.crashTimer, 0)),
		edge = clamp(finiteOr(overrides.edge, 0), -1, 1),
		elapsed = math.max(0, finiteOr(overrides.elapsed, 0)),
		flickBrake = math.max(0, finiteOr(overrides.flickBrake, 0)),
		flickRecovery = math.max(0, finiteOr(overrides.flickRecovery, 0)),
		frontEdge = clamp(finiteOr(overrides.frontEdge, edgeOrZero), -1, 1),
		frontFootPressure = clamp(finiteOr(overrides.frontFootPressure, 0.58), 0, 1),
		gForce = math.max(0, finiteOr(overrides.gForce, 0)),
		gripLoad = clamp(finiteOr(overrides.gripLoad, 1), GRIP_LOAD_MIN, GRIP_LOAD_MAX),
		grounded = grounded,
		heading = heading,
		-- Vertical speed of the hill under a grounded rider; absent until the body has
		-- ridden a step, which tells the physics to start it moving with the hill.
		hillRate = if isFinite(overrides.hillRate) then overrides.hillRate else nil,
		impactMeter = clamp(finiteOr(overrides.impactMeter, 0), 0, 100),
		landingImpact = math.max(0, finiteOr(overrides.landingImpact, 0)),
		-- Brief board-led drift after an air tweak touches down.
		landingDrift = math.max(0, finiteOr(overrides.landingDrift, 0)),
		lean = clamp(finiteOr(overrides.lean, edgeOrZero), -1, 1),
		-- Legs: 0 is the neutral stance, negative compressed, positive extended.
		legOffset = clamp(finiteOr(overrides.legOffset, 0), -LEG_COMPRESS, LEG_REACH),
		-- The snow's push on the board in g: 1 riding steady, 0 weightless.
		load = math.max(0, finiteOr(overrides.load, if grounded then 1 else 0)),
		noseFloat = clamp(finiteOr(overrides.noseFloat, 0), 0, 1),
		popCharge = clamp(finiteOr(overrides.preload, chargeOrZero), 0, 1),
		popArcVelocity = math.max(0, finiteOr(overrides.popArcVelocity, 0)),
		popElapsed = math.max(0, finiteOr(overrides.popElapsed, 0)),
		popped = truthy(overrides.popped),
		position = { across = across, downhill = downhill },
		pressAmount = clamp(finiteOr(overrides.pressAmount, 0), -1, 1),
		preload = clamp(finiteOr(overrides.preload, chargeOrZero), 0, 1),
		preloadReleaseAge = math.max(0, finiteOr(overrides.preloadReleaseAge, PRELOAD_HOLD_TIME + 1)),
		rearEdge = clamp(finiteOr(overrides.rearEdge, edgeOrZero), -1, 1),
		-- Body height above the hill's smooth line while on the snow.
		ride = finiteOr(overrides.ride, 0),
		skid = clamp(finiteOr(overrides.skid, 0), 0, 1),
		slash = clamp(finiteOr(overrides.slash, 0), 0, 1),
		-- Board turn rate carried out of a landing, rad/s.
		slideSpin = finiteOr(overrides.slideSpin, 0),
		slipAngle = finiteOr(overrides.slipAngle, normalizeAngle(boardYaw - heading)),
		slopeGrade = clamp(finiteOr(overrides.slopeGrade, DEFAULT_SLOPE_GRADE), 0, 0.78),
		speed = speed,
		spinVelocity = finiteOr(overrides.spinVelocity, 0),
		angularMomentum = finiteOr(overrides.angularMomentum, finiteOr(overrides.spinVelocity, 0) * 1),
		stanceHeight = clamp(finiteOr(overrides.stanceHeight,
			1 - clamp(finiteOr(overrides.crouchAmount, 0), 0, 1) * (1 - CROUCH_HEIGHT)), 0, 1),
		stance = if overrides.stance == "goofy" then "goofy" else "regular",
		steer = clamp(finiteOr(overrides.steer, 0), -1, 1),
		steerHold = math.max(0, finiteOr(overrides.steerHold, 0)),
		-- Seconds left of the stumble a sketchy landing causes.
		stumble = math.max(0, finiteOr(overrides.stumble, 0)),
		surface = surface,
		switchRiding = switchRiding,
		-- How far off the travel line the board already was when it left the snow.
		takeoffSlip = clamp(finiteOr(overrides.takeoffSlip, 0), 0, PI / 2),
		turnRate = finiteOr(overrides.turnRate, 0),
		tweak = clamp(finiteOr(overrides.tweak, 0), -1, 1),
		terrainHeight = finiteOr(overrides.terrainHeight, terrain.height),
		terrainLaunchCooldown = math.max(0, finiteOr(overrides.terrainLaunchCooldown, 0)),
		terrainPitch = finiteOr(overrides.terrainPitch, terrain.slope),
		terrainRoll = finiteOr(overrides.terrainRoll, terrain.roll),
		torsoYaw = finiteOr(overrides.torsoYaw, heading + turned),
		torsoRotation = finiteOr(overrides.torsoRotation, heading + turned),
		velocity = velocity,
		verticalVelocity = finiteOr(overrides.verticalVelocity, 0),
		worldHeight = finiteOr(overrides.worldHeight,
			slopeHeight({ across = across, downhill = downhill }, surface) + math.max(0, finiteOr(overrides.air, 0))),
		worldVerticalVelocity = finiteOr(overrides.worldVerticalVelocity,
			finiteOr(overrides.verticalVelocity, 0)
				+ velocity.downhill * (terrain.slope - sampleSlopeGrade(downhill))
				+ velocity.across * terrain.roll),
		washout = clamp(finiteOr(overrides.washout, 0), 0, 1),
	})
end
local createRiderState = physics.createRiderState

function physics.crashRiderOnHazard(state, hazard: any)
	hazard = hazard or {}
	if state.crashed then
		return state
	end
	-- JavaScript: velocity.across || hazard.x - position.across || edge || 1
	local toward = if type(hazard.x) == "number" then hazard.x - state.position.across else 0 / 0
	local spin = sign(orDefault(orDefault(orDefault(state.velocity.across, toward), state.edge), 1))
	local overrides = table.clone(state)
	overrides.air = 0
	overrides.angularMomentum = 0
	overrides.compression = 1
	overrides.crashed = true
	overrides.crashReason = "hazard"
	overrides.crashSpeed = state.speed
	overrides.crashAngularVelocity = spin * clamp(0.7 + state.speed * 0.075, 0.7, 3.4)
	overrides.crashSpin = spin
	overrides.crashTimer = CRASH_RECOVERY
	overrides.grounded = true
	overrides.hillRate = nil
	overrides.legOffset = 0
	overrides.load = 1
	overrides.popArcVelocity = 0
	overrides.popElapsed = 0
	overrides.popped = false
	overrides.ride = 0
	overrides.slideSpin = 0
	overrides.stumble = 0
	overrides.takeoffSlip = 0
	overrides.velocity = {
		across = state.velocity.across * 0.45,
		downhill = state.velocity.downhill * 0.45,
	}
	return createRiderState(overrides)
end

local function stepCrashedRider(state, delta: number, slopeGrade: number, surface: string, environment)
	-- Roblox only, and not in the JavaScript: a game that lets the rider go as a
	-- body gives its own rules for the fall as `environment.fall` (see fall.luau),
	-- which say how the body slides, how long it is down, and how it stands again.
	-- Without them this is the browser's fall, line for line.
	local fallen = if environment.fall then environment.fall(state, delta, slopeGrade, surface) else nil
	local slideFriction = if surface == "ice" then 0.5 elseif surface == "powder" then 3.4 else 1.9
	local damping = exp(-slideFriction * delta)
	local velocity = if fallen then fallen.velocity else {
		across = state.velocity.across * damping,
		downhill = state.velocity.downhill * damping + EARTH_GRAVITY * sin(slopeGrade) * delta,
	}
	local position = {
		across = state.position.across + velocity.across * delta,
		downhill = state.position.downhill + velocity.downhill * delta,
	}
	local terrain = sampleSnowTerrain(position, surface)
	local heightAt = heightOver(surface, environment)
	local snow = heightAt(position.across, position.downhill)
	local speed = hypot(velocity.across, velocity.downhill)
	local heading = atan2(velocity.across, velocity.downhill)
	local crashTimer = if fallen then fallen.crashTimer else math.max(0, state.crashTimer - delta)
	local recovered = crashTimer <= 0
	local crashAngularVelocity = if recovered
		then 0
		else state.crashAngularVelocity
			* exp(-(if surface == "powder" then 4.8 elseif surface == "ice" then 1.6 else 3.2) * delta)
	-- The board stays coupled to the rider through a slide and recovery. Once
	-- upright, ordinary steering brings it back under the line naturally.
	local boardYaw = if fallen and fallen.boardYaw then fallen.boardYaw else state.boardYaw

	local after = table.clone(state)
	after.air = 0
	after.airtime = 0
	after.boardRotation = state.boardRotation + normalizeAngle(boardYaw - state.boardYaw)
	after.boardYaw = boardYaw
	after.boardOffset = 0
	after.butter = state.butter * exp(-9 * delta)
	after.bumpImpact = state.bumpImpact * exp(-10 * delta)
	after.carveQuality = 0
	after.chatter = state.chatter * exp(-8 * delta)
	after.compression = state.compression * exp(-5 * delta)
	after.crashed = not recovered
	after.crashReason = if recovered then nil else state.crashReason
	after.crashSpeed = if recovered then 0 else state.crashSpeed
	after.crashAngularVelocity = crashAngularVelocity
	after.crashSpin = if recovered then 0 else state.crashSpin
	after.crashTimer = crashTimer
	after.edge = if recovered then 0 else state.edge * exp(-6 * delta)
	after.elapsed = state.elapsed + delta
	after.flickBrake = 0
	after.flickRecovery = 0
	after.gForce = 0
	after.gripLoad = 1
	after.grounded = true
	after.heading = heading
	after.hillRate = nil
	after.impactMeter = math.max(0, state.impactMeter - 25 * delta)
	after.landingImpact = state.landingImpact * exp(-3 * delta)
	after.landingDrift = 0
	after.lean = if recovered then 0 else state.lean * exp(-4 * delta)
	after.legOffset = 0
	after.load = 1
	after.position = position
	after.popArcVelocity = 0
	after.popElapsed = 0
	after.popped = false
	after.angularMomentum = 0
	after.pressAmount = 0
	-- The fallen rider lies on the true snow and stands up from there.
	after.ride = snow - smoothHeight(heightAt, position.across, position.downhill)
	after.skid = if recovered then 0 else 1
	after.slash = state.slash * exp(-8 * delta)
	after.slideSpin = 0
	after.slipAngle = if recovered then 0 else normalizeAngle(state.boardYaw - heading)
	after.slopeGrade = slopeGrade
	after.speed = speed
	after.stumble = 0
	after.surface = surface
	after.takeoffSlip = 0
	after.terrainHeight = terrain.height
	after.terrainPitch = terrain.slope
	after.terrainRoll = terrain.roll
	-- (Roblox only: turned to stand up by the fall's rules, their body's turning is
	-- counted as the board's is above. Left out, the two counts stayed that far apart
	-- for the rest of the run, and the rider rode on wound up. The browser never turns
	-- a fallen rider, and for it this adds nothing.)
	local torsoYaw = if fallen and fallen.torsoYaw then fallen.torsoYaw else state.torsoYaw
	after.torsoRotation = state.torsoRotation + normalizeAngle(torsoYaw - state.torsoYaw)
	after.torsoYaw = torsoYaw
	after.velocity = velocity
	after.verticalVelocity = 0
	after.washout = 0
	after.worldHeight = snow
	after.worldVerticalVelocity = 0
	return freezeState(after)
end

function physics.stepRider(state, input: any, deltaSeconds: number?, environment: any)
	input = input or {}
	environment = environment or {}
	local delta = clamp(finiteOr(deltaSeconds, 0), 0, MAX_STEP)
	local speedRange = physics.riderSpeedRangeAt(state.position.downhill)
	-- Roblox only, and not in the JavaScript: a rider who has just got up from a
	-- fall is let go slower than the hill's slowest pace while they get going
	-- (`environment.slowest`, from fall.luau).
	if isFinite(environment.slowest) then
		speedRange = { min = math.min(speedRange.min, math.max(0, environment.slowest)), max = speedRange.max }
	end
	local slopeGrade = clamp(finiteOr(environment.slopeGrade, sampleSlopeGrade(state.position.downhill)), 0, 0.78)
	local surface = if SURFACE_PROFILES[environment.surface] then environment.surface else state.surface
	local profile = SURFACE_PROFILES[surface]
	if state.crashed then
		return stepCrashedRider(state, delta, slopeGrade, surface, environment)
	end

	local carve = clamp(finiteOr(input.carve, 0), -1, 1)
	local steer = clamp(finiteOr(input.steer, 0), -1, 1)
	local crouch = clamp(finiteOr(input.crouch, 0), 0, 1)
	local stretch = clamp(finiteOr(input.stretch, 0), 0, 1)
	local press = clamp(finiteOr(input.press, 0), -1, 1)
	local grounded = if state.grounded ~= nil then state.grounded else state.air <= 0
	local crouchHeld = crouch > 0.5
	local crouchPressedAge = if crouchHeld and not state.crouchHeld then 0 else state.crouchPressedAge + delta
	local preloadReleaseAge = if crouchHeld
		then 0
		elseif state.crouchHeld then delta
		else state.preloadReleaseAge + delta
	local stanceHeight = moveToward(
		state.stanceHeight,
		if grounded
			then 1 - (1 - CROUCH_HEIGHT) * crouch
			elseif crouchHeld then 0
			elseif stretch > 0.5 then 1
			else state.stanceHeight,
		(if grounded then 1 - CROUCH_HEIGHT else 1) * delta / CROUCH_TRAVEL_TIME
	)
	local crouchAmount = clamp((1 - stanceHeight) / (1 - CROUCH_HEIGHT), 0, 1)
	local preload = if grounded
		then clamp(state.preload + delta * (if crouchHeld
			then 1 / PRELOAD_FILL_TIME
			elseif preloadReleaseAge <= PRELOAD_HOLD_TIME then 0
			else -1 / PRELOAD_DRAIN_TIME), 0, 1)
		else state.preload
	local pressAmount = state.pressAmount + (press - state.pressAmount) * blend(7, delta)
	local stumbling = grounded and state.stumble > 0
	local lean = state.lean + (carve - state.lean) * blend(if stumbling then 3.15 else 6.3, delta)
	local edgeTarget = lean * (0.75 + crouchAmount * 0.25)
	local toeSide = edgeTarget * (if state.stance == "goofy" then -1 else 1) >= 0
	local frontEdge = state.frontEdge + (edgeTarget - state.frontEdge) * blend(if toeSide then 10.8 else 8.8, delta)
	local rearEdge = state.rearEdge + (edgeTarget - state.rearEdge) * blend(if toeSide then 6.1 else 5.1, delta)
	local edge = frontEdge * 0.58 + rearEdge * 0.42
	local edgeAmount = abs(edge)
	local edgeChange = sign(edge) ~= sign(state.edge) and abs(state.edge) > 0.015 and edgeAmount > 0.015

	local boardSide = { across = cos(state.boardYaw), downhill = -sin(state.boardYaw) }
	local lateralSpeed = state.velocity.across * boardSide.across + state.velocity.downhill * boardSide.downhill
	local caughtEdge = grounded and surface ~= "powder" and surface ~= "rail"
		and ((edgeChange and sign(edge) == sign(lateralSpeed))
			or (sign(carve) ~= sign(state.edge) and sign(carve) == sign(lateralSpeed) and abs(state.edge) > 0.15))
		and abs(lateralSpeed) > 3.8 and state.speed > 16
		and abs(steer) < 0.05 and state.flickRecovery <= 0
	local railEdgeCatch = grounded and surface == "rail" and edgeAmount > 0.22
	if caughtEdge or railEdgeCatch then
		local velocity = {
			across = state.velocity.across * 0.62,
			downhill = state.velocity.downhill * 0.62,
		}
		local crashSign = orDefault(sign(orDefault(lateralSpeed, edge)), 1)
		local caught = table.clone(state)
		caught.compression = 1
		caught.crashed = true
		caught.crashReason = if railEdgeCatch then "rail-edge" else "edge-catch"
		caught.crashSpeed = state.speed
		caught.crashAngularVelocity = crashSign * clamp(0.6 + abs(lateralSpeed) * 0.18, 0.6, 3.8)
		caught.crashSpin = crashSign
		caught.crashTimer = CRASH_RECOVERY
		caught.edge = edge
		caught.elapsed = state.elapsed + delta
		caught.frontEdge = frontEdge
		caught.gForce = 1.6
		caught.lean = lean
		caught.position = {
			across = state.position.across + velocity.across * delta,
			downhill = state.position.downhill + velocity.downhill * delta,
		}
		caught.rearEdge = rearEdge
		caught.skid = 1
		caught.slopeGrade = slopeGrade
		caught.speed = hypot(velocity.across, velocity.downhill)
		caught.surface = surface
		caught.velocity = velocity
		return freezeState(caught)
	end

	local projectedPosition = {
		across = state.position.across + state.velocity.across * delta,
		downhill = state.position.downhill + state.velocity.downhill * delta,
	}
	local terrain = sampleSnowTerrain(projectedPosition, surface)
	local terrainVerticalSpeed = if delta > 0 then (terrain.height - state.terrainHeight) / delta else 0
	local bumpTarget = if grounded
		then clamp(abs(terrainVerticalSpeed) * (0.09 + state.speed * 0.004)
			* terrain.roughness * (1 - crouchAmount * 0.8), 0, 1)
		else 0
	local bumpImpact = state.bumpImpact
		+ (bumpTarget - state.bumpImpact) * blend(if bumpTarget > state.bumpImpact then 18 else 9, delta)
	local bodyHeaveTarget = clamp(terrain.height, state.bodyHeave - 0.4, state.bodyHeave + 0.4)
	local bodyHeave = state.bodyHeave + (bodyHeaveTarget - state.bodyHeave) * blend(3.4, delta)
	local frontFootPressure = clamp(
		(if surface == "powder" then 0.43 else 0.54) - pressAmount * 0.24 + abs(carve - state.lean) * 0.17,
		0.16,
		0.84
	)
	local noseFloat = if surface == "powder" and grounded
		then clamp(state.speed / 24 * 0.7 + (1 - frontFootPressure) * 0.9 - 0.24, 0, 1)
		else 0

	local steerHold = if abs(steer) > 0.05
		then (if sign(steer) == sign(state.steer) then state.steerHold + delta else delta)
		else 0
	local buttering = grounded and crouch > 0.62 and abs(steer) > 0.3
	local wasButtering = state.butter > 0.5 and abs(state.steer) > 0.3
	local butterHold = if buttering then state.butterHold + delta else 0
	local butterTarget = if buttering then 1 else 0
	local butter = state.butter
		+ (butterTarget - state.butter) * blend(if butterTarget > state.butter then 12 else 10, delta)
	local newFlick = grounded and not buttering and abs(steer) > 0.05 and sign(steer) ~= sign(state.steer)
	local flickBrake = if newFlick then 0.1 else state.flickBrake
	local flickBrakeStep = math.min(delta, flickBrake)
	flickBrake = math.max(0, flickBrake - delta)
	local boardLightness = if newFlick then 1 else state.boardLightness * exp(-5 * delta)
	local flickRecovery = math.max(0, state.flickRecovery - delta)
	if abs(steer) < 0.05 and abs(state.steer) > 0.05 then
		flickRecovery = 0.3
	end

	local boardOffset = state.boardOffset
	local landingDrift = math.max(0, state.landingDrift - delta)
	local switchRiding = state.switchRiding
	-- Out of a landing the board keeps turning for a moment before it comes back.
	local slideSpin = if grounded then state.slideSpin * exp(-SLIDE_SPIN_DECAY * delta) else 0
	if grounded then
		boardOffset += state.slideSpin * delta
	end
	local boardReturn = (if stumbling then STUMBLE_RETURN else BOARD_RETURN)
		* (1 - clamp(abs(state.slideSpin), 0, 1)) * delta
		* (if landingDrift > 0 then 0.13 else 1)
	if grounded and buttering then
		-- Slide out to the butter angle and sit there; held long enough, come on
		-- round the half turn and stop, ready to ride away switch.
		local reach = sign(steer) * (if butterHold < BUTTER_SWITCH_HOLD then BUTTER_ANGLE else PI)
		local rate = (4.2 + abs(pressAmount) * 0.5) * delta
		boardOffset += clamp(reach - boardOffset, -rate, rate)
	elseif grounded and wasButtering and abs(steer) < 0.05 then
		local halfTurns = js.round(boardOffset / PI)
		if abs(halfTurns) % 2 == 1 then
			switchRiding = not switchRiding
		end
		boardOffset -= halfTurns * PI
		boardOffset -= clamp(boardOffset, -9.2 * delta, 9.2 * delta)
	elseif grounded and abs(steer) > 0.05 then
		local heldSlash = clamp((steerHold - 0.08) / 0.22, 0, 1)
		-- On the heels (the rider facing down the hill) the board stops a little
		-- shorter of square than on the toes: any further and the nose points back up.
		local heels = sign(steer) * (if state.stance == "goofy" then -1 else 1)
			* (if switchRiding then -1 else 1) < 0
		local targetOffset = steer * (0.92 + heldSlash * 0.48) * (if heels then HEEL_SKID_SHARE else 1)
		local boardRate = 2.1 + 7.1 * boardLightness * (1 - edgeAmount * 0.55 - crouchAmount * 0.35)
		boardOffset += clamp(targetOffset - boardOffset, -boardRate * delta, boardRate * delta)
	elseif grounded then
		boardOffset -= clamp(boardOffset, -boardReturn, boardReturn)
	end

	local speedForForces = math.max(state.speed, 0.001)
	local travel = {
		across = state.velocity.across / speedForForces,
		downhill = state.velocity.downhill / speedForForces,
	}
	local turnSide = { across = travel.downhill, downhill = -travel.across }
	local radius = 18 - edgeAmount * 12
	local requestedCarveForce = edgeAmount * speedForForces ^ 2 / radius
		* (1 + crouchAmount * 0.3) * (if state.impactMeter > 70 then 0.72 else 1)
	-- Friction follows how hard the snow pushes on the board. An edge bites harder
	-- under extra load; it keeps its normal hold when the board goes light, so a
	-- carve feels the same over a crest as it always has.
	local gripLoad = if grounded then state.gripLoad else 1
	local gripLimit = EARTH_GRAVITY * profile.edgeGrip
		* (0.6 + edgeAmount * 1.6) * (1 + crouchAmount * 0.3) * math.max(1, gripLoad)
	local washout = if grounded and surface ~= "rail" and requestedCarveForce > 0
		then clamp((requestedCarveForce - gripLimit) / requestedCarveForce, 0, 1)
		else 0
	local crossHillLimit = 1 - clamp((abs(state.heading) - 1.05) / 0.38, 0, 1)
	local carveForce = if grounded and surface ~= "rail"
		then sign(edge) * math.min(requestedCarveForce, gripLimit) * crossHillLimit
		else 0
	local sidewaysForce = if grounded and not buttering and surface ~= "rail"
		then clamp(
			-lateralSpeed * profile.baseGrip
				* (0.12 + clamp((steerHold - 0.16) / 0.32, 0, 1) * 0.08)
				* (1 + crouchAmount * 0.3),
			-2.6,
			2.6
		)
		else 0
	local heldSkid = clamp((steerHold - 0.14) / 0.3, 0, 1)
	local skidBrake = if grounded and not buttering
		then heldSkid * (1.4 + abs(boardOffset) * 1.5) * profile.skid
		else 0
	local powderSink = if surface == "powder" then 1 - noseFloat else 0
	local pumpGain = if grounded and terrain.slope < -0.05 and state.crouchAmount > crouchAmount and not buttering
		then (state.crouchAmount - crouchAmount) * 1.4 * clamp(-terrain.slope / 0.15, 0, 1)
		else 0
	local baseFriction = if grounded
		then profile.drag * (0.22 + powderSink * 0.24 + abs(pressAmount) * 0.05) * gripLoad
		else 0
	local airDrag = if grounded then state.speed ^ 2 * 0.0032 * (1 - crouchAmount * 0.35) else 0
	local flickBrakeForce = if grounded and not buttering and flickBrakeStep > 0 and delta > 0
		then state.speed * 0.06 * flickBrakeStep / (0.1 * delta)
		else 0
	local dragForce = baseFriction + airDrag + skidBrake + flickBrakeForce
	local velocity
	if grounded then
		local accelerationAcross = turnSide.across * carveForce
			+ boardSide.across * sidewaysForce
			- travel.across * dragForce
			- EARTH_GRAVITY * terrain.roll * 0.18
		local accelerationDownhill = EARTH_GRAVITY * sin(slopeGrade)
			+ turnSide.downhill * carveForce
			+ boardSide.downhill * sidewaysForce
			- travel.downhill * dragForce
		velocity = {
			across = state.velocity.across + accelerationAcross * delta + travel.across * pumpGain,
			downhill = state.velocity.downhill + accelerationDownhill * delta + travel.downhill * pumpGain,
		}
	else
		velocity = { across = state.velocity.across, downhill = state.velocity.downhill }
	end
	local speed = hypot(velocity.across, velocity.downhill)
	if grounded and (speed < speedRange.min or speed > speedRange.max * (1 - crouchAmount * 0.1)) then
		local adjusted = clamp(speed, speedRange.min, speedRange.max * (1 - crouchAmount * 0.1))
		local ratio = adjusted / math.max(speed, 0.001)
		velocity = { across = velocity.across * ratio, downhill = velocity.downhill * ratio }
		speed = adjusted
	end
	local heading = atan2(velocity.across, velocity.downhill)
	local turnRate = if grounded and delta > 0
		then normalizeAngle(heading - state.heading) / delta
		else state.turnRate
	local boardYaw = if grounded
		then normalizeAngle(heading + (if switchRiding then PI else 0) + boardOffset)
		else state.boardYaw
	local angularMomentum = if grounded then 0 else state.angularMomentum
	local spinVelocity = if grounded then 0 else state.spinVelocity
	local jumpPressed = finiteOr(input.jump, 0) > 0
	-- A float over a dip that the rider never popped still takes a pop: the press
	-- must not vanish because the board happened to be a hand's width off the snow.
	local floating = not grounded and not state.popped and state.airtime > 0 and state.airtime < AIR_COMMIT
	local canJump = jumpPressed and (grounded or floating)
	local nextPosition = {
		across = state.position.across + velocity.across * delta,
		downhill = state.position.downhill + velocity.downhill * delta,
	}
	local heightAt = heightOver(surface, environment)
	local snowFrom = heightAt(state.position.across, state.position.downhill)
	local snowTo = heightAt(nextPosition.across, nextPosition.downhill)
	local carryFrom = smoothHeight(heightAt, state.position.across, state.position.downhill)
	local carryTo = smoothHeight(heightAt, nextPosition.across, nextPosition.downhill)
	-- Vertical speed of the hill's smooth line under the rider.
	local hillRate = if delta > 0 then (carryTo - carryFrom) / delta else finiteOr(state.hillRate, 0)
	-- A landing is judged against the hill's line, not the ripple it happens to hit.
	local landingSlope = hillRate / math.max(speed, 0.001)
	local timeToLip = finiteOr(environment.timeToLip, math.huge)
	local lipDistance = finiteOr(environment.lipDistance, math.huge)
	local nearLip = (timeToLip >= 0 and timeToLip <= 0.1) or (lipDistance >= 0 and lipDistance <= speed * 0.1)
	-- On the run-in to a marked lip (the mountain reports it from 12 m out).
	local lipAhead = (timeToLip >= 0 and timeToLip < math.huge) or (lipDistance >= 0 and lipDistance < math.huge)
	local timingBonus = if grounded and nearLip then 1.15 else 1
	local popPreload = state.preload
	local pop = if canJump then (POP_MIN + (POP_MAX - POP_MIN) * popPreload) * timingBonus else 0
	local popped = state.popped
	-- A rider that was just placed on the snow moves with the hill.
	local body
	if grounded then
		body = {
			leg = state.legOffset,
			onSnow = true,
			ride = state.ride,
			velocity = if isFinite(state.hillRate) then state.worldVerticalVelocity else hillRate,
		}
	else
		body = {
			height = state.worldHeight,
			leg = state.legOffset,
			onSnow = false,
			velocity = state.worldVerticalVelocity,
		}
	end
	if canJump then
		-- The pop lets go of the snow on the step it is pressed. It is aimed so the
		-- body is where a hop off flat ground would be, part way through the flight,
		-- above the hill's line there: the same hop on a crest, in a dip or on a
		-- ripple. On the run-in to a marked lip it goes on top of the launch the
		-- ramp is giving; just off any lip a late pop still adds half.
		local height = if grounded
			then clamp(carryFrom + finiteOr(state.ride, 0), snowFrom - LEG_COMPRESS, snowFrom + LEG_REACH)
			else state.worldHeight
		local aimTime = POP_AIM * 2 * pop / EARTH_GRAVITY
		local aimRate = (smoothHeight(heightAt,
			state.position.across + velocity.across * aimTime,
			state.position.downhill + velocity.downhill * aimTime) - height) / aimTime
		local onLaunch = if grounded
			then (if lipAhead then pop else 0)
			else (if state.airtime <= LATE_POP_WINDOW then pop * 0.5 else 0)
		body = {
			height = height,
			leg = if grounded then height - snowFrom else state.legOffset,
			onSnow = false,
			velocity = math.max(aimRate + pop, body.velocity + onLaunch),
		}
		-- A spin key held into the pop throws a full spin; a carve held into it,
		-- half of one.
		local thrown = if abs(steer) > 0.05 then steer else carve * CARVE_SPIN_SHARE
		angularMomentum = clamp(thrown * (2.6 + popPreload * 1.5) + turnRate * 0.12, -6, 6)
		preload = 0
		popped = true
	end
	local closing = hillRate - body.velocity
	local landingSoon = not body.onSnow and not crouchHeld and closing > 0.5
		and state.air < closing * LANDING_GEAR_TIME
	local committed = popped or state.airtime >= AIR_COMMIT
	local legs = stepLegs(body, { carryFrom = carryFrom, carryTo = carryTo, snowFrom = snowFrom, snowTo = snowTo }, {
		airTarget = if landingSoon
			then 0.2
			elseif not committed then body.leg
			elseif crouchHeld then AIR_LEG_GRAB
			else AIR_LEG_TUCK,
		soak = if crouchHeld then 1 else 0,
	}, delta)
	local wasFlying = not grounded
	local landed = wasFlying and legs.touchdown ~= nil
	local air = legs.air
	local airtime = if legs.onSnow then 0 elseif wasFlying then state.airtime + delta else delta
	local verticalVelocity = if legs.onSnow then 0 else legs.velocity - hillRate
	local compression = moveToward(
		state.compression,
		if legs.onSnow then clamp(-legs.leg / LEG_COMPRESS, 0, 1) else 0,
		COMPRESSION_RATE * delta
	)
	local landingImpact = state.landingImpact * exp(-4 * delta)
	local impactMeter = math.max(0, state.impactMeter
		- (5 + 8 * (1 - clamp(speed / MAX_SPEED, 0, 1))) * delta
		+ (if grounded then bumpImpact * 2.4 * delta else 0))
	local crashed = false
	local crashReason = nil
	local crashSpeed = 0
	local crashAngularVelocity = 0
	local crashSpin = 0
	local crashTimer = 0
	local skid = state.skid
	if wasFlying or canJump or legs.liftoff then
		if wasFlying and abs(steer) > 0.05 and sign(steer) ~= sign(state.steer) then
			angularMomentum = clamp(angularMomentum + steer * 0.22, -6, 6)
		end
		if wasFlying then
			angularMomentum = clamp(angularMomentum + carve * 0.08 * delta, -6, 6)
		end
		local inertia = 0.6 + stanceHeight * 0.4
		local falling = hillRate - state.worldVerticalVelocity
		local timeToSnow = (sqrt(falling ^ 2 + 2 * EARTH_GRAVITY * state.air) - falling) / EARTH_GRAVITY
		if wasFlying and falling > 0 and timeToSnow < SPOT_WINDOW and abs(steer) < 0.05 then
			-- Spot the landing: with the spin keys released the spin eases toward the
			-- rate that brings the board down forward or switch, whichever is nearer.
			local lead = math.max(timeToSnow, 0.05)
			local spin = angularMomentum / inertia + carve * AIR_CARVE_YAW
			local landingYaw = normalizeAngle(boardYaw + spin * lead - heading)
			local offLine = if abs(landingYaw) > PI / 2 then landingYaw - sign(landingYaw) * PI else landingYaw
			angularMomentum = clamp(angularMomentum
				+ clamp(-offLine / lead, -SPOT_RATE * delta, SPOT_RATE * delta) * inertia, -6, 6)
		end
		spinVelocity = angularMomentum / inertia
		boardYaw = normalizeAngle(boardYaw + (spinVelocity + (if wasFlying then carve * AIR_CARVE_YAW else 0)) * delta)
	end
	local stumble = if legs.onSnow then math.max(0, state.stumble - delta) else 0
	local landingSpin = 0
	-- Square to the slope: how fast the rider met the snow.
	local touchdownSpeed = if landed then legs.touchdown.closing / hypot(1, landingSlope) else 0
	-- A float over a dip that the rider never popped, set down softly, is not a
	-- landing to judge.
	local skimmed = landed and not state.popped and state.airtime < AIR_COMMIT and touchdownSpeed < SOFT_TOUCH
	if landed and not skimmed then
		local boardToTravel = abs(normalizeAngle(boardYaw + state.tweak * 1.35 - heading))
		local alignment = math.min(boardToTravel, PI - boardToTravel)
		-- A slash that floated off a roller is judged on how much further the board
		-- turned; a pop is judged on where the board points.
		local allowed = if state.popped then 0 else state.takeoffSlip
		local misalign = clamp(math.max(0, alignment - allowed) + abs(spinVelocity) * 0.04, 0, PI / 2)
		local freshAbsorb = crouchHeld and crouchPressedAge <= 0.12
		local absorb = if freshAbsorb then 0.4 elseif crouchHeld then 0.15 else 0
		landingImpact = touchdownSpeed * LANDING_IMPACT_SCALE * (1 + 1.5 * sin(misalign)) * (1 - absorb)
		-- Only what the legs could not take for free wears the rider down.
		impactMeter = clamp(impactMeter + math.max(0, landingImpact - LANDING_FREE * LANDING_IMPACT_SCALE), 0, 100)
		switchRiding = boardToTravel > PI / 2
		local verdict = landingVerdict({ impact = touchdownSpeed, meter = impactMeter, misalign = misalign })
		if verdict == "crash" then
			crashed = true
			crashReason = if misalign > CRASH_LANDING_ANGLE then "landing-edge" else "impact-overload"
			crashSpeed = math.max(speed, touchdownSpeed)
			crashSpin = orDefault(sign(normalizeAngle(boardYaw - heading)), 1)
			crashAngularVelocity = crashSpin
				* clamp(abs(spinVelocity) + touchdownSpeed * 0.16 + misalign * 1.1, 0.55, 4.2)
			crashTimer = CRASH_RECOVERY
		else
			-- Friction of the touchdown itself: the flatter the landing, the more it costs.
			local kept = 1 - clamp(LANDING_FRICTION * profile.drag
				* math.max(0, touchdownSpeed - LANDING_FREE) / math.max(speed, 0.001), 0, 0.5)
			if verdict == "sketchy" then
				local severity = clamp((misalign - CLEAN_LANDING_ANGLE)
					/ (CRASH_LANDING_ANGLE - CLEAN_LANDING_ANGLE), 0, 1)
				skid = math.max(skid, 0.35 + severity * 0.45)
				flickRecovery = 0.3
				stumble = STUMBLE_TIME
				kept *= 1 - severity * 0.24
			elseif freshAbsorb then
				preload = 0.5
			end
			local landingMinSpeed = physics.riderSpeedRangeAt(nextPosition.downhill).min
			local landingSpeed = math.max(math.min(speed, landingMinSpeed), speed * kept)
			-- The snow removes sideways momentum; it does not invent a new sideways
			-- kick. Project the carried velocity onto the board, then leave only some
			-- lateral slide on a sketchy touchdown.
			local boardTravel = normalizeAngle(boardYaw - (if switchRiding then PI else 0))
			local carry = landingSpeed / math.max(speed, 0.001)
			local carriedAcross = velocity.across * carry
			local carriedDownhill = velocity.downhill * carry
			local forwardAcross, forwardDownhill = sin(boardTravel), cos(boardTravel)
			local sidewaysAcross, sidewaysDownhill = cos(boardTravel), -sin(boardTravel)
			local alongSpeed = carriedAcross * forwardAcross + carriedDownhill * forwardDownhill
			local sideSpeed = carriedAcross * sidewaysAcross + carriedDownhill * sidewaysDownhill
			local sideRetained = if verdict == "clean" then 0 else 0.75
			velocity = {
				across = forwardAcross * alongSpeed + sidewaysAcross * sideSpeed * sideRetained,
				downhill = forwardDownhill * alongSpeed + sidewaysDownhill * sideSpeed * sideRetained,
			}
			speed = hypot(velocity.across, velocity.downhill)
			heading = atan2(velocity.across, velocity.downhill)
			landingSpin = clamp(spinVelocity * SLIDE_SPIN_SHARE, -1.5, 1.5)
		end
		boardOffset = normalizeAngle(boardYaw - heading - (if switchRiding then PI else 0))
		-- The board leads briefly after a visibly tweaked landing. Velocity may skid
		-- under it, but it must not erase the board's landing angle on the next tick.
		landingDrift = math.max(landingDrift,
			clamp(abs(boardOffset) * 0.38 + abs(spinVelocity) * 0.08, 0, 0.7))
	end
	-- The board's angle off the travel line on the step it leaves the snow.
	local boardSlip = abs(normalizeAngle(boardYaw - heading))
	local takeoffSlip = if legs.onSnow
		then 0
		elseif wasFlying then state.takeoffSlip
		else math.min(boardSlip, PI - boardSlip)
	if legs.onSnow then
		angularMomentum = 0
		spinVelocity = 0
		popped = false
	end

	local skidTarget = if grounded
		then clamp(
			abs(boardOffset) / 1.5 * (0.3 + heldSkid * 0.4)
				* (1 - (if sign(edge) == sign(steer) then edgeAmount * 0.35 else 0))
				+ washout * 0.6,
			0,
			0.95
		)
		else 0
	skid = math.max(skid, state.skid + (skidTarget - state.skid) * blend(10, delta))
	if grounded and skidTarget < state.skid then
		skid = math.max(0, state.skid + (skidTarget - state.skid) * blend(10, delta))
	end
	local carveQuality = if grounded and surface ~= "rail"
		then clamp(edgeAmount * 1.6 * (1 - washout * 0.7) * (1 - clamp(abs(boardOffset) / 0.7, 0, 1) * 0.85), 0, 1)
		else 0
	local slashTarget = if grounded then clamp((if newFlick then 1 else 0) + abs(steer) * skid * 0.5, 0, 1) else 0
	local slash = if newFlick
		then 1
		else state.slash + (slashTarget - state.slash) * blend(if slashTarget > state.slash then 28 else 11, delta)
	local chatter = if grounded
		then clamp(terrain.roughness * (0.12 + speed / MAX_SPEED * 0.38) + edgeAmount * (1 - profile.edgeGrip) * 0.55, 0, 1)
		else 0
	local boardLeadsLanding = grounded and landingDrift > 0.01
	local desiredTorsoYaw = normalizeAngle(if air > 0
		then boardYaw - spinVelocity * 0.1
		elseif boardLeadsLanding then boardYaw
		else heading + (if switchRiding then PI else 0))
	local torsoYaw = normalizeAngle(state.torsoYaw + normalizeAngle(desiredTorsoYaw - state.torsoYaw)
		* blend(if air > 0 then 12 elseif boardLeadsLanding then 2.4 else 5, delta))
	-- A shifty takes a press in the air; a key held since the snow is still a slash.
	local tweakTarget = if air > 0 and (popped or steerHold <= airtime + 1e-9) then steer else 0

	return freezeState({
		air = air,
		airtime = airtime,
		boardLightness = boardLightness,
		boardOffset = boardOffset,
		boardRotation = state.boardRotation + normalizeAngle(boardYaw - state.boardYaw),
		boardYaw = boardYaw,
		bodyHeave = bodyHeave,
		bumpImpact = bumpImpact,
		butter = butter,
		carveQuality = carveQuality,
		chatter = chatter,
		compression = compression,
		crouchAmount = crouchAmount,
		crouchHeld = crouchHeld,
		crouchPressedAge = crouchPressedAge,
		crashed = crashed,
		crashReason = crashReason,
		crashSpeed = crashSpeed,
		crashAngularVelocity = crashAngularVelocity,
		crashSpin = crashSpin,
		crashTimer = crashTimer,
		edge = edge,
		elapsed = state.elapsed + delta,
		flickBrake = flickBrake,
		flickRecovery = flickRecovery,
		frontEdge = frontEdge,
		frontFootPressure = frontFootPressure,
		gForce = clamp(abs(carveForce) / EARTH_GRAVITY, 0, 1.8),
		gripLoad = if legs.onSnow
			then clamp(state.gripLoad + (legs.load - state.gripLoad) * blend(10, delta), GRIP_LOAD_MIN, GRIP_LOAD_MAX)
			else 1,
		grounded = legs.onSnow,
		heading = heading,
		hillRate = if not legs.onSnow then nil elseif delta > 0 then hillRate else state.hillRate,
		impactMeter = impactMeter,
		landingImpact = landingImpact,
		landingDrift = landingDrift,
		lean = lean,
		legOffset = legs.leg,
		load = legs.load,
		noseFloat = noseFloat,
		popCharge = preload,
		popArcVelocity = 0,
		popElapsed = 0,
		popped = popped,
		position = nextPosition,
		pressAmount = pressAmount,
		preload = preload,
		preloadReleaseAge = preloadReleaseAge,
		rearEdge = rearEdge,
		ride = if legs.onSnow then legs.ride else 0,
		skid = skid,
		slash = slash,
		slideSpin = if landed and not skimmed then landingSpin else slideSpin,
		slipAngle = normalizeAngle(boardYaw - heading),
		slopeGrade = slopeGrade,
		speed = speed,
		angularMomentum = angularMomentum,
		spinVelocity = spinVelocity,
		stance = state.stance,
		stanceHeight = stanceHeight,
		steer = steer,
		steerHold = steerHold,
		butterHold = butterHold,
		stumble = stumble,
		surface = surface,
		switchRiding = switchRiding,
		takeoffSlip = takeoffSlip,
		turnRate = turnRate,
		tweak = state.tweak
			+ (tweakTarget - state.tweak) * blend(if abs(tweakTarget) > abs(state.tweak) then 18 else 14, delta),
		terrainHeight = terrain.height,
		terrainLaunchCooldown = 0,
		terrainPitch = terrain.slope,
		terrainRoll = terrain.roll,
		torsoYaw = torsoYaw,
		torsoRotation = state.torsoRotation + normalizeAngle(torsoYaw - state.torsoYaw),
		velocity = velocity,
		verticalVelocity = verticalVelocity,
		worldHeight = legs.height,
		worldVerticalVelocity = legs.velocity,
		washout = washout,
	})
end

return physics
