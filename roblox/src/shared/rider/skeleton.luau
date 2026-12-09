-- The rider's skeleton: where every joint and body part goes for a rider state and
-- a pose. Lifted out of `update` in src/rider/model3d.js (the three.js rider), in the
-- same order and under the same names, with the cloth and the meshes left behind.
-- Everything is in metres and in the browser scene's axes: x across the hill, y up,
-- z up the hill (down the hill is -z).

local js = require(script.Parent.Parent.js)
local THREE = require(script.Parent.Parent.three)
local legs = require(script.Parent.legs)
local planing = require(script.Parent.planing)
local rig = require(script.Parent.rig)
local terrain3d = require(script.Parent.Parent.mountain.terrain3d)
local park = require(script.Parent.Parent.mountain.park)

local skeleton = {}

local LEG_COMPRESS, LEG_REACH = legs.LEG_COMPRESS, legs.LEG_REACH
local REST_ARMS, SHOULDER_SPAN = rig.REST_ARMS, rig.SHOULDER_SPAN

local clamp = js.clamp
local isFinite = js.isFinite
local orDefault = js.orDefault
local sign = js.sign
local truthy = js.truthy
local abs, sin, cos, atan, atan2, acos, exp, sqrt, pi = math.abs, math.sin, math.cos, math.atan,
	math.atan2, math.acos, math.exp, math.sqrt, math.pi

-- finiteOr(value, fallback = 0)
local function finiteOr(value: any, fallback: number?): number
	if isFinite(value) then
		return value
	end
	return if fallback == nil then 0 else fallback
end

-- Hip height over the board with the legs fully folded, and the most it can be.
local HIP_LOWEST = 1.04
local HIP_TALLEST = 1.6
-- Hip height standing easy. The rider rides tall, on nearly straight legs; when
-- the snow drops away further than those legs can follow, the hips come down
-- with the board rather than the legs growing.
local HIP_STANDING = 1.56
-- Keep the old suspension through a normal stance, then cap the deepest hip drop at 50 cm.
local function crouchDrop(crouch: number): number
	return math.min(0.5, math.max(0, crouch - 0.22) ^ 1.15)
end
-- The share of their length the legs straighten to on the snow, and in the air.
local KNEE_SOFT = 0.97
local KNEE_STRAIGHT = 0.995
-- Bone lengths in metres. Thigh and shin are a touch longer than the tallest
-- stance needs, so the knees stay soft even at full stretch.
local THIGH = 0.705
local SHIN = 0.685
local UPPER_ARM = 0.4
local FOREARM = 0.36
local PALM = 0.09
-- Joints, measured from the hips (the body's origin) with the chest facing +x.
local HIP_SOCKET = 0.12
local WAIST = 0.17
local SHOULDER_HEIGHT = 0.5
local NECK_HEIGHT = 0.63
local ANKLE = table.freeze({ height = 0.2, stance = 0.42 })
-- How far the shoulders open down the hill from square across the board, and how
-- much squarer than that the hips sit.
local STANCE_OPEN = 0.48
local HIP_CLOSE = 0.2
-- How the rider stands on a hill, as shares of its grade (0 is plumb, 1 square to
-- the slope). Plumb: the hips stay over the middle of the board and the body
-- stacks straight up over the hips.
local SLOPE_HIPS = 0
local SLOPE_LEAN = 0
-- Radians the rider tips into a turn at full lean.
local INCLINE = 0.72
local NECK_REACH = 1.25
local HEAD_QUICKNESS = 12
-- As far round from the shoulders as the hips can turn.
local SPINE_TWIST = 0.8
-- Share of its full length an arm reaches: a free arm keeps a soft elbow, and only
-- a hand going for the board or the snow straightens it. Nothing ever stretches.
local FREE_REACH = 0.94
local FULL_REACH = 0.985
local ARM = UPPER_ARM + FOREARM + PALM
local LEG = THIGH + SHIN

-- The rider's own bone lengths, for whoever fits another body to these joints.
-- (`forearm` runs to the middle of the hand, where the `hands` joint is.)
skeleton.SIZES = table.freeze({
	thigh = THIGH,
	shin = SHIN,
	upperArm = UPPER_ARM,
	forearm = FOREARM + PALM,
	ankleHeight = ANKLE.height,
	stance = ANKLE.stance,
	-- (Read by the body that falls, shared/rider/ragdoll, which is built to these.)
	hipSocket = HIP_SOCKET,
	waist = WAIST,
	shoulderHeight = SHOULDER_HEIGHT,
	neckHeight = NECK_HEIGHT,
	neckForward = 0.012,
})

local function normalizeAngle(angle: number): number
	return atan2(sin(angle), cos(angle))
end

local UP = THREE.Vector3.new(0, 1, 0)
local ACROSS = THREE.Vector3.new(1, 0, 0)
local ALONG = THREE.Vector3.new(0, 0, 1)

local scratch = {
	axis = THREE.Vector3.new(),
	bend = THREE.Vector3.new(),
}

-- Where the knee or elbow sits between `root` and `tip` for bones of the given
-- lengths, bending toward `pole`. Out of reach, both bones stretch together.
local function solveJoint(joint, root, tip, upper: number, lower: number, pole)
	local axis = scratch.axis:subVectors(tip, root)
	local reach = math.max(1e-4, axis:length())
	axis:divideScalar(reach)
	local stretch = math.max(1, reach / ((upper + lower) * 0.999))
	local near = upper * stretch
	local far = lower * stretch
	local along = clamp((near * near - far * far + reach * reach) / (2 * reach), -near, near)
	local bend = scratch.bend:copy(pole):addScaledVector(axis, -pole:dot(axis))
	if bend:lengthSq() < 1e-8 then
		bend:copy(if abs(axis.y) < 0.9 then UP else ACROSS)
	end
	bend:normalize()
	return joint:copy(root):addScaledVector(axis, along)
		:addScaledVector(bend, sqrt(math.max(0, near * near - along * along)))
end

-- Not the browser's: the grab is a backside one. The hand leading the rider takes
-- the heel edge between the feet, a little toward the one going first (in the
-- board's own space, as it is riding nose first: riding switch it is the mirror),
local GRAB_ANCHOR = THREE.Vector3.new(-0.19, 0.09, -0.1)
-- and the board comes up to it: the knees fold until it is `below` the hips and
-- `behind` them (metres, along the rider's own lean), tipped `roll` radians heel
-- edge up and turned `yaw` radians, nose toward their back. (Seen from behind and
-- above, where the game looks from, that shows the most of the board: flatter it
-- is hidden under the rider, and steeper it is on edge to the camera.) The chest
-- comes up off the knees to `hinge`, and the rider reaches down to the board
-- sideways: the front shoulder dips by `bend`, and by up to `reach` more if the
-- arm is still short.
local GRAB = table.freeze({ below = 0.42, behind = 0.2, roll = 0.5, yaw = 0.5, hinge = 0.1, bend = 0.45,
	reach = 0.35 })
-- Where the hand that is free goes meanwhile, from its own shoulder (x toward the
-- toes, y up, out away from the body): thrown up and out in front of them, where
-- it shows against the sky from behind and does not hide the head.
local GRAB_FREE = table.freeze({ x = 0.35, y = 0.45, out = 0.5 })
-- Not the browser's either: the hand laid on the snow in a carve is the one on
-- the side of the rider the snow is on. A lean this far either way (the pose's
-- lean) has changed the hands over; between, they share it.
local EDGE_CHANGE = 0.25
-- A board that skips off the snow does not snatch the hand up off it: with the
-- board up to `from` metres clear the hand is held to the snow as it was. Over the
-- next `over` metres it lets go: the snow has fallen away below, and wherever the
-- hand is still sent, it is carried there and holds nothing.
local SKIP = table.freeze({ from = 0.08, over = 0.3 })
-- At speed the snow ripples by under a hand, several times a second. The hand skims
-- it: it settles to where the snow lies over `hand` seconds, measured from the line
-- the hips ride (so that a bump the whole rider goes over lifts it with them) and
-- from the hill's own grade (so that a hand carried across the hill is not waited
-- for). A crest that comes up under it faster than that lifts it, once it is
-- `sink` metres over where the hand is held. The body it hangs from is slower
-- still to fold and sit down to the snow (`body` seconds), and leaves the arm
-- `room` metres to ride the ripples with.
local SKIM = table.freeze({ hand = 0.12, body = 0.4, room = 0.03, sink = 0.08 })
-- Laid on the snow, a hand is never nearer the middle of the board than this
-- (metres across it, toward the edge the rider is on): beside the board, not on it.
local BESIDE_BOARD = 0.4
-- To lay a hand on the snow they sit down: by up to `toeSit` metres facing it, and
-- `sit` on the heels, where the snow is behind them. There they also tip `lean`
-- radians further in and dip the shoulder that is nearer it by `bend`.
local LAY = table.freeze({ lean = 0.12, bend = 0.4, sit = 0.4, toeSit = 0.22 })
-- Where the head hinges on the chest, in the chest's own space.
local HEAD_AT = THREE.Vector3.new(0.012, NECK_HEIGHT, 0)
-- The board's four contact corners in the air or in a crash, and riding ([x, z]).
local BOARD_CORNERS = { { -0.16, -1.02 }, { 0.16, -1.02 }, { -0.16, 1.02 }, { 0.16, 1.02 } }
local RIDING_CORNERS = { { 0.2, 0.97 }, { -0.2, 0.97 }, { 0.2, -0.97 }, { -0.2, -0.97 } }

local JOINT_NAMES = { "hips", "knees", "ankles", "shoulders", "elbows", "hands" }
local PART_NAMES = { "board", "body", "pelvis", "chest", "head" }

-- How far each joint's padding keeps it off the snow when the rider is down.
local function contactRadius(name: string): number
	return if name == "hands" then 0.1
		elseif name == "elbows" or name == "ankles" then 0.075
		elseif name == "knees" then 0.12
		elseif name == "hips" or name == "shoulders" then 0.14
		else 0
end

local function pair()
	return { THREE.Vector3.new(), THREE.Vector3.new() }
end

local NOTHING = table.freeze({})

-- 0 to 1, leaving 0 and arriving at 1 without a start or a stop.
local function ease(share: number): number
	local t = clamp(share, 0, 1)
	return t * t * (3 - 2 * t)
end
local DEFAULT_NORMAL = table.freeze({ x = 0, y = 1, z = -0.35 })

--[[
	The ground the scene gives the rider each frame: the snow under them, its normal,
	and the line the board planes along (`render` in src/mountain/world3d.js, where it
	calls `rider.update`). The browser also presses a rut into its snow mesh and stands
	the rider in it; this snow is not pressed, so the rider stands on its surface.
	Last comes the game's own: how high the snow really is anywhere near them, for a
	hand laid on it.
]]
function skeleton.footing(state, pose)
	local position = state.position
	local distance = if position and isFinite(position.downhill) then position.downhill else 0
	local across = if position and isFinite(position.across) then position.across else 0
	local surface = state.surface
	local boardYaw = if isFinite(pose.boardYaw) then pose.boardYaw else orDefault(js.number(state.boardYaw), 0)
	-- (On a rail's or a box's deck the board stands on the deck's line, mountain/park.)
	local deck = park.deckLine(state)
	return terrain3d.snowSurfaceHeight(across, distance, surface),
		terrain3d.snowSurfaceNormal(across, distance, surface),
		planing.planeBoard(deck or function(x, d)
			return terrain3d.snowSurfaceHeight(x, d, surface)
		end, across, distance, boardYaw),
		-- (How high the snow really is at a place measured from the rider.)
		function(x: number, z: number): number
			return terrain3d.snowSurfaceHeight(across + x, distance - z, surface)
		end
end

--[[
	A skeleton built the way a person is: fixed-length bones (hips on the physics body,
	a chest that hinges over them, legs and arms that reach between body and board).
	Nothing stretches: if a hand or a foot cannot reach, the body folds or the hand
	stops short. The chest faces +x, so a regular rider's lead shoulder points down
	the hill.

	`update(state, pose, groundHeight, groundNormal, plane, real)` returns the skeleton's
	one frame, written over on every call:
	  origin  where the rider stands in the scene (x across, 0, z = -downhill)
	  joints  hips, knees, ankles, shoulders, elbows, hands: each a pair, lead side
	          first, measured from the origin
	  parts   board, body (the hips), pelvis, chest, head: each a `position` from the
	          origin and a `rotation` (a quaternion)
	  sent    for each hand, how far (0 to 1) it is sent to the board or the snow
	  holds   for each hand, how far (0 to 1) it is held there and not just
	          carried on its arm (with the board well off the snow, a hand sent to
	          the snow is carried)
	  grips   for each hand, the place it is held to (a held hand's only): on the
	          board, or on the snow's own surface
	  onSnow  for each hand, how much of its hold (0 to 1) is to the snow
	  rise    for each hand, how far the snow where it is laid stands over `snow`
	          there (under it, when less than nothing): nothing for a hand not on
	          the snow, or when nobody said how high the snow really is
	  snow    the snow as the skeleton read it: its `height` under the origin and
	          how far it rises each metre along `x` and `z`
	A skeleton remembers between frames how the board left the snow and where the head
	was looking, so each rider needs their own.
]]
function skeleton.create()
	local board = { position = THREE.Vector3.new(), quaternion = THREE.Quaternion.new() }
	local body = { position = THREE.Vector3.new(), quaternion = THREE.Quaternion.new() }
	local pelvis = { quaternion = THREE.Quaternion.new() }
	local chest = { quaternion = THREE.Quaternion.new() }
	local head = { quaternion = THREE.Quaternion.new() }
	-- Everything that goes over when the rider falls: the board and all of them.
	local rigLift = 0

	-- The skeleton, in the rig's own space, lead side first.
	local joints = { hips = pair(), knees = pair(), ankles = pair(),
		shoulders = pair(), elbows = pair(), hands = pair() }
	local takeoffPitch = -0.35
	local takeoffRoll = 0
	local standGrade = 0.35
	local lastElapsed = 0 / 0
	local gaze = THREE.Quaternion.new()
	local v = {}
	for _, name in { "anchor", "drag", "edge", "front", "heel", "nose", "offset", "point", "pole", "reach", "right",
		"thrown", "toe", "travel", "tumble", "upright", "waist" } do
		v[name] = THREE.Vector3.new()
	end
	local q = {}
	for _, name in { "chest", "fall", "hips", "lean", "look", "pelvis", "slope", "spin", "tip", "turn", "yaw" } do
		q[name] = THREE.Quaternion.new()
	end

	local frame = { origin = THREE.Vector3.new(), joints = {}, parts = {}, sent = { 0, 0 }, holds = { 0, 0 },
		grips = pair(), onSnow = { 0, 0 }, rise = { 0, 0 }, snow = { height = 0, x = 0, z = 0 } }
	-- How much of a hand on the snow is each hand's, and where each goes down.
	local share = { 0, 0 }
	local touch = pair()
	-- How high the snow under each hand lay over the line the hips ride, as the
	-- hand had settled to it a frame ago and as it settles to it in this one;
	-- and the same for the body that sits down to it.
	local skimmed = { 0 / 0, 0 / 0 }
	local skimming = { 0 / 0, 0 / 0 }
	local seated = { 0 / 0, 0 / 0 }
	local seating = { 0 / 0, 0 / 0 }
	for _, name in JOINT_NAMES do
		frame.joints[name] = pair()
	end
	for _, name in PART_NAMES do
		frame.parts[name] = { position = THREE.Vector3.new(), rotation = THREE.Quaternion.new() }
	end

	--[[
		`groundHeight` and `groundNormal` are the snow right under the rider, which the
		body's height is measured from. `plane`, when given, is where the snow carries
		the board (see planing.luau): the board rides that, and the legs take up the
		difference. `real(x, z)`, when given, is how high the snow really is at a place
		measured from the rider: a metre out to the side it is not where the snow under
		the board leans to, and a hand laid on the snow is laid on that.
	]]
	local function update(state, pose, groundHeight: number?, groundNormal, plane, real: ((number, number) -> number)?)
		state = state or NOTHING
		pose = pose or NOTHING
		groundHeight = groundHeight or 0
		groundNormal = groundNormal or DEFAULT_NORMAL
		local position = state.position
		local across = finiteOr(position and position.across)
		local downhill = finiteOr(position and position.downhill)
		local air = math.max(0, finiteOr(state.air))
		local heading = finiteOr(state.heading)
		local boardYaw = finiteOr(pose.renderBoardYaw,
			finiteOr(pose.boardYaw, finiteOr(state.boardYaw, heading)))
		local visibleAir = clamp(finiteOr(pose.renderAirborne,
			finiteOr(pose.airborne, clamp(air / 0.25, 0, 1))), 0, 1)
		local boardTweak = if visibleAir > 0.02
			then clamp(finiteOr(pose.boardTweak), -1.35, 1.35) else 0
		-- A touch of board angle the rider adds for style; it never steers.
		local styleYaw = clamp(finiteOr(pose.styleYaw), -0.4, 0.4)
		local bodyYaw = finiteOr(pose.renderBodyYaw,
			finiteOr(pose.bodyYaw, finiteOr(state.torsoYaw, heading)))
		local jumpStretch = clamp(finiteOr(pose.jumpStretch), 0, 1)
		local grab = clamp(finiteOr(pose.grab), 0, 1) * clamp(air / 0.12, 0, 1) *
			(1 - finiteOr(pose.fall))
		-- A grab comes on in stages (shared/rider/transitions): `grab` is how far the
		-- board is drawn up, and the pose may say how far the front hand has closed
		-- on it and how far the free arm is thrown. A pose that does not say has
		-- them go with the board. (The arm may still be coming down after landing.)
		local grabReach = if isFinite(pose.grabReach)
			then clamp(pose.grabReach, 0, 1) * clamp(air / 0.12, 0, 1) * (1 - clamp(finiteOr(pose.fall), 0, 1))
			else grab
		-- The hand that grabs is the one leading them: the one over the nose riding
		-- nose first, the one over the tail riding switch, and the grab is the same
		-- grab in a mirror. Which way they ride is the rules' to say, and they change
		-- it only on the snow: a board spun round in the air does not change hands.
		local grabHand = if truthy(state.switchRiding) then 2 else 1
		-- (Which way along the board the foot going first is: -1 the nose, 1 the tail.)
		local grabFore = if grabHand == 2 then 1 else -1
		local grabThrow = if isFinite(pose.grabThrow)
			then clamp(pose.grabThrow, 0, 1) * (1 - clamp(finiteOr(pose.fall), 0, 1))
			else grab
		local stumble = clamp(finiteOr(pose.stumble), 0, 1)
		-- How far down the rider is in a fall (1 is flat on the snow), and how they
		-- went: thrown onto their "front" or "back", or sat down ("sit").
		local fall = clamp(finiteOr(pose.fall), 0, 1)
		local fallBrace = clamp(finiteOr(pose.fallBrace, fall), 0, 1)
		local fallKind = if pose.fallKind == "back" or pose.fallKind == "sit" then pose.fallKind else "front"
		local fallSide = orDefault(sign(finiteOr(pose.fallSide)), 1)
		local fallThrow = clamp(finiteOr(pose.fallThrow, fall), 0, 1)
		local fallYawCarry = clamp(finiteOr(pose.fallYawCarry), 0, 0.99)
		local recovery = clamp(finiteOr(pose.crashRecovery), 0, 1)
		local fallSlide = clamp(finiteOr(pose.fallSlide), 0, 1)
		local fallTumble = clamp(finiteOr(pose.fallTumble), -0.75, 0.75)
		local fallBoardLift = clamp(finiteOr(pose.fallBoardLift), 0, 0.72)
		local down = fall * fall * (3 - 2 * fall)
		-- Which side of the line of travel the toes are on: +1 riding regular, -1
		-- riding switch, passing through 0 with the board square across the hill.
		local toes = clamp(cos(normalizeAngle(boardYaw - heading)) * 3, -1, 1)
		local standing = clamp(finiteOr(pose.crouch, 0.3), 0, 1)
		local crouch = standing + ((if fallKind == "sit" then 1 else 0.55) - standing) * down
		local lean = clamp(finiteOr(pose.bodyTilt, finiteOr(pose.lean) * 0.55), -0.8, 0.8) * (1 - down)
		-- A hand goes down to the snow on the inside of the turn: `inward` is which
		-- way that is (+1 to the right of the way they are going), and `facing`
		-- whether their chest is to it (1 on the toes, 0 on the heels). Both ease
		-- through a change of edge. Which hand it is comes of how they stand: see
		-- `share`, below.
		local inward = clamp(lean / EDGE_CHANGE, -1, 1)
		local facing = 0.5 + 0.5 * inward * toes
		-- (The game brings the hand down and up at its own pace, shared/rider/transitions,
		-- and says how far down it is: `handDown`, which holds through a board that
		-- skips off the snow. A pose that says only how far the hand is sent is the
		-- browser's, and drops it the moment the board is off the snow.)
		local drag = if isFinite(pose.handDown) then clamp(pose.handDown, 0, 1) * (1 - down)
			elseif air <= 0.05 then clamp(finiteOr(pose.handDrag), 0, 1) * (1 - down)
			else 0
		-- Riding low enough in it, they commit to laying the hand there: sitting down
		-- to it as far as the pose says (`handLaid`), or as the hand goes down.
		local laid = if isFinite(pose.handLaid) then clamp(pose.handLaid, 0, 1) * (1 - down)
			else ease((drag - 0.6) / 0.4)
		-- The hips sit on the physics body: leg travel moves them, not the board.
		local legOffset = clamp(finiteOr(pose.legOffset), -LEG_COMPRESS, LEG_REACH)
		local legFold = clamp(-legOffset / LEG_COMPRESS, 0, 1)
		local snowResponse = clamp(finiteOr(pose.snowResponse), 0, 1)
		-- How high the rider stands before the legs work: leg travel comes on top.
		local hipHeight = clamp(HIP_STANDING - crouchDrop(crouch) + jumpStretch * 0.22 +
			grab * 0.02 - snowResponse * (if air > 0 then 0 else 0.08) - drag * 0.06 +
			clamp(finiteOr(pose.spray), 0, 1) * 0.05,
			HIP_LOWEST, HIP_TALLEST)
		local ridingHeight = groundHeight + air
		local normalY = math.max(0.2, finiteOr(groundNormal.y, 1))
		local function snowAt(point): number
			return groundHeight -
				(finiteOr(groundNormal.x) * point.x + finiteOr(groundNormal.z, -0.35) * point.z) / normalY
		end
		local carried = plane ~= nil and isFinite(plane.height)
		-- Without a planing line the board lies on the snow under the rider: tipped
		-- nose-up by how the snow rises toward its nose, and toe-edge-up by how it
		-- rises toward its toes, whichever way round the board is.
		local riseX = -finiteOr(groundNormal.x) / normalY
		local riseZ = -finiteOr(groundNormal.z, -0.35) / normalY
		local slopePitch = if carried then finiteOr(plane.pitch)
			else atan(riseX * sin(boardYaw) - riseZ * cos(boardYaw))
		local slopeRoll = if carried then finiteOr(plane.roll)
			else atan(riseX * cos(boardYaw) + riseZ * sin(boardYaw))
		-- In deep snow at speed the nose rides up a touch.
		local noseFloat = if air <= 0.02 and state.surface == "powder"
			then clamp(finiteOr(state.speed) / 18, 0, 1) * 0.045 else 0
		if air <= 0.02 then
			takeoffPitch = slopePitch
			takeoffRoll = slopeRoll
			-- The hill's smooth grade, so ripples in the snow never rock the body.
			standGrade = finiteOr(state.slopeGrade, -finiteOr(groundNormal.z, -0.35) / normalY)
		end
		local elapsed = finiteOr(state.elapsed, 0 / 0)
		local passed = elapsed - lastElapsed
		lastElapsed = elapsed
		-- Seconds since the last frame, or none when this pose stands on its own.
		local delta = if passed > 0 and passed < 0.1 then passed else 0

		rigLift = 0
		-- Thrown across its line of travel the board skids on the edge behind it: the
		-- edge going first is lifted clear, or it would catch.
		local skidRoll = if air > 0.02 then 0 else -sin(boardYaw + styleYaw - heading) * 0.42 *
			clamp(finiteOr(state.speed) / 10, 0, 1)
		-- On the snow the board sits where the snow carries it; leaving it, it eases
		-- up to the rider's own height.
		local lifted = clamp(air / 0.3, 0, 1)
		local crashHeading = finiteOr(pose.renderFallHeading, finiteOr(pose.fallHeading, heading))
		local crashed = truthy(state.crashed)
		-- The crash board remains bound to the rider's boots. The caught edge is a
		-- brief pivot, not a free-floating prop: the far edge rises, then the board
		-- comes down with the rider into the slide.
		local crashAge = if crashed then clamp(2 - finiteOr(state.crashTimer), 0, 2) else 0
		local crashEnergy = clamp((finiteOr(state.crashSpeed, finiteOr(state.speed)) - 6) / 22, 0, 1)
		-- The binding tug has one smooth beat. It never keeps rotating once the
		-- rider has hit the snow, which is what makes a board feel attached.
		local crashTumble = if crashed
			then sin(clamp(crashAge / (0.55 + crashEnergy * 0.18), 0, 1) * pi / 2)
			else 0
		local crashHold = if crashed
			then clamp((finiteOr(state.crashTimer) - 0.35) / 1.55, 0, 1) * (1 - recovery)
			else 0
		local crashBindingLift = if crashed
			then clamp(fallBoardLift * 0.24 + down * (0.025 + crashEnergy * 0.055) *
				(1 - recovery * 0.6), 0, 0.17)
			else 0
		local ridingBoardRoll = clamp(-finiteOr(pose.boardRoll) * toes + skidRoll - clamp(finiteOr(pose.styleRoll), -0.3, 0.3) +
			(if air > 0.02 then takeoffRoll else slopeRoll), -1.1, 1.1)
		-- The board catches an edge at impact, then returns most of the way toward
		-- its base for the slide. The numbers are deliberately constrained: a
		-- snowboard can lever around an edge, but the bindings prevent a helicopter.
		local caughtEdge = (1 - fallSlide) * (if fallKind == "sit" then 0.12 else 0.3)
		local boardKick = clamp(crashBindingLift / 0.16, 0, 1)
		local boardWobble = sin(finiteOr(state.elapsed) * 13 + fallSide * 0.7) *
			crashHold * 0.035
		local crashBoardRoll = clamp(fallSide * down * (0.08 + caughtEdge) +
			fallTumble * 0.14 + fallSide * boardKick * 0.48 +
			fallSide * crashTumble * (0.14 + crashEnergy * 0.12) + boardWobble, -0.72, 0.72)
		local crashBoardPitch = (if fallKind == "sit" then -0.05
			else (if fallKind == "front" then 0.12 else -0.12)) * down * (1 - fallSlide * 0.8) +
			fallTumble * 0.12 + (if fallKind == "front" then 1 else -1) *
				boardKick * 0.28 +
			-- A direct front impact pivots around the nose, bringing the board's tail
			-- up with the rider instead of pinning it beneath a faceplant.
			(if not truthy(caughtEdge) and fallKind == "front" then down * 0.28 * (1 - fallSlide * 0.5) else 0) +
			boardWobble * 0.3
		-- Lift the board's centre only by the distance created when it pivots around
		-- its snow-side edge. This makes the board visibly unlevel without levitating.
		local edgePivotLift = 0.16 * sin(abs(crashBoardRoll))
		local nosePivotLift = 0.22 * sin(abs(crashBoardPitch))
		local boardTrail = crashBindingLift * (if fallKind == "front" then 0.22 else -0.16)
		board.position:set(
			sin(crashHeading) * boardTrail,
			(if carried then plane.height + air + (groundHeight - plane.height) * lifted else ridingHeight) +
				0.035 + crashBindingLift + edgePivotLift + nosePivotLift,
			-cos(crashHeading) * boardTrail
		)
		board.quaternion:setFromEuler(
			-- Everything that lifts "the front" of the board lifts the end going first:
			-- the nose riding regular, the tail riding switch.
			clamp((if air > 0.02 then takeoffPitch else slopePitch) + toes * (noseFloat +
				finiteOr(pose.boardPitch) + finiteOr(pose.press) * 0.15 +
				clamp(finiteOr(pose.stylePitch), -0.25, 0.25)) + crashBoardPitch, -0.8, 0.8),
			-boardYaw - boardTweak - styleYaw,
			-- The edge inside the turn bites and the outside one lifts clear. Toes are
			-- on the +x edge, so a toe-side roll tips that edge down into the snow.
			clamp(ridingBoardRoll + crashBoardRoll, -0.82, 0.82),
			"YXZ"
		)
		-- Resolve the actual board volume against the slope before the legs solve.
		-- A lifted crash board may clear the snow, but none of its four contact
		-- corners may tunnel through it and leave a visually impossible phasing cut.
		local function clearBoard()
			local boardClearance = math.huge
			for _, corner in BOARD_CORNERS do
				v.point:set(corner[1], -0.045, corner[2]):applyQuaternion(board.quaternion):add(board.position)
				boardClearance = math.min(boardClearance, v.point.y - snowAt(v.point))
			end
			if boardClearance < -0.012 then
				board.position.y += -0.012 - boardClearance
			end
		end
		if crashed or air > 0.02 then
			clearBoard()
		end
		-- The feet are in the bindings, wherever the board is.
		local function bind()
			v.toe:copy(ACROSS):applyQuaternion(board.quaternion)
			v.nose:copy(ALONG):negate():applyQuaternion(board.quaternion)
			for side = 1, 2 do
				joints.ankles[side]:set(0, ANKLE.height, (if side == 2 then 1 else -1) * ANKLE.stance)
					:applyQuaternion(board.quaternion):add(board.position)
			end
		end
		bind()

		-- The body stands square to the hill and tips into the turn as one line from
		-- the board up, about the line of travel; only then does it turn and fold.
		-- The shoulders open toward the way the rider is going, switch or not.
		local yaw = STANCE_OPEN * toes - bodyYaw + finiteOr(pose.upperBodyTwist) * 0.09
		v.travel:set(sin(heading), 0, -cos(heading))
		v.right:set(cos(heading), 0, sin(heading))
		local pitch = atan(standGrade)
		q.slope:setFromAxisAngle(ACROSS, -pitch * SLOPE_LEAN)
		q.lean:setFromAxisAngle(v.travel, lean * INCLINE + inward * (drag * 0.1 + laid * (1 - facing) * LAY.lean))
		q.turn:setFromEuler(
			toes * (-math.max(0, crouch - 0.3) * 0.06 - finiteOr(pose.foreAft) * 0.04 +
				finiteOr(pose.press) * 0.1) + stumble * 0.07,
			yaw,
			0,
			"YXZ")
		body.quaternion:copy(q.lean):multiply(q.slope):multiply(q.turn)
		-- The lean back up the hill is from the waist: the hips stay with the legs.
		q.hips:setFromAxisAngle(ACROSS, -pitch * SLOPE_HIPS):premultiply(q.lean):multiply(q.turn)
		-- A crash is not a rigid-body somersault around the board. The bindings keep
		-- the board on the snow while the hips collapse toward it and the torso rolls
		-- down independently. This keeps knees, hands, and board in a human pose.
		q.fall:identity()
		if down > 0 then
			local thrownAt = finiteOr(pose.renderFallHeading, finiteOr(pose.fallHeading, heading))
			v.thrown:set(sin(thrownAt), 0, -cos(thrownAt))
			v.front:copy(ACROSS):applyQuaternion(body.quaternion):setY(0):normalize()
			local facing = if fallKind == "back" then -1 else 1
			local turn = if fallKind == "sit" then 0 else atan2(
				v.front.z * v.thrown.x * facing - v.front.x * v.thrown.z * facing,
				(v.front.x * v.thrown.x + v.front.z * v.thrown.z) * facing
			)
			-- The torso keeps its incoming yaw through the spill. Sliding direction
			-- and body direction are allowed to differ; turning the torso to match
			-- the slide is the robotic snap-to-straight players can immediately see.
			q.spin:setFromAxisAngle(UP, turn * down * (1 - fallYawCarry))
			local grade = -(finiteOr(groundNormal.x) * v.thrown.x +
				finiteOr(groundNormal.z, -0.35) * v.thrown.z) / normalY
			-- A seated overload stays almost upright on its heels. Front/back falls
			-- settle chest- or back-down along the slope, with a brief speed-driven
			-- pitch that dies away before the slide.
			local over = if fallKind == "sit"
				-- An overload puts the rider on their heels; it is a seated slide, not
				-- a miniature backflip. The folded spine supplies the lean here.
				then 0
				else pi / 2 - atan(grade) - 0.1
			v.tumble:crossVectors(UP, v.thrown):normalize()
			q.fall:setFromAxisAngle(v.tumble, over * down + fallTumble):multiply(q.spin)
			body.quaternion:premultiply(q.fall)
			q.hips:premultiply(q.fall)
		end
		-- The hips swing in over the edge on legs that keep their bend.
		v.upright:set(0, cos(pitch * SLOPE_HIPS), -sin(pitch * SLOPE_HIPS))
		local function standAt(height: number)
			body.position:copy(v.upright):multiplyScalar(height / v.upright.y)
				:applyQuaternion(q.lean)
				:addScaledVector(v.offset:copy(v.nose):setY(0), finiteOr(pose.foreAft) * 0.08 * toes)
				:addScaledVector(v.right, sign(lean) * finiteOr(pose.hipCountershift) * (1 - down))
			body.position.y += ridingHeight
		end
		-- The legs lengthen through the initial roll as the board is pulled after the
		-- rider, then fold into a safe slide. They should not behave like springs
		-- permanently squashing under a board nailed to the snow.
		local tumbleLegReach = math.min(0.22, abs(fallTumble) * 0.18 + fallBoardLift * 0.16)
		local fallenHipHeight = (if fallKind == "sit" then 0.5 elseif fallKind == "front" then 0.46 else 0.52) +
			tumbleLegReach
		-- Roll up through a usable kneel before standing. This lengthens the legs in
		-- a deliberate second stage instead of reversing a crumpled fall pose.
		local kneelingHipHeight = math.max(fallenHipHeight, hipHeight * 0.76)
		local recoveryHipHeight = fallenHipHeight +
			(kneelingHipHeight - fallenHipHeight) * recovery
		local standing = hipHeight + (recoveryHipHeight - hipHeight) * down
		standAt(standing)
		if down > 0 then
			-- The hips leave the board's centre before the torso reaches the snow. A
			-- front edge catch carries them down the hill; a heel-side fall sends them
			-- back over the tail. This is what stops the fall reading as a bow.
			local throwDistance = if fallKind == "front" then 0.62
				elseif fallKind == "back" then -0.46 else -0.12
			body.position:addScaledVector(v.thrown, throwDistance * fallThrow * down)
		end

		-- Hips follow the board as far as a spine twists; the shoulders stay quiet.
		local swing = if isFinite(pose.hipTwist) then pose.hipTwist
			else clamp(normalizeAngle(boardYaw + boardTweak + styleYaw - bodyYaw) * 0.68, -1, 1)
		local shoulderTurn = -finiteOr(pose.spineTwist)
		local toeSide = clamp(lean * toes / 0.6, 0, 1)
		local heelSide = clamp(-lean * toes / 0.6, 0, 1)
		-- How far the chest folds forward over the hips; the hips tip with it a little.
		-- On the toes the rider opens up into one long line; on the heels they sit
		-- back and the chest comes forward to balance.
		-- (Throwing spray, the rider opens up and stands a little taller.)
		local spraying = clamp(finiteOr(pose.spray), 0, 1) * (1 - down)
		-- (All the way down, the chest comes over the knees: that is how the rider
		-- ducks under something. The game brings that on at its own pace and says
		-- how far over it is, shared/rider/transitions: `duck`.)
		local duckHinge = if isFinite(pose.duck) then clamp(pose.duck, 0, 1) * 0.56
			else clamp((crouch - 0.6) / 0.26, 0, 1) * 0.56 *
				(1 - clamp(air / 0.25, 0, 1))
		local hinge = clamp((0.08 + crouch * 0.4 + math.max(0, crouch - 0.7) + legFold * 0.14 +
			duckHinge - spraying * 0.08) * (1 - toeSide * 0.7) -
			toeSide * 0.12 + heelSide * 0.38 + drag * 0.1 * facing - jumpStretch * 0.16 +
			stumble * 0.12 * (1 - down) + finiteOr(pose.spineHinge), -0.3, 1.35)
		-- Grabbing, the chest opens up over the board instead of folding onto the knees.
		hinge += (GRAB.hinge - hinge) * grab
		-- Thrown down, the body lands long; only a seated overload folds over the
		-- knees. Keeping front/back falls straight prevents the familiar robot bow.
		local impactHinge = if fallKind == "sit" then 1.25 elseif fallKind == "back" then 0.04 else -0.06
		hinge += (impactHinge - hinge) * down
		-- On the way up the rider plants their weight over bent knees, then opens the
		-- chest only once the board has come back under them.
		hinge += (0.82 - hinge) * recovery * down * (1 - recovery * 0.5)
		-- Folding at the waist carries an open chest partly down the hill; the chest
		-- tips back toward the uphill shoulder just enough to take that out. Uphill is
		-- the tail riding regular, the nose riding switch.
		-- (Grabbing, it is the leading shoulder that dips, toward the hand on the board.)
		-- (The game has them settle onto the snow at its own pace, and says how far
		-- they have: `planted`, shared/rider/transitions.)
		local sideBend = grabFore * grabReach * GRAB.bend + finiteOr(pose.spineSide) +
			toes * hinge * 0.45 * (1 - down) *
				(if isFinite(pose.planted) then clamp(pose.planted, 0, 1) else 1 - clamp(air / 0.3, 0, 1))
		local function fold()
			pelvis.quaternion:setFromEuler(0,
				clamp(-HIP_CLOSE * toes - swing * 0.9, shoulderTurn - SPINE_TWIST, shoulderTurn + SPINE_TWIST),
				-hinge * 0.3,
				"XYZ")
			chest.quaternion:setFromEuler(sideBend, shoulderTurn, -hinge, "XZY")
			q.pelvis:copy(q.hips):multiply(pelvis.quaternion)
			q.chest:copy(body.quaternion):multiply(chest.quaternion)
			v.waist:set(0, WAIST, 0):applyQuaternion(body.quaternion):add(body.position)
			for side = 1, 2 do
				local way = if side == 2 then 1 else -1
				joints.hips[side]:set(0, 0, way * HIP_SOCKET):applyQuaternion(q.pelvis)
					:add(body.position)
				joints.shoulders[side]:set(0, SHOULDER_HEIGHT, way * SHOULDER_SPAN)
					:applyQuaternion(q.chest):add(v.waist)
			end
		end
		fold()
		-- Legs are only so long: if a foot is out of reach the hips come down to it.
		-- Returns how far they had to come down.
		local function reachBoard(): number
			local lowered = 0
			for _ = 1, 4 do
				local over = math.max(joints.hips[1]:distanceTo(joints.ankles[1]),
					joints.hips[2]:distanceTo(joints.ankles[2])) - LEG * (if air > 0.3 then KNEE_STRAIGHT else KNEE_SOFT)
				if over <= 0 then
					break
				end
				v.offset:copy(board.position):setY(board.position.y + ANKLE.height):sub(body.position)
				body.position:addScaledVector(v.offset:normalize(), over * 1.05)
				lowered += over * 1.05
				fold()
			end
			return lowered
		end
		-- Folding the legs lowers the hips from where the rider actually stands, metre
		-- for metre; stretching them raises the hips only as far as the legs allow.
		local stood = hipHeight - reachBoard()
		if legOffset ~= 0 then
			standing = clamp(stood + legOffset, HIP_LOWEST, HIP_TALLEST)
			standAt(standing)
			fold()
			reachBoard()
		end
		if grab > 0 then
			-- A backside grab. The hips are where the rules have the rider, so it is the
			-- board that moves: the knees fold and it comes up behind them, heel edge
			-- first, as they lean.
			local drawn = if crashed then 0 else grab
			v.heel:copy(v.toe):setY(0):normalize():negate():applyQuaternion(q.lean)
			v.point:copy(v.upright):applyQuaternion(q.lean)
			v.anchor:copy(body.position):addScaledVector(v.heel, GRAB.behind):addScaledVector(v.point, -GRAB.below)
			board.position:lerp(v.anchor, drawn)
			board.quaternion:multiply(q.tip:setFromAxisAngle(UP, -grabFore * GRAB.yaw * drawn))
				:multiply(q.tip:setFromAxisAngle(ALONG, -GRAB.roll * drawn))
			clearBoard()
			bind()
			-- Reaching for the board dips the shoulder to it rather than growing the arm.
			v.anchor:set(GRAB_ANCHOR.x, GRAB_ANCHOR.y, -grabFore * GRAB_ANCHOR.z)
				:applyQuaternion(board.quaternion):add(board.position)
			local furthest = sideBend + grabFore * GRAB.reach * grabReach
			for _ = 1, 4 do
				local short = joints.shoulders[grabHand]:distanceTo(v.anchor) - ARM * FULL_REACH * 0.99
				if short <= 0 or (furthest - sideBend) * grabFore <= 0 then
					break
				end
				sideBend = if grabFore < 0 then math.max(furthest, sideBend - short * 1.2 * grabReach)
					else math.min(furthest, sideBend + short * 1.2 * grabReach)
				fold()
			end
		end
		-- A hand on the snow is the one on the side of the rider the snow is on: of
		-- the two shoulders, the one further toward the inside of the turn. Standing
		-- open to the way they are going, that is the hand trailing them on the toes
		-- and the hand leading them on the heels.
		share[1], share[2] = 0, 0
		if drag > 0 then
			local across = v.offset:subVectors(joints.shoulders[2], joints.shoulders[1]):dot(v.right) / (2 * SHOULDER_SPAN)
			local second = 0.5 + 0.5 * clamp(across / 0.2, -1, 1) * inward
			share[1], share[2] = ease(1 - second), ease(second)
		end
		-- The line the hips ride: where they are, less what standing as the pose has
		-- them stand puts under them.
		local hipLine = body.position.y - hipHeight * v.point:copy(v.upright):applyQuaternion(q.lean).y / v.upright.y
		skimming[1], skimming[2] = 0 / 0, 0 / 0
		seating[1], seating[2] = 0 / 0, 0 / 0
		-- Where a hand goes down: under its own shoulder and a little to the inside,
		-- beside the board and never on it. (`forBody` is where the body takes the
		-- snow there to be, when it folds and sits down to it.)
		local function touchDown(side: number, forBody: boolean?)
			local place = touch[side]:copy(joints.shoulders[side]):addScaledVector(v.right, inward * 0.15)
			-- (Which edge they are on: +1 the toes, -1 the heels.)
			local edge = 2 * facing - 1
			v.edge:copy(v.toe):setY(0):normalize()
			local beside = v.offset:subVectors(place, board.position):dot(v.edge) * edge
			if beside < BESIDE_BOARD * abs(edge) then
				place:addScaledVector(v.edge, edge * BESIDE_BOARD - sign(edge) * beside)
			end
			place.y = snowAt(place)
			if real then
				local line = hipLine + standGrade * place.z
				local over = finiteOr(real(place.x, place.z), place.y) - line
				local hand, seat = skimmed[side], seated[side]
				skimming[side] = if delta > 0 and hand == hand
					then math.max(hand + (over - hand) * (1 - exp(-delta / SKIM.hand)), over - SKIM.sink) else over
				seating[side] = if delta > 0 and seat == seat
					then seat + (over - seat) * (1 - exp(-delta / SKIM.body)) else over
				place.y = line + (if forBody then seating[side] - SKIM.room else skimming[side])
			end
			return place
		end
		-- Laying it there folds the rider down to the snow, but only once they commit
		-- to it: a hand that is merely held low never pulls the body down after it.
		-- On the toes the chest goes down over the knees, and they sit lower for
		-- what that leaves. On the heels the snow is behind them: the shoulder nearer
		-- it dips, and they sit right down on their heels.
		if laid > 0 then
			local toToes, toHeels = laid * facing, laid * (1 - facing)
			sideBend += ((share[2] - share[1]) * LAY.bend - sideBend) * toHeels
			fold()
			local bent, sat = hinge, 0
			local deepest = LAY.sit * toHeels + LAY.toeSit * toToes
			for _ = 1, 8 do
				local short = 0
				for side = 1, 2 do
					if share[side] > 0 then
						local place = touchDown(side, true)
						place.y += 0.06
						short = math.max(short,
							share[side] * (joints.shoulders[side]:distanceTo(place) - ARM * FULL_REACH * 0.99))
					end
				end
				if short <= 0 then
					break
				end
				-- Facing the snow they fold first, and sit only for what folding leaves.
				local folding = hinge < bent + 0.8 * toToes - 1e-4
				local folded = if folding then math.min(bent + 0.8 * toToes, hinge + short * 1.6 * toToes) else hinge
				local seated = math.min(deepest, sat + short * 1.2 * (if folding then 1 - facing else 1))
				if folded == hinge and seated == sat then
					break
				end
				hinge = folded
				if seated ~= sat then
					sat = seated
					standAt(standing - sat)
				end
				fold()
				reachBoard()
			end
		end
		v.front:copy(ACROSS):applyQuaternion(body.quaternion)

		-- The head looks down the line of travel, as far round as a neck turns.
		local look = heading + clamp(finiteOr(pose.headLook), -1, 1) * 0.4
		q.look:setFromEuler(0, pi / 2 - look, -0.1, "YZX")
		q.look:premultiply(q.yaw:copy(q.chest):invert())
		local turned = 2 * acos(clamp(abs(q.look.w), 0, 1))
		if turned > NECK_REACH then
			q.yaw:identity():slerp(q.look, NECK_REACH / turned)
		else
			q.yaw:copy(q.look)
		end
		if delta > 0 then
			gaze:slerp(q.yaw, 1 - exp(-HEAD_QUICKNESS * delta))
		else
			gaze:copy(q.yaw)
		end
		head.quaternion:copy(if crashed then gaze:identity() else gaze)

		q.yaw:setFromAxisAngle(UP, yaw + shoulderTurn)

		for side = 1, 2 do
			local way = if side == 2 then 1 else -1
			local hip = joints.hips[side]
			local knee = joints.knees[side]
			local ankle = joints.ankles[side]
			-- Knees track out over the toes of a duck stance.
			v.pole:copy(v.toe):addScaledVector(v.nose, -way * 0.3):addScaledVector(v.front, 0.2)
			solveJoint(knee, hip, ankle, THIGH, SHIN, v.pole)

			local shoulder = joints.shoulders[side]
			local elbow = joints.elbows[side]
			local hand = joints.hands[side]
			local given = pose.arms and pose.arms[side]
			local riding = if given ~= nil then given else REST_ARMS[side]
			-- Going down the hands go out to meet the snow: ahead of the chest, out
			-- behind, or down beside the hips.
			local restX, restY, restOut = riding.x, riding.y, riding.out
			if fallBrace > 0 then
				local bracedX, bracedY, bracedOut
				if fallKind == "back" then
					bracedX, bracedY, bracedOut = -0.42 - fallSlide * 0.08, -0.2, 0.5
				elseif fallKind == "sit" then
					bracedX, bracedY, bracedOut = -0.12, -0.5, 0.32
				else
					bracedX, bracedY, bracedOut = 0.72, -0.2, 0.34
				end
				restX = finiteOr(riding.x) + (bracedX - finiteOr(riding.x)) * fallBrace
				restY = finiteOr(riding.y) + (bracedY - finiteOr(riding.y)) * fallBrace
				restOut = finiteOr(riding.out) + (bracedOut - finiteOr(riding.out)) * fallBrace
			end
			-- The leading hand grabs; the hand on the side the snow is on goes down to it.
			local reaching = if side == grabHand then grabReach else 0
			local dragging = drag * share[side]
			-- The free hand comes up to balance a hand on the snow, and is thrown up
			-- and out in a grab.
			local balance = (drag - dragging) * 0.18
			local thrown = if side ~= grabHand then grabThrow else 0
			local carriedX = finiteOr(restX, REST_ARMS[side].x)
			local carriedY = finiteOr(restY, REST_ARMS[side].y) + balance
			local carriedOut = finiteOr(restOut, REST_ARMS[side].out) + balance * 0.4
			hand:set(carriedX + (GRAB_FREE.x - carriedX) * thrown,
				carriedY + (GRAB_FREE.y - carriedY) * thrown,
				way * (carriedOut + (GRAB_FREE.out - carriedOut) * thrown))
				:applyQuaternion(q.yaw):add(shoulder)
			local grip = frame.grips[side]
			frame.rise[side] = 0
			if dragging > 0 then
				grip:copy(touchDown(side))
				hand:lerp(v.drag:copy(grip):setY(grip.y + 0.06), dragging)
				if real and reaching <= 0 then
					frame.rise[side] = grip.y - snowAt(grip)
				end
			end
			if reaching > 0 then
				grip:copy(v.anchor)
				hand:lerp(v.anchor, reaching)
			end
			-- A free arm keeps a soft elbow; reaching for something may straighten it.
			local sent = math.max(dragging, reaching)
			frame.onSnow[side] = if reaching > 0 or dragging <= 0 then 0 else 1
			local length_ = ARM * (FREE_REACH + (FULL_REACH - FREE_REACH) * sent)
			v.reach:subVectors(hand, shoulder)
			if v.reach:length() > length_ then
				hand:copy(shoulder):addScaledVector(v.reach:normalize(), length_)
			end
			frame.sent[side] = sent
			frame.holds[side] = math.max(reaching, dragging * (1 - ease((air - SKIP.from) / SKIP.over)))
			-- (A hand that holds nothing: its grip is the hand itself.)
			if frame.holds[side] <= 0 then
				grip:copy(hand)
			end
			-- Elbows hang back, a little out from the ribs.
			v.pole:set(-0.85, -0.25, way * 0.25):applyQuaternion(q.yaw)
			solveJoint(elbow, shoulder, hand, UPPER_ARM, FOREARM + PALM, v.pole)
		end

		if down > 0 then
			-- Rest the articulated body on the snow. During a spill the board is in
			-- the air with the bindings, so it must not lift the whole rider back off
			-- the snow through this contact correction.
			local lowest = math.huge
			for _, name in JOINT_NAMES do
				local radius = contactRadius(name)
				for _, joint in joints[name] do
					lowest = math.min(lowest, joint.y - snowAt(joint) - radius)
				end
			end
			-- Joint-only contact misses the soft volumes between the skeleton: the
			-- helmet and torso could visibly pass into a slope while all their anchor
			-- points still cleared it. Keep those contact volumes above the snow too.
			lowest = math.min(lowest, body.position.y - snowAt(body.position))
			lowest = math.min(lowest, v.waist.y - snowAt(v.waist))
			v.point:set(0, NECK_HEIGHT + 0.12, 0):applyQuaternion(q.chest):add(v.waist)
			-- The head contact point is its centre, not its bottom shell.
			lowest = math.min(lowest, v.point.y - snowAt(v.point) - 0.13)
			if crashBindingLift < 0.04 then
				-- Riding contact only: the board can edge slightly into soft snow but
				-- should never be dragged through it by the torso's correction.
				for _, corner in RIDING_CORNERS do
					v.point:set(corner[1], 0.07, corner[2]):applyQuaternion(board.quaternion):add(board.position)
					lowest = math.min(lowest, v.point.y - snowAt(v.point) + 0.3)
				end
			end
			rigLift += math.max(0.03 - lowest, (0.1 - lowest) * down)
		end

		skimmed[1], skimmed[2] = skimming[1], skimming[2]
		seated[1], seated[2] = seating[1], seating[2]

		-- What is shown: everything measured from where the rider stands, the lift
		-- of a fallen rider included.
		frame.origin:set(across, 0, -downhill)
		frame.snow.height, frame.snow.x, frame.snow.z = groundHeight, riseX, riseZ
		for side = 1, 2 do
			frame.grips[side].y += rigLift
		end
		for _, name in JOINT_NAMES do
			for side = 1, 2 do
				local joint = joints[name][side]
				frame.joints[name][side]:set(joint.x, joint.y + rigLift, joint.z)
			end
		end
		local parts = frame.parts
		parts.board.position:copy(board.position).y += rigLift
		parts.board.rotation:copy(board.quaternion)
		parts.body.position:copy(body.position).y += rigLift
		parts.body.rotation:copy(body.quaternion)
		parts.pelvis.position:copy(parts.body.position)
		parts.pelvis.rotation:copy(q.pelvis)
		parts.chest.position:copy(v.waist).y += rigLift
		parts.chest.rotation:copy(q.chest)
		parts.head.position:copy(HEAD_AT):applyQuaternion(q.chest):add(parts.chest.position)
		parts.head.rotation:copy(q.chest):multiply(head.quaternion)
		return frame
	end

	update()
	return table.freeze({ update = update })
end

return skeleton
