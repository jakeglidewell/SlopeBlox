-- A player's avatar on the board: built from a description of any build, stood where
-- the skeleton says, with its feet in the bindings and its joints together.

local expect = require(script.Parent.expect)
local fixtures = require(script.Parent.fixtures)
local shared = script.Parent.Parent.SlopeBlox
local client = script.Parent.Parent.SlopeBloxClient
local skeleton = require(shared.rider.skeleton)
local THREE = require(shared.three)
local board = require(client.board)
local rig = require(client.rig)

local K = rig.STUDS_PER_METRE

-- The smallest and largest bodies an avatar can be given, and the one nobody changed.
local BUILDS = {
	default = {},
	smallest = { HeightScale = 0.9, WidthScale = 0.7, DepthScale = 0.7, HeadScale = 0.95, BodyTypeScale = 0,
		ProportionScale = 0 },
	largest = { HeightScale = 1.05, WidthScale = 1, DepthScale = 1, HeadScale = 1, BodyTypeScale = 1,
		ProportionScale = 0 },
}
local BUILD_NAMES = { "default", "smallest", "largest" }
local POSES = { "flat", "toe-carve", "heel-carve", "crouch", "grab", "fallen" }
local BODY = { "Head", "UpperTorso", "LowerTorso", "LeftUpperArm", "LeftLowerArm", "LeftHand", "RightUpperArm",
	"RightLowerArm", "RightHand", "LeftUpperLeg", "LeftLowerLeg", "LeftFoot", "RightUpperLeg", "RightLowerLeg",
	"RightFoot" }
-- Each joint: the two parts that meet there.
local JOINTS = {
	Waist = { "LowerTorso", "UpperTorso" }, Neck = { "UpperTorso", "Head" },
	LeftHip = { "LowerTorso", "LeftUpperLeg" }, LeftKnee = { "LeftUpperLeg", "LeftLowerLeg" },
	LeftAnkle = { "LeftLowerLeg", "LeftFoot" }, RightHip = { "LowerTorso", "RightUpperLeg" },
	RightKnee = { "RightUpperLeg", "RightLowerLeg" }, RightAnkle = { "RightLowerLeg", "RightFoot" },
	LeftShoulder = { "UpperTorso", "LeftUpperArm" }, LeftElbow = { "LeftUpperArm", "LeftLowerArm" },
	LeftWrist = { "LeftLowerArm", "LeftHand" }, RightShoulder = { "UpperTorso", "RightUpperArm" },
	RightElbow = { "RightUpperArm", "RightLowerArm" }, RightWrist = { "RightLowerArm", "RightHand" },
}
-- The rule rider's lead side is the avatar's left.
local SIDES = { "Left", "Right" }

local built = {}
local function riderOf(name: string)
	if not built[name] then
		local description = Instance.new("HumanoidDescription")
		for field, value in BUILDS[name] do
			(description :: any)[field] = value
		end
		built[name] = rig.build(description)
	end
	return built[name]
end

local function shown(label: string)
	for _, case in fixtures.load("skeleton").cases do
		if case.label == "pose:" .. label then
			local args = case.args
			return skeleton.create().update(args[1], args[2], args[3], args[4], args[5])
		end
	end
	error("no recorded pose " .. label)
end

-- Standing straight on level snow: where the rule rider is tallest and nothing leans.
local function upright()
	return skeleton.create().update({}, { crouch = 0, spineHinge = -0.08 }, 0, { x = 0, y = 1, z = 0 })
end

-- Where a frame is drawn from: the snow under the rider, at the height of the board.
local function under(frame)
	return THREE.Vector3.new(frame.origin.x, frame.parts.board.position.y, frame.origin.z)
end

-- A place in the frame (metres from the frame's origin) as studs in the scene, when
-- the frame is drawn from `under(frame)`.
local function studs(frame, point): Vector3
	return Vector3.new(point.x, point.y - frame.parts.board.position.y, point.z) * K
end

local function meets(rider, joint: string): number
	local pair = JOINTS[joint]
	local name = joint .. "RigAttachment"
	local a = rider.model[pair[1]][name].WorldPosition
	local b = rider.model[pair[2]][name].WorldPosition
	return (a - b).Magnitude
end

local function sole(rider, side: number): Vector3
	local foot = rider.model[SIDES[side] .. "Foot"]
	return foot.CFrame * Vector3.new(0, -foot.Size.Y / 2, 0)
end

local LEVEL = table.freeze({ x = 0, y = 1, z = 0 })
local HILL = table.freeze({ x = 0, y = 1, z = -0.35 })

-- In the air with the crouch held: the front hand on the board (hands.spec).
local function grabbing(grab: number?)
	return skeleton.create().update({ air = 1, heading = 0, speed = 18 }, { airborne = 1, crouch = 0.86, grab = grab or 1 },
		0, HILL)
end

-- Carving low, a hand sent `drag` of the way down to the snow: toward the toes
-- when `tilt` is positive, and then it is the trailing hand (hands.spec).
local function carving(tilt: number, drag: number, normal, crouch: number?)
	local sign = if tilt > 0 then 1 elseif tilt < 0 then -1 else 0
	return skeleton.create().update({ air = 0, heading = 0, speed = 18 }, { bodyTilt = tilt,
		boardRoll = 0.7 * sign * math.min(1, math.abs(tilt) / 0.4), crouch = crouch or 0.86, handDrag = drag }, 0,
		normal or LEVEL)
end

-- How far the lowest corner of one of a rider's parts is over the snow of the
-- frame it was stood in (metres), when that frame was drawn from `under(frame)`.
local function lowestOver(frame, part: BasePart): number
	local half = part.Size / 2
	local lowest = math.huge
	for corner = 0, 7 do
		local place = part.CFrame * Vector3.new(if corner % 2 == 0 then half.X else -half.X,
			if corner // 2 % 2 == 0 then half.Y else -half.Y, if corner // 4 == 0 then half.Z else -half.Z)
		local x, z = place.X / K, place.Z / K
		local snow = frame.snow.height + frame.snow.x * x + frame.snow.z * z
		lowest = math.min(lowest, place.Y / K + frame.parts.board.position.y - snow)
	end
	return lowest
end

-- How far a place is from a part: nothing when it is inside it (studs).
local function outside(part: BasePart, place: Vector3): number
	local own = part.CFrame:PointToObjectSpace(place)
	local half = part.Size / 2
	return Vector3.new(math.max(0, math.abs(own.X) - half.X), math.max(0, math.abs(own.Y) - half.Y),
		math.max(0, math.abs(own.Z) - half.Z)).Magnitude
end

-- How far, in radians, a rider's chest is turned from where the frame has it.
local function chestOff(rider, frame): number
	local q = frame.parts.chest.rotation
	local wanted = CFrame.new(0, 0, 0, q.x, q.y, q.z, q.w) * CFrame.Angles(0, -math.pi / 2, 0)
	local _, angle = (wanted:Inverse() * rider.model.UpperTorso.CFrame.Rotation):ToAxisAngle()
	return math.abs(angle)
end

return {
	["a rig is an R15 avatar that nothing else moves: anchored, no scripts, no name over its head"] = function()
		for _, name in BUILD_NAMES do
			local rider = riderOf(name)
			local humanoid = rider.model:FindFirstChildOfClass("Humanoid")
			expect.equal(humanoid.RigType, Enum.HumanoidRigType.R15, name)
			expect.equal(humanoid.EvaluateStateMachine, false, name .. " state machine")
			expect.equal(humanoid.DisplayDistanceType, Enum.HumanoidDisplayDistanceType.None, name .. " name")
			expect.equal(humanoid.HealthDisplayType, Enum.HumanoidHealthDisplayType.AlwaysOff, name .. " health")
			for _, part in BODY do
				expect.equal(rider.model[part].Anchored, true, name .. " " .. part)
				expect.equal(rider.model[part].CanCollide, false, name .. " " .. part .. " collides")
			end
			for _, descendant in rider.model:GetDescendants() do
				expect.equal(descendant:IsA("LuaSourceContainer"), false, name .. " " .. descendant.Name)
			end
		end
	end,

	["standing straight, the top of any avatar's head is where the rule rider's is"] = function()
		local frame = upright()
		local head = frame.parts.head
		local top = THREE.Vector3.new(0, rig.HEAD_TOP, 0):applyQuaternion(head.rotation):add(head.position)
		for _, name in BUILD_NAMES do
			local rider = riderOf(name)
			rig.apply(rider, frame, under(frame))
			local avatarTop = rider.model.Head.CFrame * Vector3.new(0, rider.model.Head.Size.Y / 2, 0)
			expect.near(avatarTop.Y / K, studs(frame, top).Y / K, 0.02, name .. " head top, metres up")
		end
	end,

	["the feet are in the bindings, flat and crouched, whatever the avatar's build"] = function()
		for _, name in BUILD_NAMES do
			local rider = riderOf(name)
			for _, pose in { "flat", "crouch" } do
				local frame = shown(pose)
				rig.apply(rider, frame, under(frame))
				for side = 1, 2 do
					local binding = studs(frame, board.binding(frame.parts.board, side).position)
					local off = (sole(rider, side) - binding).Magnitude / K
					expect.truthy(off < 0.03, `{name} {pose}: foot {side} is {off} m from its binding`)
				end
			end
		end
	end,

	["in every pose every joint stays together and nothing is nowhere"] = function()
		for _, name in BUILD_NAMES do
			local rider = riderOf(name)
			for _, pose in POSES do
				local frame = shown(pose)
				rig.apply(rider, frame, under(frame))
				for _, part in BODY do
					local at = rider.model[part].Position
					expect.truthy(at.X == at.X and at.Y == at.Y and at.Z == at.Z, `{name} {pose}: {part} is nowhere`)
					expect.truthy(at.Magnitude < 20, `{name} {pose}: {part} is {at.Magnitude} studs away`)
				end
				for joint in JOINTS do
					local gap = meets(rider, joint)
					expect.truthy(gap < 0.02, `{name} {pose}: {joint} is {gap} studs apart`)
				end
			end
		end
	end,

	["the straighter leg is as straight as the rule rider's: the same share of the avatar's own leg length"] = function()
		local sizes = skeleton.SIZES
		for _, name in BUILD_NAMES do
			local rider = riderOf(name)
			local shares = {}
			for _, pose in { "flat", "crouch", "toe-carve", "heel-carve" } do
				local frame = shown(pose)
				rig.apply(rider, frame, under(frame))
				-- (The straighter leg of the two: it is the one that holds the hips down.)
				local share, rule = 0, 0
				for side, way in SIDES do
					local hip = rider.model.LowerTorso[way .. "HipRigAttachment"].WorldPosition
					local knee = rider.model[way .. "UpperLeg"][way .. "KneeRigAttachment"].WorldPosition
					local ankle = rider.model[way .. "Foot"][way .. "AnkleRigAttachment"].WorldPosition
					share = math.max(share, (hip - ankle).Magnitude / ((hip - knee).Magnitude + (knee - ankle).Magnitude))
					rule = math.max(rule,
						frame.joints.hips[side]:distanceTo(frame.joints.ankles[side]) / (sizes.thigh + sizes.shin))
				end
				expect.near(share, rule, 0.01, `{name} {pose}: how straight the straighter leg is`)
				shares[pose] = share
			end
			expect.truthy(shares.crouch < shares.flat - 0.03, name .. " crouches lower than it stands")
		end
	end,

	["the hips are over the feet the way the rule rider's are"] = function()
		for _, name in BUILD_NAMES do
			local rider = riderOf(name)
			for _, pose in { "flat", "crouch", "toe-carve", "heel-carve" } do
				local frame = shown(pose)
				rig.apply(rider, frame, under(frame))
				local feet = (rider.model.LeftFoot.LeftAnkleRigAttachment.WorldPosition
					+ rider.model.RightFoot.RightAnkleRigAttachment.WorldPosition) / 2
				local hips = (rider.model.LowerTorso.LeftHipRigAttachment.WorldPosition
					+ rider.model.LowerTorso.RightHipRigAttachment.WorldPosition) / 2
				local ruleFeet = THREE.Vector3.new():copy(frame.joints.ankles[1]):add(frame.joints.ankles[2]):multiplyScalar(0.5)
				local ruleWay = studs(frame, frame.parts.body.position) - studs(frame, ruleFeet)
				expect.truthy((hips - feet).Unit:Dot(ruleWay.Unit) > 0.9999, `{name} {pose}: the hips' way from the feet`)
			end
		end
	end,

	["the front hand going for the board is on it, whatever the avatar's build"] = function()
		for label, frame in { recorded = shown("grab"), hill = grabbing() } do
			expect.truthy(frame.holds[1] > 0.99 and frame.onSnow[1] == 0, `{label}: the front hand is for the board`)
			for _, name in BUILD_NAMES do
				local rider = riderOf(name)
				rig.apply(rider, frame, under(frame))
				local off = outside(rider.model.LeftHand, studs(frame, frame.grips[1])) / K
				expect.truthy(off < 0.01, `{label} {name}: the hand is {off} m off where the board is held`)
			end
		end
	end,

	["an arm too short for what its hand holds brings the chest over to it, and no further than that"] = function()
		for _, name in BUILD_NAMES do
			local rider = riderOf(name)
			-- With nothing held the chest is turned as the frame has it.
			for _, pose in { "flat", "crouch", "toe-carve" } do
				local frame = shown(pose)
				if frame.holds[1] == 0 and frame.holds[2] == 0 then
					rig.apply(rider, frame, under(frame))
					expect.truthy(chestOff(rider, frame) < 1e-3, `{name} {pose}: the chest is {chestOff(rider, frame)} rad off`)
				end
			end
			-- Reaching, it gives no more than a rider's back does, and only if the
			-- arm is at its full length.
			local frame = grabbing()
			rig.apply(rider, frame, under(frame))
			local off = chestOff(rider, frame)
			expect.truthy(off < 0.6, `{name}: reaching for the board turns the chest {off} rad`)
			if off > 1e-3 then
				local shoulder = rider.model.UpperTorso.LeftShoulderRigAttachment.WorldPosition
				local elbow = rider.model.LeftUpperArm.LeftElbowRigAttachment.WorldPosition
				local hand = rider.model.LeftHand.Position
				local straight = (hand - shoulder).Magnitude / ((hand - elbow).Magnitude + (elbow - shoulder).Magnitude)
				expect.truthy(straight > 0.97, `{name}: the chest gave {off} rad with the arm only {straight} straight`)
			end
			-- For something far out of reach it gives what a back gives, and stops.
			local far = grabbing()
			far.grips[1].y -= 1.5
			rig.apply(rider, far, under(far))
			local most = chestOff(rider, far)
			expect.truthy(most > 0.3 and most < 0.5 + 1e-3, `{name}: what is out of reach turns the chest {most} rad`)
		end
	end,

	["no part of a hand is ever under the snow, whatever the avatar's build"] = function()
		local frames = {}
		for _, pose in { "flat", "toe-carve", "heel-carve", "crouch", "grab" } do
			frames[pose] = function()
				return shown(pose)
			end
		end
		for _, tilt in { -0.6, -0.3, 0, 0.3, 0.6 } do
			for _, drag in { 0, 0.5, 0.8, 1 } do
				for hill, normal in { level = LEVEL, hill = HILL } do
					frames[`lean {tilt} hand {drag} {hill}`] = function()
						return carving(tilt, drag, normal)
					end
				end
			end
		end
		frames["crouched right down"] = function()
			return carving(0, 0, LEVEL, 1)
		end
		for _, name in BUILD_NAMES do
			local rider = riderOf(name)
			for label, make in frames do
				local frame = make()
				rig.apply(rider, frame, under(frame))
				for side = 1, 2 do
					local low = lowestOver(frame, rider.model[SIDES[side] .. "Hand"])
					expect.truthy(low > -1e-3, `{name} {label}: the {SIDES[side]} hand is {-low} m into the snow`)
				end
			end
		end
	end,

	["a hand that holds nothing keeps off the snow: riding low in a straight line, neither is on it"] = function()
		local frames = { crouch = shown("crouch"), ["right down"] = carving(0, 0, LEVEL, 1),
			["right down on the hill"] = carving(0, 0, HILL, 1) }
		for _, name in BUILD_NAMES do
			local rider = riderOf(name)
			for label, frame in frames do
				expect.truthy(frame.holds[1] == 0 and frame.holds[2] == 0, `{label}: neither hand is held`)
				rig.apply(rider, frame, under(frame))
				for side = 1, 2 do
					local low = lowestOver(frame, rider.model[SIDES[side] .. "Hand"])
					expect.truthy(low > 0.1, `{name} {label}: the {SIDES[side]} hand is {low} m over the snow`)
				end
			end
		end
	end,

	["a hand laid on the snow is on it, not over it, whatever the avatar's build"] = function()
		for _, name in BUILD_NAMES do
			local rider = riderOf(name)
			for edge, tilt in { toe = 0.5, heel = -0.5 } do
				for hill, normal in { level = LEVEL, hill = HILL } do
					local frame = carving(tilt, 1, normal)
					local side = if edge == "toe" then 2 else 1
					expect.truthy(frame.holds[side] > 0.9 and frame.onSnow[side] == 1, `{edge}: hand {side} is for the snow`)
					rig.apply(rider, frame, under(frame))
					local low = lowestOver(frame, rider.model[SIDES[side] .. "Hand"])
					expect.truthy(low > -1e-3 and low < 0.02, `{name} {edge} {hill}: the hand is {low} m over the snow`)
					-- And the arm has room over it: it is not folded up into the snow.
					for _, part in { "LowerArm", "UpperArm" } do
						local clear = lowestOver(frame, rider.model[SIDES[side] .. part])
						expect.truthy(clear > 0, `{name} {edge} {hill}: the {part} is {-clear} m into the snow`)
					end
				end
			end
		end
	end,

	["a hand laid on snow that stands higher or lies lower than the hill's own line is on that snow"] = function()
		for _, name in BUILD_NAMES do
			local rider = riderOf(name)
			for edge, tilt in { toe = 0.5, heel = -0.5 } do
				for _, height in { 0.12, -0.1 } do
					local frame = skeleton.create().update({ air = 0, heading = 0, speed = 18 }, { bodyTilt = tilt,
						boardRoll = if tilt > 0 then 0.7 else -0.7, crouch = 0.86, handDrag = 1 }, 0, LEVEL, nil,
						function() return height end)
					local side = if edge == "toe" then 2 else 1
					rig.apply(rider, frame, under(frame))
					-- (`lowestOver` is over the hill's own line, which is the level here.)
					local low = lowestOver(frame, rider.model[SIDES[side] .. "Hand"]) - height
					expect.truthy(low > -1e-3 and low < 0.02,
						`{name} {edge}, snow {height} m off the line: the hand is {low} m over it`)
				end
			end
		end
	end,

	["a hand comes down to the snow, and one hand takes over from the other, without a jump"] = function()
		local rider = riderOf("default")
		local function hands(frame)
			rig.apply(rider, frame, under(frame))
			return { rider.model.LeftHand.Position / K, rider.model.RightHand.Position / K,
				rider.model.UpperTorso.Position / K }
		end
		local function steady(label: string, limit: number, count: number, make: (number) -> any)
			local before = hands(make(0))
			for step = 1, count do
				local after = hands(make(step))
				for index, place in after do
					local moved = (place - before[index]).Magnitude
					expect.truthy(moved < limit, `{label}, step {step}: part {index} moved {moved} m`)
				end
				before = after
			end
		end
		for edge, tilt in { toe = 0.5, heel = -0.5 } do
			steady(`the hand going down on the {edge} side`, 0.08, 100, function(step)
				return carving(tilt, step / 100, HILL)
			end)
		end
		steady("changing edge with a hand down", 0.08, 240, function(step)
			return carving(-0.6 + step * 0.005, 1, HILL)
		end)
		steady("the grab coming on", 0.08, 100, function(step)
			return grabbing(step / 100)
		end)
	end,

	["a rider far down the mountain is drawn as exactly as one at the top"] = function()
		local rider = riderOf("default")
		local args
		for _, case in fixtures.load("skeleton").cases do
			if case.label == "pose:flat" then
				args = case.args
			end
		end
		local function feetApart(downhill: number)
			local state = table.clone(args[1])
			state.position = { across = state.position.across, downhill = downhill }
			local frame = skeleton.create().update(state, args[2], args[3], args[4], args[5])
			rig.apply(rider, frame, under(frame))
			expect.truthy(rider.model.LowerTorso.Position.Magnitude < 20, "drawn about the middle of the world")
			return sole(rider, 1) - sole(rider, 2), rider.model.Head.Position - sole(rider, 1)
		end
		local near, nearHead = feetApart(args[1].position.downhill)
		local far, farHead = feetApart(args[1].position.downhill + 250000)
		expect.truthy((near - far).Magnitude < 1e-4, "feet")
		expect.truthy((nearHead - farHead).Magnitude < 1e-4, "head")
	end,

	["the origin moves the whole rider and nothing else"] = function()
		local rider = riderOf("default")
		local frame = shown("flat")
		local from = under(frame)
		rig.apply(rider, frame, from)
		local before = rider.model.Head.Position
		local moved = THREE.Vector3.new(from.x - 3, from.y + 1, from.z + 5)
		rig.apply(rider, frame, moved)
		local after = rider.model.Head.Position
		expect.truthy((after - before - Vector3.new(3, -1, -5) * K).Magnitude < 1e-3, "head")
	end,

	["how thick an avatar is, for lying on the snow, is read off its own parts in metres"] = function()
		for _, name in BUILD_NAMES do
			local rider = riderOf(name)
			local thick = rig.thickness(rider)
			local chest = rider.torso.upper.Size
			expect.near(thick.torso, math.min(chest.X, chest.Y, chest.Z) / 2 / K, 1e-9, name .. ": half the chest's depth")
			for _, part in { "head", "torso", "arm", "leg" } do
				expect.truthy(thick[part] > 0.04 and thick[part] < 0.6, `{name}: {part} {thick[part]} m`)
			end
		end
		expect.truthy(rig.thickness(riderOf("largest")).torso > rig.thickness(riderOf("smallest")).torso, "a bigger build is thicker")
	end,

	["a destroyed rig is gone"] = function()
		local description = Instance.new("HumanoidDescription")
		local rider = rig.build(description)
		local model = rider.model
		rig.destroy(rider)
		expect.equal(model.Parent, nil)
		expect.equal(#model:GetChildren(), 0, "nothing left in it")
	end,

	["the board is a deck, two tips that flex and two bindings, set down where the skeleton has it"] = function()
		local frame = shown("flat")
		local model = board.build()
		for _, name in { "Deck", "Nose", "Tail" } do
			expect.truthy(model:FindFirstChild(name), name)
		end
		for _, part in model:GetDescendants() do
			if part:IsA("BasePart") then
				expect.equal(part.Anchored, true, part.Name)
				expect.equal(part.CanCollide, false, part.Name)
			end
		end
		board.apply(model, frame, {}, under(frame))
		local deck = model.Deck :: BasePart
		-- The deck's top is the top of the board, under the middle of it.
		local top = THREE.Vector3.new(0, board.BOARD.top, 0):applyQuaternion(frame.parts.board.rotation)
			:add(frame.parts.board.position)
		local deckTop = deck.CFrame * Vector3.new(0, deck.Size.Y / 2, 0)
		expect.truthy((deckTop - studs(frame, top)).Magnitude < 1e-3, "deck top")
		-- Loaded, both tips lift (measured along the board's own up: it lies on a slope).
		local up = (deck.CFrame :: CFrame).YVector
		local resting = { nose = (model.NoseEnd :: BasePart).Position, tail = (model.TailEnd :: BasePart).Position }
		board.apply(model, frame, { boardFlex = 1 }, under(frame))
		expect.truthy(((model.NoseEnd :: BasePart).Position - resting.nose):Dot(up) > 0.008, "the nose lifts")
		expect.truthy(((model.TailEnd :: BasePart).Position - resting.tail):Dot(up) > 0.008, "the tail lifts")
		model:Destroy()
	end,

	["the board and its bindings stay a modest number of parts"] = function()
		local model = board.build()
		local count = 0
		for _, part in model:GetDescendants() do
			if part:IsA("BasePart") then
				count += 1
			end
		end
		expect.truthy(count <= 70, `{count} parts`)
		model:Destroy()
	end,

	["each binding has a baseplate on a disc, a heel cup, a highback, two straps with ratchets"] = function()
		local model = board.build()
		for _, side in { "Lead", "Trailing" } do
			for _, name in { "Plate", "Disc", "HeelCup", "Highback", "AnkleStrap", "AnkleBuckle", "ToeStrap",
				"ToeBuckle" } do
				expect.truthy(model:FindFirstChild(side .. name), side .. name)
			end
		end
		model:Destroy()
	end,

	["every part of a binding is on the board round the foot, and the highback stands behind the heel"] = function()
		for _, pose in POSES do
			local frame = shown(pose)
			for _, foot in { Vector3.new(1, 0.3, 1), Vector3.new(0.8, 0.25, 1.1) } do
				local model = board.build(foot)
				board.apply(model, frame, {}, under(frame))
				local long, tall, wide = foot.Z, foot.Y, foot.X
				for side, name in { "Lead", "Trailing" } do
					local binding = board.binding(frame.parts.board, side)
					local q = binding.rotation
					local at = CFrame.new(studs(frame, binding.position)) * CFrame.new(0, 0, 0, q.x, q.y, q.z, q.w)
					for _, part in model:GetChildren() do
						if part:IsA("BasePart") and string.sub(part.Name, 1, #name) == name then
							local own = at:PointToObjectSpace(part.Position)
							local label = `{pose} {part.Name}`
							expect.truthy(math.abs(own.X) < long / 2 + 0.25, `{label}: {own.X} studs along the foot`)
							expect.truthy(math.abs(own.Z) < wide / 2 + 0.2, `{label}: {own.Z} studs across the foot`)
							expect.truthy(own.Y > -1e-4, `{label}: under the deck's top`)
						end
					end
					-- The disc is screwed to the deck: its underside on the topsheet.
					local disc = model[name .. "Disc"] :: BasePart
					local discOwn = at:PointToObjectSpace(disc.Position)
					expect.near(discOwn.Y - disc.Size.X / 2, 0, 1e-3, `{pose} {name} disc on the deck`)
					-- The highback: behind the heel, taller than the foot, leaning in over the calf.
					local highback = model[name .. "Highback"] :: BasePart
					local foot0 = at:PointToObjectSpace(highback.CFrame * Vector3.new(0, -highback.Size.Y / 2, 0))
					local top = at:PointToObjectSpace(highback.CFrame * Vector3.new(0, highback.Size.Y / 2, 0))
					expect.truthy(foot0.X < -long / 2, `{pose} {name}: the highback's foot is {foot0.X} studs from the heel`)
					expect.truthy(top.Y > board.PLATE * K + tall + 0.2, `{pose} {name}: the highback is {top.Y} studs tall`)
					expect.truthy(top.X > foot0.X, `{pose} {name}: the highback leans forward`)
					expect.truthy(math.abs(top.Z) < 0.05, `{pose} {name}: the highback is behind the middle of the heel`)
				end
				model:Destroy()
			end
		end
	end,

	["everything past a tip's hinge bends with it, and nothing on the flat of the board does"] = function()
		local frame = shown("flat")
		local model = board.build()
		board.apply(model, frame, {}, under(frame))
		local deck = (model.Deck :: BasePart).CFrame
		local resting = {}
		for _, part in model:GetChildren() do
			if part:IsA("BasePart") then
				resting[part] = deck:PointToObjectSpace(part.Position)
			end
		end
		board.apply(model, frame, { boardFlex = 1 }, under(frame))
		local tips = 0
		for part, before in resting do
			local moved = (deck:PointToObjectSpace(part.Position) - before).Magnitude
			local along = math.abs(before.Z) / K
			if along > board.BOARD.flat + 0.02 then
				tips += 1
				expect.truthy(moved > 0.002, `{part.Name}, past the hinge, moved {moved} studs`)
			elseif along < board.BOARD.flat - 0.02 then
				expect.truthy(moved < 1e-6, `{part.Name}, on the flat, moved {moved} studs`)
			end
		end
		expect.truthy(tips >= 4, `{tips} parts on the tips`)
		model:Destroy()
	end,

	["the board is waisted: narrower between the feet than where the tips begin"] = function()
		local model = board.build()
		local level = { origin = { x = 0, y = 0, z = 0 },
			parts = { board = { position = { x = 0, y = 0, z = 0 }, rotation = { x = 0, y = 0, z = 0, w = 1 } } } }
		board.apply(model, level, {}, { x = 0, y = 0, z = 0 })
		local params = RaycastParams.new()
		params.FilterType = Enum.RaycastFilterType.Include
		local parent = Instance.new("Folder")
		parent.Parent = workspace
		model.Parent = parent
		for _, part in model:GetChildren() do
			if part:IsA("BasePart") then
				part.CanQuery = true
			end
		end
		params.FilterDescendantsInstances = { model }
		-- Rays from out past the toe edge, at the height of the topsheet, along the board.
		local function edge(z: number): number
			local from = Vector3.new(2 * K, (board.BOARD.top - 0.01) * K, z * K)
			local hit = workspace:Raycast(from, Vector3.new(-2 * K, 0, 0), params)
			return if hit then hit.Position.X / K else 0
		end
		local waist, nose, tail = edge(0), edge(-board.BOARD.flat + 0.01), edge(board.BOARD.flat - 0.01)
		parent:Destroy()
		expect.near(waist, board.BOARD.waist, 0.01, "half the waist")
		expect.truthy(nose > waist + 0.02 and tail > waist + 0.02, `waist {waist} m, by the nose {nose}, by the tail {tail}`)
	end,

	["each binding is on the deck straight under the rule rider's ankle"] = function()
		local sizes = skeleton.SIZES
		for _, pose in POSES do
			local frame = shown(pose)
			for side = 1, 2 do
				local binding = board.binding(frame.parts.board, side)
				local up = THREE.Vector3.new(0, 1, 0):applyQuaternion(frame.parts.board.rotation)
				local under = THREE.Vector3.new():copy(frame.joints.ankles[side])
					:addScaledVector(up, -(sizes.ankleHeight - board.BOARD.top))
				expect.truthy(under:distanceTo(binding.position) < 1e-9, `{pose} binding {side}`)
			end
		end
	end,
}
