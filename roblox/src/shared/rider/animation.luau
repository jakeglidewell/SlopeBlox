-- Port of src/rider/animation.js: the pose a rider state calls for, and the
-- animator that turns each frame's pose into motion.

local js = require(script.Parent.Parent.js)
local landing = require(script.Parent.landing)
local legs = require(script.Parent.legs)
local style = require(script.Parent.style)

local animation = {}

local STUMBLE_TIME = landing.STUMBLE_TIME
local LEG_COMPRESS, LEG_REACH = legs.LEG_COMPRESS, legs.LEG_REACH
local armTargets = style.armTargets
local FLOURISHES = style.FLOURISHES
local flourishAfter, flourishGap = style.flourishAfter, style.flourishGap

local clamp = js.clamp
local isFinite = js.isFinite
local orDefault = js.orDefault
local orNil = js.orNil
local sign = js.sign
local truthy = js.truthy
local max, min = js.max, js.min
local abs, sin, cos, exp, pi = math.abs, math.sin, math.cos, math.exp, math.pi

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

-- Going down, sliding, and getting back up: 1 is flat on the snow.
local function ease(share: number): number
	local t = clamp(share, 0, 1)
	return t * t * (3 - 2 * t)
end

function animation.getRiderPose(state, given: { [string]: any }?)
	local input = given or {}
	local crashed = truthy(state.crashed)
	local switchRiding = truthy(state.switchRiding)
	local edgeAmount = abs(state.edge)
	local speedLean = clamp((finiteOr(state.speed, 8) - 8) / 22, 0, 1)
	local edgeDirection = sign(orDefault(orDefault(state.edge, state.lean), 1))
	local elapsed = finiteOr(state.elapsed)
	local restingEdge = if state.surface ~= "rail" and edgeAmount < 0.12 and orNil(state.air, 0) <= 0
		then (sin(elapsed * 1.8 + 0.15) * 0.05 + sin(elapsed * 0.77 + 0.8) * 0.02) * (1 - edgeAmount / 0.12)
		else 0
	local idleSway = (sin(elapsed * 1.3) + sin(elapsed * 0.47 + 0.8) * 0.35)
		* 0.022 * (1 - speedLean * 0.65) * (1 - edgeAmount)
	local airborne = clamp(orNil(state.air, 0) / 0.25, 0, 1)
	local verticalPhase = clamp(orNil(state.verticalVelocity, 0) / 7.8, -1, 1)
	local jumpStretch = airborne * max(0, verticalPhase)
	local apexTuck = airborne * (1 - abs(verticalPhase))
	local airOpen = if verticalPhase < 0 then airborne * clamp((0.8 - finiteOr(state.air)) / 0.8, 0, 1) else 0
	local compression = clamp(orNil(state.compression, 0), 0, 1)
	local gForce = clamp(orNil(state.gForce, 0), 0, 1.6)
	local skid = clamp(orNil(state.skid, 0), 0, 1)
	local slash = clamp(orNil(state.slash, 0), 0, 1)
	local bumpImpact = clamp(orNil(state.bumpImpact, 0), 0, 1)
	local chatter = clamp(orNil(state.chatter, 0), 0, 1)
	local impactWarning = clamp((finiteOr(state.impactMeter) - 70) / 30, 0, 1)
	local impactWobble = sin(elapsed * 11.5) * impactWarning * 0.055
	local requestedCrouch = clamp(if isFinite(input.crouch) then input.crouch else 0, 0, 1)
	local requestedStretch = clamp(if isFinite(input.stretch) then input.stretch else 0, 0, 1)
	local terrainHeight = if isFinite(state.terrainHeight) then state.terrainHeight else 0
	local chatterPhase = state.elapsed * state.speed * 1.7
	local lightness = clamp(orNil(state.boardLightness, 0), 0, 1)
	local flickBite = slash * (1 - lightness)
	local loadedCrouch = clamp(orNil(state.crouchAmount, 0), 0, 1)
	local landingAbsorb = clamp((finiteOr(state.landingImpact) - 1.5) / 8, 0, 1) * (1 - airborne)
	local bodyTilt = clamp(
		finiteOr(state.lean, state.edge) * (0.18 + speedLean * 0.48) * (1 - airborne * 0.6)
			+ edgeDirection * gForce * 0.08 + idleSway + impactWobble,
		-0.8,
		0.8
	)
	local boardSwing = normalizeAngle(
		finiteOr(state.boardRotation, finiteOr(state.boardYaw, state.heading))
			- finiteOr(state.torsoRotation, finiteOr(state.torsoYaw, state.heading))
	) + airborne * finiteOr(state.tweak) * 1.35
	local flickVariation = 1 + sin(elapsed * 17.3 + 0.4) * 0.08 * slash
	local pop = if state.air ~= nil and state.air > 0 then clamp(1 - finiteOr(state.airtime) / 0.18, 0, 1) else 0
	local toeSide = orNil(state.edge, 0) * (if state.stance == "goofy" then -1 else 1) >= 0
	local boardHeave = if truthy(airborne)
		then 0
		else terrainHeight * 1.35 + sin(chatterPhase) * chatter * 0.045 - lightness * 0.075
	local bodyHeave = if truthy(airborne)
		then 0
		else (if isFinite(state.bodyHeave) then state.bodyHeave else terrainHeight) * 1.35 - lightness * 0.035
	local crashTimer = if crashed and finiteOr(state.crashTimer) <= 0 then 2 else finiteOr(state.crashTimer)
	local crashAge = if crashed then clamp(2 - crashTimer, 0, 2) else 0
	local crashSpeed = max(0, finiteOr(state.crashSpeed, finiteOr(state.speed)))
	-- Every caught edge has enough energy for the rider to spill through the
	-- bindings. Speed decides whether that spill grows into a proper tumble, not
	-- whether the body moves at all.
	local crashEnergy = clamp((crashSpeed - 5) / 25, 0, 1)
	local crashCollapse = if crashed
		then clamp(crashAge / 0.12, 0, 1) * (1 - clamp((crashAge - 1.15) / 0.85, 0, 1))
		else 0
	local crashSit = if crashed
		then clamp((crashAge - 0.55) / 0.4, 0, 1) * (1 - clamp((crashAge - 1.35) / 0.5, 0, 1))
		else 0
	-- Crash motion has four beats: an edge catches, hips pitch through it, hands
	-- find the snow, then the rider settles into the slide.
	local fall
	if not crashed then
		fall = 0
	elseif crashAge < 0.32 then
		fall = ease(crashAge / 0.32)
	elseif crashAge < 1.28 then
		fall = 1
	elseif crashAge < 1.7 then
		fall = 1 - ease((crashAge - 1.28) / 0.42) * 0.5
	else
		fall = (1 - ease((crashAge - 1.7) / 0.3)) * 0.5
	end
	local fallBrace = if not crashed
		then 0
		else ease((crashAge - 0.14) / 0.26) * (1 - clamp((crashAge - 1.05) / 0.35, 0, 1))
	-- Recovery is its own action, not the fall played backward: first collect under
	-- the torso, then stand back into the riding stance.
	local crashRecovery = if crashed then ease((crashAge - 1.28) / 0.72) else 0
	-- Which way the rider's chest faces across the hill: toward +across riding
	-- regular, the other way riding switch.
	local chestSide = if switchRiding then -1 else 1
	local thrown = orDefault(sign(finiteOr(state.crashSpin)), 1)
	local carriedCrashAngular = if abs(finiteOr(state.crashAngularVelocity)) > 0.01
		then finiteOr(state.crashAngularVelocity)
		else thrown * (0.65 + crashEnergy * 2.4)
	-- A gentle overload sits the rider down. A hard landing has enough momentum to
	-- spill through the bindings just like an edge catch.
	local overloadSpill = state.crashReason == "impact-overload" and crashSpeed >= 11
	-- Hitting something throws them forward. Catching an edge or hard landing
	-- throws them over it: onto the chest if that is the way the chest faces, onto
	-- the back if not.
	local fallKind
	if not crashed then
		fallKind = ""
	elseif state.crashReason == "impact-overload" and not overloadSpill then
		fallKind = "sit"
	elseif state.crashReason == "hazard" or thrown == chestSide then
		fallKind = "front"
	else
		fallKind = "back"
	end
	local tumbleEnd = 0.56 + crashEnergy * 0.54
	local tumbleWindow = 0
	if crashed then
		if crashAge < 0.12 then
			tumbleWindow = ease(crashAge / 0.12)
		elseif crashAge < tumbleEnd then
			tumbleWindow = 1 - ease((crashAge - 0.12) / max(0.01, tumbleEnd - 0.12))
		end
	end
	-- A slow catch makes one small roll through the shoulder. A fast one carries
	-- farther through the roll before snow friction settles the rider into a slide.
	local tumblePhase = clamp((crashAge - 0.1) / max(0.01, tumbleEnd - 0.1), 0, 1)
	local fallTumble = sin(pi * tumblePhase) * sign(orDefault(carriedCrashAngular, thrown))
		* (if fallKind == "sit"
			then 0.08 + crashEnergy * 0.18
			else 0.22 + crashEnergy * 0.82 + clamp(abs(carriedCrashAngular) / 4.2, 0, 1) * 0.46)
		* tumbleWindow
	local fallSlide = if crashed
		then fall * clamp((crashAge - 0.34) / 0.2, 0, 1) * (1 - tumbleWindow * 0.35)
		else 0
	-- How far the rider's mass has travelled beyond the bindings.
	local fallThrow = if crashed then ease((crashAge - 0.06) / 0.3) * (1 - crashRecovery * 0.65) else 0
	-- The bindings pull the board into the spill. It clears the snow only during
	-- the impact, then drops back onto its base for the slide.
	local fallBoardLift = (if fallKind == "sit" then 0.05 + crashEnergy * 0.14 else 0.18 + crashEnergy * 0.45)
		* tumbleWindow * (1 - crashRecovery * 0.8)
	local travel = finiteOr(state.heading)
	-- A fallen board stays with the rider.
	local crashBoardYaw = finiteOr(state.boardYaw, travel)
	local caughtEdge = state.crashReason == "edge-catch" or state.crashReason == "landing-edge"
		or state.crashReason == "rail-edge"
	local boardForward = if cos(normalizeAngle(travel - crashBoardYaw)) >= 0
		then crashBoardYaw
		else normalizeAngle(crashBoardYaw + pi)
	-- An edge catch throws a rider across the board, over the toe or heel edge.
	local fallHeading
	if crashed and caughtEdge then
		fallHeading = normalizeAngle(crashBoardYaw - thrown * pi / 2)
	elseif crashed then
		fallHeading = boardForward
	else
		fallHeading = travel
	end
	local crashFallAngle
	if crashAge < 0.4 then
		crashFallAngle = 1.1 + crashAge / 0.4 * 1.1
	elseif crashAge < 1.28 then
		crashFallAngle = 2.2
	else
		crashFallAngle = 2.2 * (1 - ease((crashAge - 1.28) / 0.72))
	end
	-- The physics and the animation both report the same held crouch. Take the
	-- stronger signal instead of adding them together.
	local controlCrouch = max(loadedCrouch, requestedCrouch * 0.9)
	local crouch = clamp(
		0.26 + speedLean * 0.015
			-- Faster turns set a little more edge and bring the hips lower.
			+ edgeAmount * (0.11 + speedLean * 0.06) + controlCrouch * 0.56
			+ airborne * 0.18 + apexTuck * 0.16 - airOpen * 0.12 - jumpStretch * 0.1
			-- The legs already soak a bump as leg travel; this is only the brace for it.
			+ bumpImpact * 0.1 + gForce * 0.05 + landingAbsorb * 0.12 + flickBite * 0.14
			- skid * 0.04,
		0.2,
		0.86
	)
	local handDrift = sin(elapsed * 1.09) + sin(elapsed * 0.73 + 0.8) * 0.4
	-- A hard carve always slides a little; that is riding, not losing it.
	local stumble = clamp(
		crashCollapse + finiteOr(state.washout) * 0.2
			+ clamp(finiteOr(state.stumble) / STUMBLE_TIME, 0, 1) * 0.6
			+ max(0, finiteOr(state.landingImpact) - 3) * 0.1
			-- Rough snow is soaked by the legs; it barely unsettles the rider.
			+ finiteOr(state.bumpImpact) * 0.05 + impactWarning * 0.28,
		0,
		1
	)
	local torsoTurn = orNil(state.torsoRotation, orNil(state.torsoYaw, state.heading))

	return table.freeze({
		-- Where the hands hang for this pose; the animator adds how they trail it.
		arms = armTargets({ airborne = airborne, airOpen = airOpen, collapse = crashCollapse, crouch = crouch,
			drift = handDrift, elapsed = elapsed, lift = jumpStretch, speed = speedLean, stumble = stumble,
			switchRiding = switchRiding, tilt = bodyTilt * chestSide }),
		boardRoll = clamp(
			finiteOr(state.edge) * (0.26 + speedLean * 0.86)
				* (if state.surface == "rail" then 0.1 else 1 - airborne * 0.7) + restingEdge
				+ finiteOr(state.terrainRoll) * 0.18
				+ sin(chatterPhase * 3.1) * chatter * 0.012
				+ impactWobble * 0.5,
			-1.2,
			1.2
		),
		bodyTilt = bodyTilt,
		boardSwing = boardSwing * flickVariation,
		boardFlex = clamp(
			abs(finiteOr(state.pressAmount)) * 0.55
				+ gForce * 0.22 + finiteOr(state.popCharge) * 0.35
				+ compression * 0.45 + bumpImpact * 0.16,
			0,
			1
		),
		snowResponse = clamp(compression * 0.55 + bumpImpact * 0.5 + chatter * 0.12, 0, 1),
		boardYaw = if crashed then crashBoardYaw else orNil(state.boardYaw, state.heading),
		hipCountershift = clamp(edgeAmount * (0.03 + speedLean * 0.14) * (1 - skid * 0.45) * (1 - airborne), 0, 0.2),
		bodyYaw = orNil(state.torsoYaw, state.heading),
		bodySpin = torsoTurn - orNil(state.heading, 0) - (if switchRiding then pi else 0),
		boardBodyRotation = orNil(state.boardRotation, orNil(state.boardYaw, state.heading)) - torsoTurn,
		bob = bodyHeave,
		boardBob = boardHeave,
		airborne = airborne,
		airOpen = airOpen,
		flickBite = flickBite,
		boardPitch = airborne * verticalPhase * 0.18 + pop * 0.34
			-- The board's lie on the snow comes from the snow itself; this is only a nudge.
			+ orNil(state.terrainPitch, 0) * 0.1
			+ orNil(state.noseFloat, 0) * 0.12
			+ orNil(state.pressAmount, 0) * 0.15,
		boardSlip = clamp(orNil(state.slipAngle, 0), -0.75, 0.75),
		boardTweak = clamp(orNil(state.tweak, 0), -1, 1) * 1.35,
		butter = clamp(orNil(state.butter, 0), 0, 1),
		press = clamp(orNil(state.pressAmount, 0) + orNil(state.butter, 0) * 0.7, -1, 1),
		crouch = crouch,
		fall = fall,
		fallBrace = fallBrace,
		-- Which way the body goes down: edge catches go across the board; impacts
		-- continue in the direction the rider was travelling.
		fallHeading = fallHeading,
		-- Momentum carries the shoulders through the fall.
		fallYawCarry = if crashed
			then clamp(0.96 + crashEnergy * 0.03 + abs(finiteOr(state.boardOffset)) * 0.02, 0.96, 0.99)
			else 0,
		fallKind = fallKind,
		-- The edge that caught directs the board's controlled collapse in the rig.
		fallSide = thrown,
		fallSlide = fallSlide,
		fallThrow = fallThrow,
		fallTumble = fallTumble,
		fallAngularVelocity = carriedCrashAngular,
		fallBoardLift = fallBoardLift,
		fallRotation = if crashed then orDefault(sign(js.number(state.crashSpin)), 1) * crashFallAngle else 0,
		crashCollapse = crashCollapse,
		crashSit = crashSit,
		crashRecovery = crashRecovery,
		foreAft = clamp((orNil(state.frontFootPressure, 0.5) - 0.5) * 2 - orNil(state.noseFloat, 0) * 0.24, -1, 1),
		-- A full carve brings the inside hand down; getting low in it lays it on the snow.
		handDrag = clamp(
			(abs(orNil(state.lean, 0)) - 0.62) * 1.4 + requestedCrouch * 0.5 + orNil(state.washout, 0) * 0.15,
			0,
			1
		),
		grab = airborne * requestedCrouch,
		jumpStretch = clamp(
			jumpStretch + pop * 0.58 + airOpen * 0.33
				+ airborne * requestedStretch * 0.32 + lightness * 0.14 * (1 - airborne),
			0,
			1
		),
		lean = clamp(bodyTilt / 0.78, -1.04, 1.04),
		-- Real leg travel: the model moves the hips by it over a board that stays put.
		legOffset = clamp(finiteOr(state.legOffset), -LEG_COMPRESS, LEG_REACH),
		spray = if truthy(airborne)
			then 0
			else clamp(
				(if crashed then 1 else 0)
					+ slash * 0.92
					+ skid * 0.24
					+ edgeAmount * 0.025
					+ bumpImpact * (if state.surface == "powder" then 0.24 else 0.08)
					+ clamp(orNil(state.landingImpact, 0) / 9, 0, 0.35),
				0,
				1
			),
		scarfFlutter = clamp(orNil(state.speed, 0) / 34, 0, 1)
			* sin(orDefault(js.number(state.elapsed), 0) * (5 + orNil(state.speed, 0) * 0.18)),
		stance = orNil(state.stance, "regular"),
		switchRiding = switchRiding,
		toeSide = toeSide,
		headLook = clamp(
			finiteOr(input.carve) * 0.7 + finiteOr(state.turnRate) * 0.08
				+ sin(elapsed * 0.43 + sin(elapsed * 0.19)) * 0.05 * (1 - edgeAmount),
			-1,
			1
		),
		handDrift = handDrift,
		clothFlutter = clamp(finiteOr(state.speed) / 34, 0, 1)
			* (sin(elapsed * finiteOr(state.speed) * 1.7) * 0.6
				+ sin(elapsed * finiteOr(state.speed) * 2.63 + 0.5) * 0.25),
		breath = sin(elapsed * 1.67) * 0.5,
		hipTwist = clamp(boardSwing * 0.68, -1, 1),
		shoulderTwist = clamp(-boardSwing * 0.16 - finiteOr(state.edge) * 0.045, -0.4, 0.4),
		armLag = 0,
		clothLag = 0,
		stumble = stumble,
		-- The rider's own touches; only the animator, which keeps time, adds any.
		airStyle = 0,
		flourish = "",
		spineHinge = 0,
		spineSide = 0,
		spineTwist = 0,
		stylePitch = 0,
		styleRoll = 0,
		styleYaw = 0,
		upperBodyTwist = state.edge * -0.22
			- sign(state.edge) * skid * 0.08
			+ clamp(orNil(input.steer, 0), -1, 1) * 0.025,
	})
end
local getRiderPose = animation.getRiderPose

local function createSpring(value: number?)
	return { value = value or 0, velocity = 0 }
end

local function advanceSpring(spring, target: number, frequency: number, delta: number, dampingGiven: number?): number
	local damping = dampingGiven or 0.74
	local steps = max(1, math.ceil(delta * 120))
	local step = delta / steps
	local omega = frequency * pi * 2
	for _ = 1, steps do
		local acceleration = (target - spring.value) * omega ^ 2 - 2 * damping * omega * spring.velocity
		spring.velocity += acceleration * step
		spring.value += spring.velocity * step
	end
	return spring.value
end

-- Something loose hanging off the body: it rests at zero and is left behind
-- whenever the body accelerates by `push` (m/s², positive up or toward a turn).
local function advanceLoose(spring, push: number, frequency: number, delta: number, damping: number): number
	local steps = max(1, math.ceil(delta * 120))
	local step = delta / steps
	local omega = frequency * pi * 2
	for _ = 1, steps do
		local acceleration = -push - spring.value * omega ^ 2 - 2 * damping * omega * spring.velocity
		spring.velocity += acceleration * step
		spring.value += spring.velocity * step
	end
	return spring.value
end

-- Visual rotations take the shortest route across the -pi/pi seam. Physics is
-- intentionally immediate; this layer makes a 3D board look continuous instead
-- of teleporting through a full turn when its wrapped heading changes sign.
local function advanceAngle(spring, target: number, response: number, delta: number): number
	local difference = normalizeAngle(target - spring.value)
	spring.value = normalizeAngle(spring.value + difference * (1 - exp(-response * delta)))
	return spring.value
end

local LAYERS = { "airStyle", "airOpen", "arm", "boardTweak", "cloth", "crouch", "drag",
	"airborne", "boardPitch", "boardRoll", "crashCollapse", "crashSit", "fall", "fallBoard",
	"fallBrace", "fallHeading", "fallThrow", "fallTumble", "float", "foreAft", "grab", "head",
	"hinge", "hips", "jump", "lean", "recovery", "boardSwing", "boardYaw", "bodyYaw", "shoulders",
	"side", "stumble", "sway", "swing", "twist" }

local function createLayers()
	local layers = {}
	for _, name in LAYERS do
		layers[name] = createSpring()
	end
	return layers
end

-- What the rider is doing off their own bat: idle life, small moves, air style.
local function createStyle()
	return {
		active = "",
		age = 0,
		calm = 0,
		count = 0,
		ease = 0,
		gap = flourishGap(0),
		grabLock = 0,
		grabReleaseAge = 0,
		jumps = 0,
		armPose = nil :: any,
		rising = nil :: number?,
		wasAirborne = false,
	}
end

-- Turns each frame's target pose into the rider's motion. The board is the
-- physics and moves at once; the hips chase it fast and loose, the shoulders
-- stay quiet and lead with the eyes, and the arms hang off all of it. On top
-- sits the rider's own style, which fades the moment the player takes over.
function animation.createRiderAnimator()
	local layers = createLayers()
	local own = createStyle()
	local initialized = false

	local function step(state, given: { [string]: any }?, deltaSeconds: number?)
		local input = given or {}
		local target = getRiderPose(state, input)
		local crashed = truthy(state.crashed)
		local delta = clamp(finiteOr(deltaSeconds), 0, 0.1)
		local steer = clamp(finiteOr(input.steer), -1, 1)
		local carve = clamp(finiteOr(input.carve), -1, 1)
		local holdingCrouch = clamp(finiteOr(input.crouch), 0, 1)
		local elapsed = finiteOr(state.elapsed)
		local speed = finiteOr(state.speed)
		local speedLean = clamp((speed - 8) / 22, 0, 1)
		local wantedBoardSwing = target.boardSwing
		if not initialized then
			layers.airOpen.value = target.airOpen
			layers.airborne.value = target.airborne
			layers.boardPitch.value = target.boardPitch
			layers.boardRoll.value = target.boardRoll
			layers.boardTweak.value = target.boardTweak
			layers.crouch.value = target.crouch
			layers.drag.value = target.handDrag
			layers.foreAft.value = target.foreAft
			layers.fall.value = target.fall
			layers.fallBoard.value = target.fallBoardLift
			layers.fallBrace.value = target.fallBrace
			layers.fallHeading.value = target.fallHeading
			layers.fallThrow.value = target.fallThrow
			layers.fallTumble.value = target.fallTumble
			layers.boardSwing.value = target.boardSwing
			layers.jump.value = target.jumpStretch
			layers.lean.value = target.bodyTilt
			layers.recovery.value = target.crashRecovery
			layers.crashCollapse.value = target.crashCollapse
			layers.crashSit.value = target.crashSit
			layers.boardYaw.value = target.boardYaw
			layers.bodyYaw.value = target.bodyYaw
			layers.sway.value = target.bodyTilt
			initialized = true
		end
		local boardSwing = advanceSpring(layers.boardSwing, wantedBoardSwing, 4.8, delta, 0.45)

		-- Quiet riding: nothing held, no edge set, nothing to recover from, and no
		-- more air than the float over a roller.
		local calm = finiteOr(state.air) < 0.3 and not crashed and speed > 6
			and abs(steer) < 0.1 and abs(carve) < 0.15 and holdingCrouch < 0.1
			and abs(finiteOr(state.edge)) < 0.22 and finiteOr(state.slash) < 0.1
			and target.stumble < 0.25
		own.ease += ((if calm then 1 else 0) - own.ease) * (1 - exp(-delta * (if calm then 2.5 else 3.6)))
		-- Smaller the faster the rider is going.
		local show = own.ease * (1 - speedLean * 0.45)
		own.calm = if calm then own.calm + delta else 0
		if own.active == "" and own.calm >= own.gap and target.airborne <= 0 then
			own.active = flourishAfter(own.count)
			own.age = 0
		end
		local move: { [string]: any } = {}
		if own.active ~= "" then
			own.age += delta
			local progress = own.age / FLOURISHES[own.active].seconds
			if progress < 1 then
				move = FLOURISHES[own.active].at(progress)
			else
				own.active = ""
				own.calm = 0
				own.count += 1
				own.gap = flourishGap(own.count)
			end
		end
		local function add(name: string): number
			return finiteOr(move[name]) * show
		end

		-- In the air with nothing held the rider adds a touch of their own, the
		-- other way each jump, and lets it go in time to land square.
		if target.airborne > 0 and not own.wasAirborne then
			own.jumps += 1
		end
		own.wasAirborne = target.airborne > 0
		local falling = finiteOr(state.verticalVelocity) < 0
		local landingSoon = if falling then clamp(1 - (finiteOr(state.air) - 0.25) / 0.7, 0, 1) else 0
		if crashed or target.airborne < 0.05 then
			own.grabLock = 0
			own.grabReleaseAge = 0
		elseif holdingCrouch > 0.25 then
			own.grabLock = 1
			own.grabReleaseAge = 0
		elseif own.grabLock > 0 then
			own.grabReleaseAge += delta
		end
		local timeToSnow = if falling
			then max(0, finiteOr(state.air)) / max(0.5, -finiteOr(state.verticalVelocity))
			else math.huge
		local grabRelease = if falling then clamp(timeToSnow / 0.12, 0, 1) else 1
		local releasedGrab = own.grabLock * (1 - clamp(own.grabReleaseAge / 0.18, 0, 1))
		local grabTarget = target.airborne * max(holdingCrouch, releasedGrab) * grabRelease
		local handsOff = (1 - clamp(abs(finiteOr(state.tweak)) * 3, 0, 1))
			* (1 - holdingCrouch) * (1 - abs(steer))
			* (1 - clamp(abs(finiteOr(state.spinVelocity)) / 2.5, 0, 1))
			* (1 - grabTarget)
		local airStyle = clamp(advanceSpring(layers.airStyle,
			if crashed
				then 0
				else target.airborne * handsOff * (1 - landingSoon)
					* clamp((finiteOr(state.airtime) - 0.1) / 0.25, 0, 1),
			3.2, delta, 0.85), 0, 1)
		local styleSide = if own.jumps % 2 == 0 then -1 else 1

		local styleYaw = add("styleYaw") + styleSide * airStyle * 0.24
		local styleRoll = add("styleRoll") - styleSide * airStyle * 0.07
		local stylePitch = add("stylePitch") - airStyle * 0.05
		-- Idle life: sink a little into each lazy edge change.
		local flow = sin(elapsed * 1.8 + 0.15) ^ 2 * 0.03 * own.ease

		local headLookTarget = target.headLook * (1 - target.airborne * 0.88)
			+ add("headLook") * (1 - target.airborne * 0.65)
		local headLook = advanceSpring(layers.head, headLookTarget,
			if target.airborne > 0.1 then 8 else 5.5, delta, 0.9)
		-- The hips absorb the board's flick while the shoulders stay calm.
		local hipTwist = advanceSpring(layers.hips, (boardSwing + styleYaw) * 0.68, 2.7, delta, 0.88)
		local shoulderTwist = advanceSpring(layers.shoulders,
			target.shoulderTwist + hipTwist * 0.12, 1.45, delta, 0.92)
		local armLag = advanceSpring(layers.arm, -boardSwing * 0.23 - shoulderTwist * 0.4, 1.7, delta, 0.92)
		local clothLag = advanceSpring(layers.cloth, -boardSwing * 0.9 - hipTwist * 0.22, 2.2, delta, 0.9)
		local bodyTilt = advanceSpring(layers.lean, target.bodyTilt, 3.4, delta, 0.92)
		local crouchTarget = clamp(target.crouch + flow + add("crouch") + airStyle * 0.07, 0, 1)
		local crouch = clamp(advanceSpring(layers.crouch, crouchTarget,
			if crouchTarget > layers.crouch.value then 6.5 else 1.9, delta, 0.7), 0, 1)
		local stumble = advanceSpring(layers.stumble, target.stumble, 2.4, delta)
		local grab = advanceSpring(layers.grab, grabTarget,
			if grabTarget > layers.grab.value then 6.4 else 9, delta, 0.9)
		if holdingCrouch <= 0.25 and own.grabReleaseAge > 0 then
			-- A damped spring can still be travelling toward the board for a frame
			-- after the player lets go. Keep the visual hand moving out of the grab
			-- at the release rate instead of letting momentum deepen it once more.
			grab = min(grab, grabTarget)
			layers.grab.value = grab
		end
		-- These are presentation values. Contact still comes straight from the
		-- board physics, but the rider reaches each new shape through their legs,
		-- spine and arms instead of cutting to it on an input edge.
		local jumpStretch = clamp(advanceSpring(layers.jump, target.jumpStretch,
			if target.jumpStretch > layers.jump.value then 4.8 else 3.2, delta, 0.86), 0, 1)
		local airOpen = clamp(advanceSpring(layers.airOpen, target.airOpen,
			if target.airOpen > layers.airOpen.value then 3.4 else 4.5, delta, 0.84), 0, 1)
		local boardTweak = clamp(advanceSpring(layers.boardTweak, target.boardTweak, 5.8, delta, 0.82), -1.35, 1.35)
		local renderAirborne = clamp(advanceSpring(layers.airborne, target.airborne,
			if target.airborne > layers.airborne.value then 10 else 8, delta, 0.92), 0, 1)
		local boardRoll = clamp(advanceSpring(layers.boardRoll, target.boardRoll, 9.5, delta, 0.92), -1.08, 1.08)
		local boardPitch = clamp(advanceSpring(layers.boardPitch, target.boardPitch, 8, delta, 0.92), -0.6, 0.6)
		local foreAft = clamp(advanceSpring(layers.foreAft,
			clamp(target.foreAft + add("foreAft"), -1, 1), 4.2, delta, 0.84), -1, 1)
		local handDrag = clamp(advanceSpring(layers.drag, target.handDrag,
			if target.handDrag > layers.drag.value then 3.8 else 4.6, delta, 0.86), 0, 1)
		-- Physics owns the actual contact heading. The visual board and torso
		-- chase it through a bounded, wrap-safe path so a landing or sign change
		-- cannot cut the rider from one orientation to another.
		local renderBoardYaw = advanceAngle(layers.boardYaw, target.boardYaw,
			if crashed then 9 elseif target.airborne > 0 then 22 else 18, delta)
		local renderBodyYaw = advanceAngle(layers.bodyYaw, target.bodyYaw, if crashed then 8 else 14, delta)
		local fall = if crashed then clamp(advanceSpring(layers.fall, target.fall, 7.8, delta, 0.9), 0, 1) else 0
		if not crashed then
			layers.fall.value = 0
			layers.fall.velocity = 0
		end
		local fallThrow = clamp(advanceSpring(layers.fallThrow, target.fallThrow, 4.5, delta, 0.9), 0, 1)
		local fallTumble = clamp(advanceSpring(layers.fallTumble, target.fallTumble, 6.2, delta, 0.84), -0.75, 0.75)
		local fallBoardLift = clamp(advanceSpring(layers.fallBoard, target.fallBoardLift, 6.8, delta, 0.88), 0, 0.72)
		local crashRecovery = clamp(advanceSpring(layers.recovery, target.crashRecovery, 3.2, delta, 0.9), 0, 1)
		local fallBrace = clamp(advanceSpring(layers.fallBrace, target.fallBrace, 5.2, delta, 0.9), 0, 1)
		local crashCollapse = clamp(advanceSpring(layers.crashCollapse, target.crashCollapse, 5.8, delta, 0.9), 0, 1)
		local crashSit = clamp(advanceSpring(layers.crashSit, target.crashSit, 4.2, delta, 0.9), 0, 1)
		local renderFallHeading = advanceAngle(layers.fallHeading, target.fallHeading, 2.6, delta)

		-- Shoulders open into a turn ahead of the board and counter its flicks.
		local spineTwist = advanceSpring(layers.twist,
			clamp(carve * 0.2 - boardSwing * 0.18 - styleSide * airStyle * 0.2, -0.6, 0.6),
			2.4, delta, 0.8)
		local spineHinge = advanceSpring(layers.hinge,
			clamp(finiteOr(state.compression), 0, 1) * 0.2
				+ clamp(finiteOr(state.bumpImpact), 0, 1) * 0.12 + target.flickBite * 0.1
				+ speedLean * 0.05 + target.breath * 0.012 * own.ease + add("spineHinge"),
			3.4, delta, 0.7)
		local spineSide = advanceSpring(layers.side,
			max(0, bodyTilt) * 0.12 + min(0, bodyTilt) * 0.06 + target.press * 0.14
				+ styleSide * airStyle * 0.08 + add("spineSide"),
			2.6, delta, 0.8)

		-- The arms are loose weight: left behind when the body is pushed up or
		-- dropped, when it tips into a turn, and when the board flicks under it.
		local rising = finiteOr(state.worldVerticalVelocity, finiteOr(state.verticalVelocity))
			- layers.crouch.velocity * 0.8
		local push = if delta > 0 and own.rising ~= nil then clamp((rising - own.rising) / delta, -35, 35) else 0
		if delta > 0 then
			own.rising = rising
		end
		local float = clamp(advanceLoose(layers.float, push, 2, delta, 0.45), -0.28, 0.28)
		local sway = bodyTilt - advanceSpring(layers.sway, bodyTilt, 1.9, delta, 0.5)
		local flickOpposition = clamp(-layers.boardSwing.velocity * 0.045, -0.4, 0.4)
		local swing = advanceSpring(layers.swing,
			-(boardSwing + styleYaw) * (0.5 - renderAirborne * 0.34) + flickOpposition,
			2.2, delta, 0.88)
		local function shown(extra)
			return extra and { x = extra.x * show, y = extra.y * show, out = extra.out * show }
		end
		local wanted = armTargets({
			airborne = renderAirborne,
			airOpen = airOpen,
			airStyle = airStyle,
			collapse = crashCollapse,
			crouch = crouch,
			drift = target.handDrift * own.ease,
			elapsed = elapsed,
			float = float,
			lead = shown(move.lead),
			lift = jumpStretch,
			speed = speedLean,
			stumble = clamp(stumble, 0, 1),
			sway = sway,
			swing = swing,
			switchRiding = truthy(state.switchRiding),
			tilt = bodyTilt * (if truthy(state.switchRiding) then -1 else 1),
			trail = shown(move.trail),
		})
		local wantedArms = { wanted[1], wanted[2] }
		if grab > 0 then
			local free = wantedArms[1]
			wantedArms[1] = table.freeze({
				x = free.x - grab * 0.12,
				y = free.y - grab * 0.16,
				out = free.out - grab * 0.03,
			})
		end
		if not own.armPose then
			own.armPose = {}
			for index, arm in wantedArms do
				own.armPose[index] = {
					x = createSpring(arm.x),
					y = createSpring(arm.y),
					out = createSpring(arm.out),
				}
			end
		end
		local reaching = grab > 0.05 or target.handDrag > 0.45 or target.stumble > 0.35
		local frequency = if reaching then 4.8 else 3.25
		local arms = {}
		for index, arm in wantedArms do
			local springs = own.armPose[index]
			arms[index] = table.freeze({
				x = advanceSpring(springs.x, arm.x, frequency, delta, if reaching then 0.88 else 0.56),
				y = advanceSpring(springs.y, arm.y, if reaching then 4.3 else 3.1, delta, if reaching then 0.88 else 0.56),
				out = advanceSpring(springs.out, arm.out, frequency, delta, if reaching then 0.88 else 0.56),
			})
		end

		local pose = table.clone(target)
		pose.airStyle = airStyle
		pose.armLag = armLag
		pose.arms = table.freeze(arms)
		pose.bodyTilt = bodyTilt
		pose.boardTweak = boardTweak
		pose.boardPitch = boardPitch
		pose.boardRoll = boardRoll
		pose.crashRecovery = crashRecovery
		pose.crashCollapse = crashCollapse
		pose.crashSit = crashSit
		pose.boardSwing = boardSwing
		pose.clothLag = clothLag
		pose.crouch = crouch
		pose.fall = fall
		pose.fallBoardLift = fallBoardLift
		pose.fallBrace = fallBrace
		pose.renderFallHeading = renderFallHeading
		pose.fallThrow = fallThrow
		pose.fallTumble = fallTumble
		pose.flourish = if show > 0.5 then own.active else ""
		pose.foreAft = foreAft
		pose.grab = clamp(grab, 0, 1)
		pose.headLook = headLook
		pose.handDrag = handDrag
		pose.hipTwist = hipTwist
		pose.lean = clamp(bodyTilt / 0.78, -1.04, 1.04)
		pose.shoulderTwist = shoulderTwist
		pose.spineHinge = spineHinge
		pose.spineSide = spineSide
		pose.spineTwist = spineTwist
		pose.stumble = stumble
		pose.jumpStretch = jumpStretch
		pose.renderAirborne = renderAirborne
		pose.renderBoardYaw = renderBoardYaw
		pose.renderBodyYaw = renderBodyYaw
		pose.stylePitch = stylePitch
		pose.styleRoll = styleRoll
		pose.styleYaw = styleYaw
		pose.upperBodyTwist = shoulderTwist
		return table.freeze(pose)
	end

	return table.freeze({
		reset = function()
			layers = createLayers()
			own = createStyle()
			initialized = false
		end,
		step = step,
	})
end

return animation
