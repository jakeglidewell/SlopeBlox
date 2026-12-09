-- A player's avatar as a rider: an R15 body that nothing but this module moves,
-- fitted each frame to the skeleton's joints (shared/rider/skeleton).
--
-- An avatar is not built like the rule rider (who is mostly leg), so the fit is the
-- one animators use to carry a move from one body to another:
--   * the feet stand in the bindings, exactly;
--   * the hips go the rule rider's way from the feet, as far as leaves the avatar's
--     straighter leg as straight as his is: the same share of its own length, so
--     the knees bend as much;
--   * hips, chest and head take the rule rider's own turns, stacked on the avatar's
--     own lengths;
--   * a free hand is carried the same way out from its shoulder, scaled to the
--     avatar's arm; a hand held to the board or the snow goes to the place that is
--     held (the frame's `grips`); if the arm is too short for that the chest comes
--     over toward it from the waist, and if the body is so much nearer it than the
--     rule rider's that the arm would be folded up, the chest stays up off it;
--   * no part of a hand goes under the snow: a hand that holds it rests on it, and
--     one that holds nothing is carried clear of it.
-- The whole avatar is scaled once, when built, so that standing straight the top of
-- its head is where the rule rider's is.

local Players = game:GetService("Players")

local rules = require(script.Parent.rules)
local ragdoll = require(rules.rider.ragdoll)
local skeleton = require(rules.rider.skeleton)
local THREE = require(rules.three)
local board = require(script.Parent.board)
local units = require(script.Parent.units)

local rig = {}

rig.STUDS_PER_METRE = units.STUDS_PER_METRE
-- The top of the rule rider's helmet above his head's own origin, in metres
-- (the helmet shell in createHead, src/rider/model3d.js).
rig.HEAD_TOP = 0.33

local K = units.STUDS_PER_METRE
local SIZES = skeleton.SIZES
-- The rule rider's leg and arm, in studs.
local RULE_LEG = (SIZES.thigh + SIZES.shin) * K
local RULE_ARM = (SIZES.upperArm + SIZES.forearm) * K
-- Nothing stretches: a limb told to go further stops this short of straight.
local STRAIGHT = 0.995
-- How much rounder than its faces a part is taken to be when it lies on the snow.
local ROUNDER = 1.1
-- How far a back gives when a hand cannot reach what it holds (radians), and when
-- the arm has no room: an arm holding something keeps this share of its length.
local GIVE = 0.5
local ROOM = 0.8
-- How far over the snow a hand resting on it is put (studs): on it, to the eye.
-- And how far clear of it a hand that holds nothing is carried.
local ON_SNOW = 0.01
local CLEAR = 0.12 * K

-- A Roblox body part faces -Z with +X on its right; the rule rider's chest faces +x
-- with +z on his trailing side. This turns the one into the other, and makes the
-- rule rider's lead side the avatar's left.
local FACING = CFrame.Angles(0, -math.pi / 2, 0)
local SIDES = { "Left", "Right" }
local FRONT = Vector3.new(0, 0, -1)
local BACK = Vector3.new(0, 0, 1)

local function turn(q): CFrame
	return CFrame.new(0, 0, 0, q.x, q.y, q.z, q.w)
end

-- Which way the middle joint of a limb sticks out of the line from its root to its
-- tip, or nothing when the limb is straight.
local function bendOf(root: Vector3, middle: Vector3, tip: Vector3): Vector3?
	local axis = tip - root
	if axis.Magnitude < 1e-4 then
		return nil
	end
	axis = axis.Unit
	local out = (middle - root) - axis * (middle - root):Dot(axis)
	return if out.Magnitude < 1e-4 then nil else out.Unit
end

-- A direction square to `axis`, as near `toward` as it can be.
local function squareTo(axis: Vector3, toward: Vector3): Vector3
	local out = toward - axis * toward:Dot(axis)
	if out.Magnitude < 1e-4 then
		out = if math.abs(axis.Y) < 0.9 then Vector3.yAxis else Vector3.xAxis
		out -= axis * out:Dot(axis)
	end
	return out.Unit
end

-- Where the knee or elbow sits between `root` and `tip` for bones of the given
-- lengths, bending toward `pole` (solveJoint in src/rider/model3d.js).
local function solve(root: Vector3, tip: Vector3, upper: number, lower: number, pole: Vector3): Vector3
	local axis = tip - root
	local reach = math.max(1e-4, axis.Magnitude)
	axis /= reach
	local along = math.clamp((upper * upper - lower * lower + reach * reach) / (2 * reach), -upper, upper)
	return root + axis * along + squareTo(axis, pole) * math.sqrt(math.max(0, upper * upper - along * along))
end

-- From `from` to `to`, both measured from a shoulder, the way an arm takes a hand
-- between them: swung about the shoulder and drawn in or let out as it goes, so
-- `share` of the way is never nearer the shoulder than the nearer of the two.
-- (Exactly opposite each other, it swings by the side the elbow, at `pole`, is on.)
local function round(from: Vector3, to: Vector3, share: number, pole: Vector3): Vector3
	local far, near = from.Magnitude, to.Magnitude
	if far < 1e-4 or near < 1e-4 then
		return from:Lerp(to, share)
	end
	local a, b = from / far, to / near
	local axis = a:Cross(b)
	local between = math.atan2(axis.Magnitude, a:Dot(b))
	if axis.Magnitude < 1e-5 then
		if a:Dot(b) > 0 then
			return a * (far + (near - far) * share)
		end
		axis = a:Cross(squareTo(a, pole))
	end
	return CFrame.fromAxisAngle(axis.Unit, between * share) * a * (far + (near - far) * share)
end

-- How a shoulder has to swing about the waist for its arm to span what the hand
-- holds (both places given from the waist): about which axis and how far, up to
-- what a back gives. Toward it (a positive angle) if it is further off than
-- `reach`, away from it if it is nearer than `room`, and nothing between.
local function swing(shoulder: Vector3, held: Vector3, room: number, reach: number): (Vector3?, number)
	local far, out = shoulder.Magnitude, held.Magnitude
	local apart = (held - shoulder).Magnitude
	local axis = shoulder:Cross(held)
	if (apart <= reach and apart >= room) or far < 1e-4 or out < 1e-4 or axis.Magnitude < 1e-6 then
		return nil, 0
	end
	local between = math.acos(math.clamp(shoulder:Dot(held) / (far * out), -1, 1))
	-- The angle between the two at which they are `span` apart.
	local function leaves(span: number): number
		return math.acos(math.clamp((far * far + out * out - span * span) / (2 * far * out), -1, 1))
	end
	if apart > reach then
		return axis.Unit, math.clamp(between - leaves(reach), 0, GIVE)
	end
	return axis.Unit, -math.clamp(leaves(room) - between, 0, GIVE)
end

-- The turn that points `direction` up a frame's Y with `hint` toward its Z.
local function basis(direction: Vector3, hint: Vector3): CFrame
	local along = direction.Unit
	local side = squareTo(along, hint)
	return CFrame.fromMatrix(Vector3.zero, along:Cross(side), along, side)
end

-- The CFrame that puts a part's own point `localA` at `worldA` with its point
-- `localB` toward `worldB`, and its own `localHint` side toward `worldHint`.
local function aim(localA: Vector3, localB: Vector3, localHint: Vector3, worldA: Vector3, worldB: Vector3,
	worldHint: Vector3): CFrame
	local turned = basis(worldB - worldA, worldHint) * basis(localB - localA, localHint):Inverse()
	return CFrame.new(worldA) * turned * CFrame.new(-localA)
end

-- How straight the rule rider's straighter leg is in a frame: the way from hip to
-- ankle as a share of the leg's length. (It is the straighter leg that stops the
-- hips going any further from the board, for him and for an avatar.)
local function straightness(frame): number
	local joints = frame.joints
	return math.max(joints.hips[1]:distanceTo(joints.ankles[1]), joints.hips[2]:distanceTo(joints.ankles[2]))
		/ (SIZES.thigh + SIZES.shin)
end

-- The rule rider standing straight on level snow: how high the top of his head is
-- over the binding plates (metres), and how straight his legs are.
local standing
local function ruleStanding()
	if not standing then
		-- (No crouch, and the 0.08 the spine folds at rest taken back out.)
		local frame = skeleton.create().update({}, { crouch = 0, spineHinge = -0.08 }, 0, { x = 0, y = 1, z = 0 })
		local head = frame.parts.head
		local top = THREE.Vector3.new(0, rig.HEAD_TOP, 0):applyQuaternion(head.rotation):add(head.position)
		standing = {
			headTop = top.y - (board.binding(frame.parts.board, 1).position.y + board.PLATE),
			legs = straightness(frame),
		}
	end
	return standing
end

-- How tall an avatar stands on the plates (studs) when scaled by `scale`, with its
-- legs as straight as the rule rider's when he stands. The bindings stay where
-- they are, so a smaller avatar stands with its legs further apart.
local function standingHeight(lengths, scale: number): number
	local reach = lengths.leg * scale * ruleStanding().legs
	local apart = SIZES.stance * K - lengths.hipHalf * scale
	return (lengths.sole + lengths.ankle + lengths.pelvis + lengths.chest + lengths.head) * scale
		+ math.sqrt(math.max(0, reach * reach - apart * apart))
end

-- The scale at which an avatar of these lengths stands as tall as the rule rider.
local function fitScale(lengths): number
	local wanted = ruleStanding().headTop * K
	local low, high = 0.2, 5
	for _ = 1, 30 do
		local middle = (low + high) / 2
		if standingHeight(lengths, middle) < wanted then
			low = middle
		else
			high = middle
		end
	end
	return (low + high) / 2
end

-- Where a part's rig attachment is, in the part's own space.
local function joint(model: Model, part: string, name: string): Vector3
	local attachment = (model :: any)[part]:FindFirstChild(name .. "RigAttachment")
	assert(attachment, `this avatar's {part} has no {name} joint`)
	return attachment.Position
end

-- Read the avatar's own lengths off its joints, as it is scaled now.
local function measure(rider)
	local model = rider.model
	local body = model :: any
	local hips = { joint(model, "LowerTorso", "LeftHip"), joint(model, "LowerTorso", "RightHip") }
	rider.torso = {
		lower = body.LowerTorso,
		upper = body.UpperTorso,
		head = body.Head,
		hipMiddle = (hips[1] + hips[2]) / 2,
		waistLower = joint(model, "LowerTorso", "Waist"),
		waistUpper = joint(model, "UpperTorso", "Waist"),
		neckUpper = joint(model, "UpperTorso", "Neck"),
		neckHead = joint(model, "Head", "Neck"),
	}
	rider.legs, rider.arms = {}, {}
	for side, name in SIDES do
		local leg = {
			upper = body[name .. "UpperLeg"],
			lower = body[name .. "LowerLeg"],
			foot = body[name .. "Foot"],
			hipTorso = hips[side],
			hip = joint(model, name .. "UpperLeg", name .. "Hip"),
			kneeUpper = joint(model, name .. "UpperLeg", name .. "Knee"),
			kneeLower = joint(model, name .. "LowerLeg", name .. "Knee"),
			ankleLower = joint(model, name .. "LowerLeg", name .. "Ankle"),
			ankleFoot = joint(model, name .. "Foot", name .. "Ankle"),
		}
		leg.sole = leg.foot.Size.Y / 2
		leg.thigh = (leg.kneeUpper - leg.hip).Magnitude
		leg.shin = (leg.ankleLower - leg.kneeLower).Magnitude
		rider.legs[side] = leg
		local arm = {
			upper = body[name .. "UpperArm"],
			lower = body[name .. "LowerArm"],
			hand = body[name .. "Hand"],
			handHalf = body[name .. "Hand"].Size / 2,
			shoulderTorso = joint(model, "UpperTorso", name .. "Shoulder"),
			shoulder = joint(model, name .. "UpperArm", name .. "Shoulder"),
			elbowUpper = joint(model, name .. "UpperArm", name .. "Elbow"),
			elbowLower = joint(model, name .. "LowerArm", name .. "Elbow"),
			wristLower = joint(model, name .. "LowerArm", name .. "Wrist"),
			wristHand = joint(model, name .. "Hand", name .. "Wrist"),
		}
		arm.upperLength = (arm.elbowUpper - arm.shoulder).Magnitude
		-- The middle of the upper arm's top: beside the shoulder, on a block.
		arm.top = Vector3.new(0, arm.shoulder.Y, 0)
		-- From the elbow to the middle of the hand, which is carried straight on.
		arm.lowerLength = (arm.wristLower - arm.elbowLower).Magnitude + arm.wristHand.Magnitude
		rider.arms[side] = arm
	end
	local legLength = (rider.legs[1].thigh + rider.legs[1].shin + rider.legs[2].thigh + rider.legs[2].shin) / 2
	local armLength = (rider.arms[1].upperLength + rider.arms[1].lowerLength + rider.arms[2].upperLength
		+ rider.arms[2].lowerLength) / 2
	rider.legShare = legLength / RULE_LEG
	rider.armShare = armLength / RULE_ARM
	rider.foot = rider.legs[1].foot.Size
	-- The lengths its standing height is made of, bottom to top.
	local torso = rider.torso
	rider.lengths = {
		sole = rider.legs[1].sole,
		ankle = rider.legs[1].ankleFoot.Y,
		leg = legLength,
		hipHalf = (hips[2] - hips[1]).Magnitude / 2,
		pelvis = torso.waistLower.Y - torso.hipMiddle.Y,
		chest = torso.neckUpper.Y - torso.waistUpper.Y,
		head = torso.head.Size.Y / 2 - torso.neckHead.Y,
	}
end

-- What an accessory's handle is fixed to, and where it sits on it.
local function fixedTo(handle: BasePart): (BasePart?, CFrame?)
	for _, link in handle:GetDescendants() do
		if link:IsA("JointInstance") and link.Part0 and link.Part1 then
			if link.Part0 == handle then
				return link.Part1, link.C1 * link.C0:Inverse()
			end
			return link.Part0, link.C0 * link.C1:Inverse()
		elseif link:IsA("RigidConstraint") and link.Attachment0 and link.Attachment1 then
			local mine, theirs = link.Attachment0, link.Attachment1
			if theirs.Parent == handle then
				mine, theirs = theirs, mine
			end
			local onto = theirs.Parent
			if onto and onto:IsA("BasePart") then
				return onto, theirs.CFrame * mine.CFrame:Inverse()
			end
		end
	end
	return nil, nil
end

--[[
	Build a rider from an avatar's description (yields while Roblox makes the body).
	The rider is R15 whatever the description says, anchored, without the stock
	animation, and scaled so that standing straight the top of its head is where the
	rule rider's is. Parent `rider.model` to show it, and `rig.apply` a frame to it.
]]
function rig.build(description: HumanoidDescription)
	local model = Players:CreateHumanoidModelFromDescriptionAsync(description, Enum.HumanoidRigType.R15)
	model.Name = "Rider"
	local humanoid = model:FindFirstChildOfClass("Humanoid")
	if humanoid then
		-- The Humanoid stays for the clothes and the face; it must do nothing else.
		humanoid.EvaluateStateMachine = false
		humanoid.AutomaticScalingEnabled = false
		humanoid.RequiresNeck = false
		humanoid.BreakJointsOnDeath = false
		humanoid.DisplayDistanceType = Enum.HumanoidDisplayDistanceType.None
		humanoid.HealthDisplayType = Enum.HumanoidHealthDisplayType.AlwaysOff
	end
	for _, descendant in model:GetDescendants() do
		if descendant:IsA("LuaSourceContainer") then
			descendant:Destroy()
		elseif descendant:IsA("BasePart") then
			descendant.Anchored = true
			descendant.CanCollide = false
			descendant.CanQuery = false
			descendant.CanTouch = false
		end
	end

	local rider = { model = model, scale = 1 }
	measure(rider)
	rider.scale = fitScale(rider.lengths)
	model:ScaleTo(rider.scale)
	measure(rider)
	rider.root = model:FindFirstChild("HumanoidRootPart")

	-- Hats, hair and the rest ride on the part they are fixed to.
	rider.carried = {}
	for _, descendant in model:GetDescendants() do
		if descendant:IsA("Accessory") then
			local handle = descendant:FindFirstChild("Handle")
			if handle and handle:IsA("BasePart") then
				local onto, offset = fixedTo(handle)
				if onto and offset and onto:IsDescendantOf(model) then
					table.insert(rider.carried, { handle = handle, onto = onto, offset = offset })
				end
			end
		end
	end
	return rider
end

-- Somewhere for `fitted` to leave its answer.
local function blankFit()
	local fit = { feet = {}, legs = {}, arms = {} }
	for side = 1, 2 do
		fit.legs[side] = {}
		fit.arms[side] = {}
	end
	return fit
end

--[[
	Where every part of a rider goes for a frame, and where that leaves its joints:
	in studs, from `originMetres`. A frame of the skeleton's is fitted to the avatar as
	the top of this file says. A frame marked `loose` is a body let go
	(shared/rider/tumble), already in the avatar's own build (`rig.body`): its joints
	are taken as they are.
]]
local function fitted(rider, frame, originMetres)
	-- (Taken away in whole numbers of metres first: far down the mountain a stud
	-- count is too coarse to subtract afterwards.)
	local fromX = frame.origin.x - originMetres.x
	local fromY = frame.origin.y - originMetres.y
	local fromZ = frame.origin.z - originMetres.z
	local function at(point): Vector3
		return Vector3.new((fromX + point.x) * K, (fromY + point.y) * K, (fromZ + point.z) * K)
	end
	local joints, parts = frame.joints, frame.parts
	local torso = rider.torso
	local loose = frame.loose == true
	-- The snow as the skeleton read it (a body let go keeps itself out of it).
	local snow = if loose then nil else frame.snow
	-- How far over the snow a place is, and how far below its middle a block
	-- reaches along one of its own axes (studs).
	local function overSnow(place: Vector3): number
		return place.Y - (fromY + snow.height + snow.x * (place.X / K - fromX) + snow.z * (place.Z / K - fromZ)) * K
	end
	local function sinks(axis: Vector3, half: number): number
		return math.abs(axis.Y - snow.x * axis.X - snow.z * axis.Z) * half
	end
	local fit = rider.fit
	if not fit then
		fit = blankFit()
		rider.fit = fit
	end

	-- The feet stand flat on the binding plates.
	local ankles = {}
	local toes = {}
	for side = 1, 2 do
		local leg = rider.legs[side]
		local binding = board.binding(parts.board, side)
		local stood = turn(binding.rotation)
		local footAt = CFrame.new(at(binding.position)) * stood * CFrame.new(0, board.PLATE * K + leg.sole, 0) * FACING
		fit.feet[side] = footAt
		ankles[side] = footAt * leg.ankleFoot
		toes[side] = stood.XVector
	end

	local lowerAt, upperAt
	if loose then
		-- The pelvis and the chest are where the body has them.
		lowerAt = CFrame.new(at(parts.body.position)) * turn(parts.pelvis.rotation) * FACING * CFrame.new(-torso.hipMiddle)
		upperAt = CFrame.new(at(parts.chest.position)) * turn(parts.chest.rotation) * FACING * CFrame.new(-torso.waistUpper)
	else
		-- The hips go the rule rider's way from the feet, as far as leaves the avatar's
		-- straighter leg as straight as his: the same share of its own length.
		local between = (ankles[1] + ankles[2]) / 2
		local ruleBetween = (at(joints.ankles[1]) + at(joints.ankles[2])) / 2
		local way = (at(parts.body.position) - ruleBetween) * rider.legShare
		local pelvis = turn(parts.pelvis.rotation) * FACING
		local legs = rider.legs
		local sockets = { pelvis * (legs[1].hipTorso - torso.hipMiddle), pelvis * (legs[2].hipTorso - torso.hipMiddle) }
		local lengths = { legs[1].thigh + legs[1].shin, legs[2].thigh + legs[2].shin }
		local wanted = straightness(frame)
		local low, high = 0, 3
		for _ = 1, 14 do
			local far = (low + high) / 2
			local hips = between + way * far
			local straight = math.max((hips + sockets[1] - ankles[1]).Magnitude / lengths[1],
				(hips + sockets[2] - ankles[2]).Magnitude / lengths[2])
			if straight < wanted then
				low = far
			else
				high = far
			end
		end
		local hips = between + way * ((low + high) / 2)
		-- Legs are only so long: if a foot is still out of reach the hips come down to it.
		for _ = 1, 4 do
			local over = math.max((hips + sockets[1] - ankles[1]).Magnitude - lengths[1] * STRAIGHT,
				(hips + sockets[2] - ankles[2]).Magnitude - lengths[2] * STRAIGHT)
			if over <= 0 or (between - hips).Magnitude < 1e-4 then
				break
			end
			hips += (between - hips).Unit * (over * 1.05)
		end
		lowerAt = CFrame.new(hips) * pelvis * CFrame.new(-torso.hipMiddle)
		-- Chest and head take the rule rider's turns, on the avatar's own lengths.
		local waist = lowerAt * torso.waistLower
		upperAt = CFrame.new(waist) * turn(parts.chest.rotation) * FACING * CFrame.new(-torso.waistUpper)
		-- Arms are only so long too: if a hand is out of reach of what it holds the
		-- chest comes over toward it, as far as a back gives. And a body that is
		-- nearer what it holds than the rule rider's keeps its chest up off it, so
		-- that the arm has room.
		for side = 1, 2 do
			local held = math.clamp(frame.holds[side], 0, 1)
			if held > 0 then
				local arm = rider.arms[side]
				local length = arm.upperLength + arm.lowerLength
				local axis, angle = swing(upperAt * arm.shoulderTorso - waist, at(frame.grips[side]) - waist,
					length * ROOM, length * STRAIGHT)
				if axis then
					upperAt = CFrame.new(waist) * CFrame.fromAxisAngle(axis, angle * held) * CFrame.new(-waist) * upperAt
				end
			end
		end
	end
	fit.lower, fit.upper = lowerAt, upperAt
	fit.head = CFrame.new(upperAt * torso.neckUpper) * turn(parts.head.rotation) * FACING * CFrame.new(-torso.neckHead)

	for side = 1, 2 do
		-- The knee goes out the way the rule rider's does (or the body's own).
		local leg, into = rider.legs[side], fit.legs[side]
		local socket, ankle = lowerAt * leg.hipTorso, ankles[side]
		local out = bendOf(at(joints.hips[side]), at(joints.knees[side]), at(joints.ankles[side])) or toes[side]
		local knee = solve(socket, ankle, leg.thigh, leg.shin, out)
		into.socket, into.knee, into.ankle = socket, knee, ankle
		into.upper = aim(leg.hip, leg.kneeUpper, FRONT, socket, knee, out)
		into.lower = aim(leg.kneeLower, leg.ankleLower, FRONT, knee, ankle, out)

		local arm, reaching = rider.arms[side], fit.arms[side]
		local shoulder = upperAt * arm.shoulderTorso
		local ruleShoulder, ruleHand = at(joints.shoulders[side]), at(joints.hands[side])
		-- A loose arm's hand is where the body has it. A free hand is carried the rule
		-- rider's way out from the shoulder; a hand held to the board or the snow goes
		-- to the place that is held.
		local held = if loose then 0 else math.clamp(frame.holds[side], 0, 1)
		local hand = if loose then ruleHand else shoulder + (ruleHand - ruleShoulder) * rider.armShare
		local reach = (arm.upperLength + arm.lowerLength) * STRAIGHT
		local back = bendOf(ruleShoulder, at(joints.elbows[side]), ruleHand) or upperAt.ZVector
		local elbow, forearmAt, handAt, palm
		-- No part of a hand goes under the snow: one that holds it rests on it, and
		-- one that holds nothing is carried clear of it. (Where a hand is laid the
		-- snow may stand over the hill's own line, or lie under it: `frame.rise`.)
		local risen = if frame.rise then frame.rise[side] * K else 0
		local clear = CLEAR
		-- Bend the arm to a hand `lift` studs higher than that; says how far the
		-- lowest corner of the hand then is over where it may come down to.
		local function bend(lift: number): number
			palm = hand + Vector3.yAxis * lift
			if (palm - shoulder).Magnitude > reach then
				palm = shoulder + (palm - shoulder).Unit * reach
			end
			elbow = solve(shoulder, palm, arm.upperLength, arm.lowerLength, back)
			forearmAt = aim(arm.elbowLower, arm.wristLower, BACK, elbow, palm, back)
			handAt = CFrame.new(forearmAt * arm.wristLower) * forearmAt.Rotation * CFrame.new(-arm.wristHand)
			if not snow then
				return 0
			end
			local half = arm.handHalf
			return overSnow(handAt.Position) - sinks(handAt.XVector, half.X) - sinks(handAt.YVector, half.Y)
				- sinks(handAt.ZVector, half.Z) - clear
		end
		-- The arm bent to `hand`, lifted as far as keeps it `clear` of the snow.
		local function settle()
			local low = bend(0)
			if low < 0 then
				-- (Lifting a hand turns it, so how far to lift it is searched for.)
				local under, over = 0, ON_SNOW - low
				for _ = 1, 4 do
					if bend(over) >= 0 then
						break
					end
					under, over = over, over * 2
				end
				for _ = 1, 6 do
					local middle = (under + over) / 2
					if bend(middle) < 0 then
						under = middle
					else
						over = middle
					end
				end
				bend(over)
			end
		end
		if held >= 1 then
			hand, clear = at(frame.grips[side]), risen
			settle()
		elseif held > 0 then
			-- Part way to what it holds, a hand is between where it would be carried,
			-- clear of the snow, and what it holds (as near that as the arm reaches),
			-- and it goes from one to the other round the shoulder. (Straight across
			-- can be through the shoulder: low over a board the two are either side of
			-- it, and an elbow cannot follow a hand through there.)
			settle()
			local carried = palm - shoulder
			local resting = at(frame.grips[side]) - shoulder
			if resting.Magnitude > reach then
				resting = resting.Unit * reach
			end
			hand = shoulder + round(carried, resting, held, back)
			-- (Between a place that is clear of the snow and one that is on it, it is
			-- as clear as it is far from the one on it: only the snow itself is still
			-- to be kept out of.)
			clear = risen * held
			settle()
		else
			settle()
		end
		hand = palm
		reaching.shoulder, reaching.elbow, reaching.palm = shoulder, elbow, hand
		if loose and frame.tops then
			-- A block's shoulder is at its corner: the body says where the rest of it hangs.
			reaching.upper = aim(arm.shoulder, arm.elbowUpper, arm.top - arm.shoulder, shoulder, elbow,
				at(frame.tops[side]) - shoulder)
		else
			reaching.upper = aim(arm.shoulder, arm.elbowUpper, BACK, shoulder, elbow, back)
		end
		reaching.top = reaching.upper * arm.top
		reaching.lower = forearmAt
		reaching.hand = handAt
	end
	return fit
end

--[[
	Stand a rider as the skeleton's frame has it (or lay them as a loose body's
	does). `originMetres` is the place in the rules' metres that is drawn at the
	middle of the world.
]]
function rig.apply(rider, frame, originMetres)
	local fit = fitted(rider, frame, originMetres)
	local torso = rider.torso
	torso.lower.CFrame = fit.lower
	if rider.root then
		rider.root.CFrame = fit.lower
	end
	torso.upper.CFrame = fit.upper
	torso.head.CFrame = fit.head
	for side = 1, 2 do
		local leg, into = rider.legs[side], fit.legs[side]
		leg.foot.CFrame = fit.feet[side]
		leg.upper.CFrame = into.upper
		leg.lower.CFrame = into.lower
		local arm, reaching = rider.arms[side], fit.arms[side]
		arm.upper.CFrame = reaching.upper
		arm.lower.CFrame = reaching.lower
		arm.hand.CFrame = reaching.hand
	end
	for _, item in rider.carried do
		item.handle.CFrame = item.onto.CFrame * item.offset
	end
end

--[[
	Where the avatar's own joints are when it is stood as `frame` has it, as the
	points of a body (shared/rider/ragdoll): in metres from the scene's zero, in
	`into`. Nothing of the avatar is moved.
]]
function rig.points(rider, frame, into)
	local points = into or ragdoll.arrays()
	local x, y, z = points.x, points.y, points.z
	local origin = frame.origin
	-- (Measured from the frame's own origin, so that nothing is lost to rounding.)
	local fit = fitted(rider, frame, origin)
	local function put(index: number, place: Vector3)
		x[index], y[index], z[index] = origin.x + place.X / K, origin.y + place.Y / K, origin.z + place.Z / K
	end
	local POINTS = ragdoll.POINTS
	for side = 1, 2 do
		local leg, arm = fit.legs[side], fit.arms[side]
		put(POINTS.hips[side], leg.socket)
		put(POINTS.knees[side], leg.knee)
		put(POINTS.ankles[side], leg.ankle)
		put(POINTS.shoulders[side], arm.shoulder)
		put(POINTS.elbows[side], arm.elbow)
		put(POINTS.hands[side], arm.palm)
	end
	if rider.arms[1].top ~= rider.arms[1].shoulder then
		put(ragdoll.COUNT + 1, fit.arms[1].top)
		put(ragdoll.COUNT + 2, fit.arms[2].top)
	end
	put(POINTS.waist, fit.lower * rider.torso.waistLower)
	put(POINTS.head, fit.head.Position)
	local deck = frame.parts.board
	for _, name in { "nose", "tail", "toe", "heel" } do
		local index = POINTS[name]
		local place = ragdoll.ON_BOARD[index]
		local point = THREE.Vector3.new(place[1], place[2], place[3]):applyQuaternion(deck.rotation):add(deck.position)
		x[index], y[index], z[index] = origin.x + point.x, origin.y + point.y, origin.z + point.z
	end
	return points
end

-- How thick an avatar is, in metres from the middle of each part to its skin: what
-- keeps it on the snow, and not in it, when its rider falls (ragdoll.create).
function rig.thickness(rider): { [string]: number }
	local function half(part: BasePart): number
		return math.min(part.Size.X, part.Size.Y, part.Size.Z) / 2 / K
	end
	return {
		head = half(rider.torso.head),
		torso = half(rider.torso.upper),
		arm = math.max(half(rider.arms[1].lower), half(rider.arms[2].lower)),
		leg = math.max(half(rider.legs[1].lower), half(rider.legs[2].lower)),
	}
end

-- A part's own offset as the rule rider's body counts: metres, x the way the chest
-- faces, z toward the trailing side.
local function ruleWay(offset: Vector3): { number }
	return { -offset.Z / K, offset.Y / K, offset.X / K }
end

local function added(a: { number }, b: { number }): { number }
	return { a[1] + b[1], a[2] + b[2], a[3] + b[3] }
end

-- How the avatar is put together, as a body's build (ragdoll.RULE is the rule rider's).
local function buildOf(rider)
	local torso, legs, arms = rider.torso, rider.legs, rider.arms
	local waist = ruleWay(torso.waistLower - torso.hipMiddle)
	local neck = ruleWay(torso.neckUpper - torso.waistUpper)
	-- Where the ankles are over a board lying flat at the scene's zero.
	local flat = { position = THREE.Vector3.new(), rotation = THREE.Quaternion.new() }
	local ankles = {}
	for side = 1, 2 do
		local binding = board.binding(flat, side)
		local place = Vector3.new(binding.position.x, binding.position.y, binding.position.z) * K
		local ankle = CFrame.new(place) * turn(binding.rotation) * CFrame.new(0, board.PLATE * K + legs[side].sole, 0)
			* FACING * legs[side].ankleFoot
		ankles[side] = { ankle.X / K, ankle.Y / K, ankle.Z / K }
	end
	return {
		hips = { ruleWay(legs[1].hipTorso - torso.hipMiddle), ruleWay(legs[2].hipTorso - torso.hipMiddle) },
		waist = waist,
		shoulders = { added(waist, ruleWay(arms[1].shoulderTorso - torso.waistUpper)),
			added(waist, ruleWay(arms[2].shoulderTorso - torso.waistUpper)) },
		neck = neck,
		head = added(added(waist, neck), ruleWay(-torso.neckHead)),
		thigh = (legs[1].thigh + legs[2].thigh) / 2 / K,
		shin = (legs[1].shin + legs[2].shin) / 2 / K,
		upperArm = (arms[1].upperLength + arms[2].upperLength) / 2 / K,
		forearm = (arms[1].lowerLength + arms[2].lowerLength) / 2 / K,
		ankles = ankles,
		armTop = {
			out = ((arms[1].top - arms[1].shoulder).Magnitude + (arms[2].top - arms[2].shoulder).Magnitude) / 2 / K,
			down = ((arms[1].elbowUpper - arms[1].top).Magnitude + (arms[2].elbowUpper - arms[2].top).Magnitude) / 2 / K,
		},
	}
end

--[[
	The avatar as a body to let go when its rider falls (shared/rider/tumble): how
	thick it is, how it is built, and where its joints are in any frame of the
	skeleton's. It is the avatar that is seen on the snow, so it is the avatar's own
	body that falls: a body let go in this build is drawn joint for joint (`loose`).
]]
function rig.body(rider)
	-- (A block lies on the snow somewhere between its faces and its corners: it is
	-- taken as a little rounder than its faces are.)
	local radii = rig.thickness(rider)
	for part, half in radii do
		radii[part] = half * ROUNDER
	end
	return {
		radii = radii,
		build = buildOf(rider),
		shape = function(frame, into)
			return rig.points(rider, frame, into)
		end,
	}
end

function rig.destroy(rider)
	rider.model:Destroy()
	rider.carried = {}
end

return rig
