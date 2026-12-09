-- Where a rider's hands go when they hold on to something: to the board in the
-- air (a backside grab: the front hand on the heel edge), and to the snow in a
-- carve ridden low (whichever hand is on the side of them the snow is).
-- This is the game's own and not the browser's: skeleton.spec holds everything
-- else to three.js, and leaves out the frames in which a hand is held.

local expect = require(script.Parent.expect)
local shared = script.Parent.Parent.SlopeBlox
local THREE = require(shared.three)
local skeleton = require(shared.rider.skeleton)

local LEVEL = table.freeze({ x = 0, y = 1, z = 0 })
local HILL = table.freeze({ x = 0, y = 1, z = -0.35 })
local SIZES = skeleton.SIZES
-- The rule rider's whole arm, shoulder to the middle of the hand.
local ARM = SIZES.upperArm + SIZES.forearm

local function vector(point)
	return THREE.Vector3.new(point.x, point.y, point.z)
end

-- How high a place in a frame is over the snow the skeleton was given.
local function over(point, normal, ground: number?): number
	return point.y - ((ground or 0) - (normal.x * point.x + normal.z * point.z) / normal.y)
end

-- A place in a frame, in the board's own space: x toward the toes, y up off the
-- deck, z toward the tail.
local function onBoard(frame, point)
	local board = frame.parts.board
	return vector(point):sub(board.position):applyQuaternion(THREE.Quaternion.new():copy(board.rotation):invert())
end

-- One of a part's own axes, as it points in the scene.
local function axis(part, x: number, y: number, z: number)
	return THREE.Vector3.new(x, y, z):applyQuaternion(part.rotation)
end

local function boneLengths(frame, label: string)
	local joints = frame.joints
	for side = 1, 2 do
		expect.near(joints.hips[side]:distanceTo(joints.knees[side]), SIZES.thigh, 1e-9, `{label}: thigh {side}`)
		expect.near(joints.knees[side]:distanceTo(joints.ankles[side]), SIZES.shin, 1e-9, `{label}: shin {side}`)
		expect.near(joints.shoulders[side]:distanceTo(joints.elbows[side]), SIZES.upperArm, 1e-9, `{label}: upper arm {side}`)
		expect.near(joints.elbows[side]:distanceTo(joints.hands[side]), SIZES.forearm, 1e-9, `{label}: forearm {side}`)
	end
end

-- Every joint of a frame, copied: a skeleton writes its one frame over each time.
local function snapshot(frame)
	local seen = {}
	for name, pair in frame.joints do
		seen[name] = { vector(pair[1]), vector(pair[2]) }
	end
	seen.board = vector(frame.parts.board.position)
	return seen
end

local function furthestMoved(before, after): (number, string)
	local furthest, which = 0, ""
	for name, pair in before do
		if name == "board" then
			local moved = pair:distanceTo(after.board)
			if moved > furthest then
				furthest, which = moved, "board"
			end
		else
			for side = 1, 2 do
				local moved = pair[side]:distanceTo(after[name][side])
				if moved > furthest then
					furthest, which = moved, name .. " " .. side
				end
			end
		end
	end
	return furthest, which
end

-- In the air with the crouch held, as the animator shows it: tucked, grabbing.
local function grabbing(grab: number, changes: { [string]: any }?, stateChanges: { [string]: any }?)
	local state = { air = 1, heading = 0, speed = 18 }
	for key, value in stateChanges or {} do
		state[key] = value
	end
	local pose = { airborne = 1, crouch = 0.86, grab = grab }
	for key, value in changes or {} do
		pose[key] = value
	end
	return skeleton.create().update(state, pose, 0, HILL)
end

-- Carving low: `tilt` is the pose's lean (toward the toes of a rider going
-- nose first when it is positive), `drag` how far the hand is sent down.
local function carving(tilt: number, drag: number, normal, stateChanges: { [string]: any }?, crouch: number?)
	local state = { air = 0, heading = 0, speed = 18 }
	for key, value in stateChanges or {} do
		state[key] = value
	end
	local sign = if tilt > 0 then 1 elseif tilt < 0 then -1 else 0
	local pose = { bodyTilt = tilt, boardRoll = 0.7 * sign * math.min(1, math.abs(tilt) / 0.4), crouch = crouch or 0.86,
		handDrag = drag }
	return skeleton.create().update(state, pose, 0, normal or LEVEL)
end

local SWITCH = table.freeze({ boardYaw = math.pi, torsoYaw = math.pi })
-- Riding switch as the rules have it: the board's tail going first, and said so.
local RIDING_SWITCH = table.freeze({ boardYaw = math.pi, torsoYaw = math.pi, switchRiding = true })

-- Grabbing as in a jump: taken off from the snow riding the way the state says (a
-- skeleton keeps how the board lay as it left), and in the air with the board come
-- round to `turned`, if that is given.
local function flown(grab: number, changes: { [string]: any }?, stateChanges: { [string]: any }?, turned: number?)
	local bones = skeleton.create()
	local state = { air = 0, heading = 0, speed = 18 }
	for key, value in stateChanges or {} do
		state[key] = value
	end
	bones.update(state, { crouch = 0.86 }, 0, HILL)
	state.air = 1
	if turned then
		state.boardYaw, state.torsoYaw = turned, turned
	end
	local pose = { airborne = 1, crouch = 0.86, grab = grab }
	for key, value in changes or {} do
		pose[key] = value
	end
	return bones.update(state, pose, 0, HILL)
end

-- How far a rider riding switch is from a rider riding nose first seen in a
-- mirror stood along the hill: their worst joint, in metres, and which. (In the
-- mirror the foot going first is the other foot, and the hand leading the other hand.)
local function offMirror(regular, switch): (number, string)
	local worst, which = 0, ""
	for name, pair in regular.joints do
		for side = 1, 2 do
			local a, b = pair[side], switch.joints[name][3 - side]
			local off = math.sqrt((a.x + b.x) ^ 2 + (a.y - b.y) ^ 2 + (a.z - b.z) ^ 2)
			if off > worst then
				worst, which = off, `{name} {side}`
			end
		end
	end
	return worst, which
end

return {
	-- The grab.

	["grabbing, the front hand is on the board's heel edge between the feet, and the back hand is free"] = function()
		local frame = grabbing(1)
		expect.near(frame.holds[1], 1, 1e-9, "the front hand is held")
		expect.equal(frame.holds[2], 0, "the back hand is free")
		local hand = onBoard(frame, frame.joints.hands[1])
		expect.truthy(hand.x < -0.12 and hand.x > -0.3, `on the heel edge: {hand.x} m across the board`)
		expect.truthy(math.abs(hand.y - 0.1) < 0.09, `at the deck: {hand.y} m over the board`)
		expect.truthy(hand.z < 0 and hand.z > -(SIZES.stance - 0.12), `between the feet, toward the front one: {hand.z} m along`)
		expect.truthy(frame.joints.shoulders[1]:distanceTo(frame.joints.hands[1]) <= ARM + 1e-9, "the arm is no longer than it is")
		boneLengths(frame, "grabbing")
	end,

	["the board is drawn up behind them and tipped heel edge up to meet the hand"] = function()
		local riding = grabbing(0)
		local frame = grabbing(1)
		local board = frame.parts.board
		local hips = frame.parts.body.position
		local toe = axis(board, 1, 0, 0)
		expect.truthy(toe.y < -0.35, `the toe edge is tipped well down: {toe.y}`)
		-- Behind them: the way their back faces, which is the board's heel side.
		local back = axis(riding.parts.board, -1, 0, 0):setY(0):normalize()
		local behind = vector(board.position):sub(hips):dot(back)
		expect.truthy(behind > 0.15, `the board is {behind} m behind the hips`)
		local below = hips.y - board.position.y
		expect.truthy(below > 0.15 and below < 0.75, `and {below} m below them`)
		-- Turned a little across behind them, nose toward their back: from behind
		-- the rider it shows as a board and not as its tail end.
		local nose = axis(board, 0, 0, -1):setY(0):normalize()
		local turned = nose:dot(back)
		expect.truthy(turned > 0.3 and turned < 0.7, `the nose is turned {turned} toward their back`)
	end,

	["grabbing, they come up off their knees and reach down to the board with the front shoulder"] = function()
		local frame = grabbing(1)
		local up = axis(frame.parts.chest, 0, 1, 0)
		-- (Balled over the knees the chest leans 0.6 toward the toes.)
		local toes = axis(grabbing(0).parts.board, 1, 0, 0):setY(0):normalize()
		expect.truthy(math.abs(up:dot(toes)) < 0.3, `the chest leans {up:dot(toes)} toward the toes`)
		local shoulders = frame.joints.shoulders
		expect.truthy(shoulders[2].y - shoulders[1].y > 0.15,
			`the front shoulder is {shoulders[2].y - shoulders[1].y} m the lower`)
		local head, board = frame.parts.head.position, frame.parts.board.position
		expect.truthy(head.y - board.y > 1.05, `head to board is {head.y - board.y} m`)
	end,

	["the hand that is free is thrown up and out in front of them, clear of the body and the head"] = function()
		local frame = grabbing(1)
		local hand, shoulder = frame.joints.hands[2], frame.joints.shoulders[2]
		expect.truthy(hand.y > shoulder.y + 0.2, `above its shoulder: {hand.y - shoulder.y} m over it`)
		local chest = frame.parts.chest.position
		local out = math.sqrt((hand.x - chest.x) ^ 2 + (hand.z - chest.z) ^ 2)
		expect.truthy(out > 0.6, `{out} m out from the chest`)
		-- In front: the way the chest faces. And not in front of the head, seen
		-- from behind the board's tail, where the game looks from.
		local front = axis(frame.parts.chest, 1, 0, 0)
		expect.truthy(vector(hand):sub(shoulder):dot(front) > 0.15, "in front of its shoulder")
		local head = frame.parts.head.position
		expect.truthy(math.abs(hand.x - head.x) > 0.35, `{math.abs(hand.x - head.x)} m to the side of the head`)
	end,

	["the arm that grabs goes down behind the front leg, not through it"] = function()
		local frame = grabbing(1)
		local joints = frame.joints
		for _, name in { "hands", "elbows" } do
			for side = 1, 2 do
				local apart = joints[name][1]:distanceTo(joints.knees[side])
				expect.truthy(apart > 0.2, `{name} to knee {side}: {apart} m`)
			end
		end
		-- The elbow is on the heel side of the front thigh.
		local elbow, knee = onBoard(frame, joints.elbows[1]), onBoard(frame, joints.knees[1])
		expect.truthy(elbow.x < knee.x, "the elbow is behind the knee")
	end,

	["a grab comes on and lets go without a jump, and with none held the rider is as they were"] = function()
		local plain = snapshot(skeleton.create().update({ air = 1, heading = 0, speed = 18 },
			{ airborne = 1, crouch = 0.86 }, 0, HILL))
		local before = snapshot(grabbing(0))
		expect.near((furthestMoved(plain, before)), 0, 1e-12, "no grab is no change")
		for step = 1, 40 do
			local after = snapshot(grabbing(step / 40))
			local moved, which = furthestMoved(before, after)
			expect.truthy(moved < 0.08, `grab {step / 40}: {which} moved {moved} m in one step`)
			before = after
		end
	end,

	["it is a grab only in the air: the same crouch on the snow reaches for nothing"] = function()
		local plain = snapshot(grabbing(0, nil, { air = 0 }))
		local frame = grabbing(1, nil, { air = 0 })
		expect.equal(frame.holds[1], 0, "front hand")
		expect.equal(frame.holds[2], 0, "back hand")
		local moved, which = furthestMoved(plain, snapshot(frame))
		expect.equal(moved, 0, `nothing is where it would not be: {which}`)
	end,

	["coming down with the board still in hand, it goes back under them without a jump"] = function()
		local before = snapshot(grabbing(1, nil, { air = 0.2 }))
		for step = 1, 50 do
			local air = 0.2 - step * 0.004
			local after = snapshot(grabbing(1, nil, { air = air }))
			local moved, which = furthestMoved(before, after)
			expect.truthy(moved < 0.08, `{air} m up: {which} moved {moved} m in one step`)
			before = after
		end
	end,

	-- (The game brings a grab on in stages, shared/rider/transitions: the pose says
	-- how far each has got. A pose that says only `grab` is all of it at once.)
	["the hand closes on the board only as far as the pose says it has reached"] = function()
		local whole = grabbing(1)
		local wholeBoard, wholeShoulder = vector(whole.parts.board.position), whole.joints.shoulders[1].y
		local frame = grabbing(1, { grabReach = 0 })
		expect.equal(frame.holds[1], 0, "the hand holds nothing yet")
		expect.near(vector(frame.parts.board.position):distanceTo(wholeBoard), 0, 1e-9, "the board is drawn up all the same")
		expect.truthy(onBoard(frame, frame.joints.hands[1]).y > 0.3, "and the hand is not down on it")
		expect.truthy(frame.joints.shoulders[1].y > wholeShoulder + 0.1, "nor has the shoulder dipped to it")
		local half = grabbing(1, { grabReach = 0.5 })
		expect.near(half.holds[1], 0.5, 1e-9, "half way there it is half held")
		boneLengths(frame, "board up, hand free")
		boneLengths(half, "board up, hand half way")
	end,

	["the free arm is thrown only as far as the pose says, and is still coming down once the board has landed"] = function()
		local function fromShoulder(frame)
			return vector(frame.joints.hands[2]):sub(frame.joints.shoulders[2])
		end
		local carried = fromShoulder(grabbing(0))
		local thrown = fromShoulder(grabbing(1))
		expect.near(fromShoulder(grabbing(1, { grabThrow = 0 })):distanceTo(carried), 0, 1e-9,
			"not thrown yet, it is carried as it was")
		-- Back on the snow nothing is grabbed, and the arm is part of the way down.
		local landed = grabbing(0, { grabThrow = 0.5 }, { air = 0 })
		expect.equal(landed.holds[1], 0, "nothing is held on the snow")
		local arm = fromShoulder(landed)
		expect.truthy(arm.y > carried.y + 0.2 and arm.y < thrown.y - 0.2,
			`the arm is between up and down: {arm.y} (down {carried.y}, up {thrown.y})`)
		-- Going down in a fall, it is not thrown at all.
		local falling = grabbing(0, { grabThrow = 1, fall = 1 }, { air = 0 })
		local plain = grabbing(0, { fall = 1 }, { air = 0 })
		expect.near(fromShoulder(falling):distanceTo(fromShoulder(plain)), 0, 1e-9, "a rider going down throws nothing")
	end,

	["whichever way the board points, it is the same hand that grabs"] = function()
		for _, turned in { 0, 0.9, math.pi / 2, 2.2, math.pi, -1.4 } do
			local frame = grabbing(1, nil, { boardYaw = turned, torsoYaw = turned })
			expect.near(frame.holds[1], 1, 1e-9, `turned {turned}: the front hand`)
			expect.equal(frame.holds[2], 0, `turned {turned}: the back hand`)
			local hand = onBoard(frame, frame.joints.hands[1])
			expect.truthy(hand.x < -0.12, `turned {turned}: on the heel edge ({hand.x})`)
		end
	end,

	["riding switch it is the hand leading them that grabs: the heel edge, between the feet, toward the foot going first"] = function()
		local frame = grabbing(1, nil, RIDING_SWITCH)
		expect.near(frame.holds[2], 1, 1e-9, "the hand leading them is held")
		expect.equal(frame.holds[1], 0, "the hand trailing them is free")
		local hand = onBoard(frame, frame.joints.hands[2])
		expect.truthy(hand.x < -0.12 and hand.x > -0.3, `on the heel edge: {hand.x} m across the board`)
		expect.truthy(math.abs(hand.y - 0.1) < 0.09, `at the deck: {hand.y} m over the board`)
		expect.truthy(hand.z > 0 and hand.z < SIZES.stance - 0.12, `between the feet, toward the one going first: {hand.z} m along`)
		expect.truthy(frame.joints.shoulders[2]:distanceTo(frame.joints.hands[2]) <= ARM + 1e-9, "the arm is no longer than it is")
		expect.truthy(frame.grips[2]:distanceTo(frame.joints.hands[2]) < 0.02, "the grab is where the hand is")
		boneLengths(frame, "grabbing switch")
	end,

	["a grab riding switch is the grab riding nose first, seen in a mirror"] = function()
		-- (Nothing held, the two are already apart by how the arms are carried: as
		-- they are riding nose first. A grab on the wrong side is 1.6 m out.)
		local plain = offMirror(flown(0), flown(0, nil, RIDING_SWITCH))
		expect.truthy(plain < 0.3, `nothing held, they are {plain} m apart`)
		for _, stage in { { 1, 1, 1 }, { 0.5, 0.2, 0.9 }, { 1, 0.6, 1 }, { 0.3, 0, 0.5 } } do
			local pose = { grabReach = stage[2], grabThrow = stage[3] }
			local off, which = offMirror(flown(stage[1], pose), flown(stage[1], pose, RIDING_SWITCH))
			expect.truthy(off < plain + 0.02,
				`drawn {stage[1]}, reached {stage[2]}, thrown {stage[3]}: {which} is {off} m from the mirror (nothing held, {plain})`)
		end
	end,

	["taken off switch, it is the same hand that grabs whichever way the board comes to point"] = function()
		for _, turned in { 0, 0.9, math.pi / 2, 2.2, math.pi, -1.4 } do
			local frame = flown(1, nil, RIDING_SWITCH, turned)
			expect.near(frame.holds[2], 1, 1e-9, `turned {turned}: the hand that led them`)
			expect.equal(frame.holds[1], 0, `turned {turned}: the other hand`)
			local hand = onBoard(frame, frame.joints.hands[2])
			expect.truthy(hand.x < -0.12, `turned {turned}: on the heel edge ({hand.x})`)
			-- (In the mirror a board turned one way is a board turned the other.)
			local off, which = offMirror(flown(1, nil, nil, math.pi - turned), frame)
			expect.truthy(off < 0.3, `turned {turned}: {which} is {off} m from the mirror`)
		end
	end,

	["a held hand says where it is held, and whether that is the snow"] = function()
		local frame = grabbing(1)
		expect.truthy(frame.grips[1]:distanceTo(frame.joints.hands[1]) < 0.02, "the grab is where the hand is")
		expect.equal(frame.onSnow[1], 0, "the board is not the snow")
		expect.equal(frame.grips[2]:distanceTo(frame.joints.hands[2]), 0, "a hand that holds nothing: where it is")
		local toe = carving(0.5, 1)
		expect.equal(toe.onSnow[2], 1, "a hand laid down is on the snow")
		expect.near(over(toe.grips[2], LEVEL), 0, 1e-9, "the place it is held is on the snow itself")
		expect.equal(toe.onSnow[1], 0, "the hand that is up is not")
	end,

	["a frame tells the snow under the rider as the skeleton read it"] = function()
		local normal = { x = 0.2, y = 1, z = -0.4 }
		local frame = skeleton.create().update({ air = 0, heading = 0.4, speed = 12 }, { crouch = 0.5 }, 3, normal)
		for _, place in { { x = 0, z = 0 }, { x = 1.5, z = -0.7 }, { x = -0.4, z = 2 } } do
			local told = frame.snow.height + frame.snow.x * place.x + frame.snow.z * place.z
			expect.near(told, 3 - (normal.x * place.x + normal.z * place.z) / normal.y, 1e-12, "the snow at a place")
		end
	end,

	-- A hand on the snow.

	["carving low on the toes the hand trailing them is laid on the snow; on the heels, the hand leading them"] = function()
		local toe = carving(0.5, 1)
		expect.near(toe.holds[2], 1, 1e-9, "toe side: the trailing hand")
		expect.equal(toe.holds[1], 0, "toe side: the leading hand is free")
		local heel = carving(-0.5, 1)
		expect.near(heel.holds[1], 1, 1e-9, "heel side: the leading hand")
		expect.equal(heel.holds[2], 0, "heel side: the trailing hand is free")
	end,

	["the hand that goes down is the one nearer the snow, and it is on it"] = function()
		for _, normal in { LEVEL, HILL } do
			for _, case in { { tilt = 0.5, down = 2, name = "toe side" }, { tilt = -0.5, down = 1, name = "heel side" } } do
				-- (On a hill they carve across it, leaning into it: toes up the hill on
				-- the toe side, heels up it on the heel side.)
				local heading = if normal == LEVEL then 0 elseif case.tilt > 0 then 1.3 else -1.3
				local frame = carving(case.tilt, 1, normal, { heading = heading })
				local other = 3 - case.down
				local joints = frame.joints
				local label = `{case.name}{if normal == HILL then " on a hill" else ""}`
				expect.truthy(over(joints.shoulders[case.down], normal) < over(joints.shoulders[other], normal),
					`{label}: its shoulder is the lower one`)
				local height = over(joints.hands[case.down], normal)
				expect.truthy(height > 0.02 and height < 0.1, `{label}: the hand is {height} m over the snow`)
				expect.truthy(over(joints.hands[other], normal) > 0.45, `{label}: the other hand is up`)
				boneLengths(frame, label)
				-- Getting down to it puts nothing else in the snow. (A knee is near it
				-- on the toes however they ride: that is a toe-side carve.)
				for _, name in { "hips", "knees", "elbows", "shoulders" } do
					for side = 1, 2 do
						local clear = over(joints[name][side], normal)
						expect.truthy(clear > (if name == "knees" then 0 else 0.1), `{label}: {name} {side} is {clear} m over the snow`)
					end
				end
			end
		end
	end,

	["a hand laid on the snow is beside the board, never on it, however the board is turned under them"] = function()
		for _, skid in { 0, 0.4, -0.4, 0.9, -0.9 } do
			for edge, tilt in { toe = 0.5, heel = -0.5 } do
				local frame = carving(tilt, 1, LEVEL, { boardYaw = skid })
				local side = if frame.holds[1] > frame.holds[2] then 1 else 2
				local board = frame.parts.board
				-- Across the board as it lies, toward its toe edge.
				local across = axis(board, 1, 0, 0):setY(0):normalize()
				local beside = vector(frame.grips[side]):sub(board.position):dot(across) * (if edge == "toe" then 1 else -1)
				expect.truthy(beside > 0.4 - 1e-9, `{edge}, board turned {skid}: the hand is {beside} m off the board's middle`)
			end
		end
	end,

	["riding switch it is still the hand trailing them on the toes and the hand leading them on the heels"] = function()
		-- (Tail first, the lean that is toward the toes is the other way round, and
		-- so are the hands: the skeleton's first hand is now the one behind.)
		local toe = carving(-0.5, 1, LEVEL, SWITCH)
		expect.near(toe.holds[1], 1, 1e-9, "toe side: the hand behind them")
		expect.equal(toe.holds[2], 0, "toe side: the hand in front is free")
		local height = over(toe.joints.hands[1], LEVEL)
		expect.truthy(height > 0.02 and height < 0.1, `toe side: {height} m over the snow`)
		local heel = carving(0.5, 1, LEVEL, SWITCH)
		expect.near(heel.holds[2], 1, 1e-9, "heel side: the hand in front of them")
		expect.equal(heel.holds[1], 0, "heel side: the hand behind is free")
		height = over(heel.joints.hands[2], LEVEL)
		expect.truthy(height > 0.02 and height < 0.1, `heel side: {height} m over the snow`)
	end,

	["through a change of edge the hands change over without a jump"] = function()
		local before = snapshot(carving(0.5, 1))
		for step = 1, 200 do
			local tilt = 0.5 - step / 200
			local after = snapshot(carving(tilt, 1))
			local moved, which = furthestMoved(before, after)
			expect.truthy(moved < 0.06, `lean {tilt}: {which} moved {moved} m in one step`)
			before = after
		end
	end,

	["a hand comes down to the snow and leaves it without a jump"] = function()
		for _, tilt in { 0.5, -0.5 } do
			local before = snapshot(carving(tilt, 0))
			for step = 1, 50 do
				local after = snapshot(carving(tilt, step / 50))
				local moved, which = furthestMoved(before, after)
				expect.truthy(moved < 0.06, `lean {tilt}, hand {step / 50} down: {which} moved {moved} m in one step`)
				before = after
			end
		end
	end,

	-- (The game brings a hand down and up at its own pace, shared/rider/transitions,
	-- and its poses say how far down the hand is and how far they have sat down to
	-- it. A pose that says only how far the hand is sent is the browser's.)
	["a pose that says only how far the hand is sent drops it the moment the board is off the snow"] = function()
		for _, tilt in { 0.5, -0.5 } do
			local frame = carving(tilt, 1, LEVEL, { air = 0.06 })
			expect.equal(frame.holds[1], 0, `lean {tilt}: the front hand`)
			expect.equal(frame.holds[2], 0, `lean {tilt}: the back hand`)
		end
	end,

	["a board that leaves the snow for a moment does not snatch the hand off it"] = function()
		for _, tilt in { 0.5, -0.5 } do
			local down = if tilt > 0 then 2 else 1
			-- One rider, leaving the snow a centimetre at a time.
			local bones = skeleton.create()
			local function lifted(air: number)
				return bones.update({ air = air, heading = 0, speed = 18 }, { bodyTilt = tilt,
					boardRoll = if tilt > 0 then 0.7 else -0.7, crouch = 0.86, handDown = 1, handLaid = 1 }, 0, LEVEL)
			end
			local riding = snapshot(lifted(0))
			expect.near((furthestMoved(riding, snapshot(carving(tilt, 1)))), 0, 1e-9,
				`lean {tilt}: on the snow they are as a pose that only sends the hand has them`)
			-- (The board's edge comes up out of the snow as it leaves, which is the
			-- browser's own; what is followed from there is the rider.)
			local before = snapshot(lifted(0.03))
			expect.truthy(riding.hands[down]:distanceTo(before.hands[down]) < 0.04,
				`lean {tilt}: the hand stays where it was as the board comes unstuck`)
			local held = 1
			for step = 4, 70 do
				local air = step * 0.01
				local frame = lifted(air)
				local after = snapshot(frame)
				local moved, which = furthestMoved(before, after)
				expect.truthy(moved < 0.06, `lean {tilt}, {air} m up: {which} moved {moved} m in one step`)
				expect.truthy(frame.holds[down] <= held + 1e-9, `lean {tilt}, {air} m up: the higher, the less it is held`)
				if step == 8 then
					expect.truthy(frame.holds[down] > 0.85, `lean {tilt}: a hand's width off the snow it is still held ({frame.holds[down]})`)
					expect.equal(frame.onSnow[down], 1, `lean {tilt}: to the snow`)
					expect.near(over(frame.grips[down], LEVEL), 0, 1e-9, `lean {tilt}: where the snow is`)
				end
				before, held = after, frame.holds[down]
			end
			expect.equal(held, 0, `lean {tilt}: well clear of the snow no hand is for it`)
		end
	end,

	["a hand lets go of the snow as the board rises off it: well clear, it is sent there still and holds nothing"] = function()
		for _, tilt in { 0.5, -0.5 } do
			local down = if tilt > 0 then 2 else 1
			local bones = skeleton.create()
			local last = 1
			for step = 0, 70 do
				local air = step * 0.01
				local frame = bones.update({ air = air, heading = 0, speed = 18 }, { bodyTilt = tilt,
					boardRoll = if tilt > 0 then 0.7 else -0.7, crouch = 0.86, handDown = 1, handLaid = 1 }, 0, LEVEL)
				local held = frame.holds[down]
				expect.near(frame.sent[down], 1, 1e-9, `lean {tilt}, {air} m up: it is sent to the snow all the while`)
				if step <= 8 then
					expect.equal(held, 1, `lean {tilt}, {air} m up: a board that skips leaves it held`)
				elseif step == 23 then
					expect.truthy(held > 0.3 and held < 0.7, `lean {tilt}, {air} m up: it is letting go ({held})`)
				elseif step >= 38 then
					expect.equal(held, 0, `lean {tilt}, {air} m up: it holds nothing`)
				end
				expect.truthy(math.abs(held - last) < 0.06, `lean {tilt}, {air} m up: held {last}, then {held}`)
				last = held
			end
		end
		-- On the snow, and on the board, a hand that is there is wholly held.
		expect.near(carving(0.5, 1).holds[2], 1, 1e-9, "on the toes")
		expect.near(carving(-0.5, 1).holds[1], 1, 1e-9, "on the heels")
		expect.near(grabbing(1).holds[1], 1, 1e-9, "grabbing")
	end,

	-- (The snow is not flat: a metre out to the side it may stand a hand's length
	-- higher or lower than the snow under the board leans. Where the scene can say
	-- how high the snow really is at a place, that is where the hand goes.)
	["the hand is laid on the snow that is really under it, bumps and all"] = function()
		local function real(x: number, z: number): number
			return 0.1 + 0.03 * math.sin(3 * x) + 0.02 * math.cos(2 * z)
		end
		for _, tilt in { 0.5, -0.5 } do
			local down = if tilt > 0 then 2 else 1
			local frame = skeleton.create().update({ air = 0, heading = 0, speed = 18 }, { bodyTilt = tilt,
				boardRoll = if tilt > 0 then 0.7 else -0.7, crouch = 0.86, handDrag = 1 }, 0, LEVEL, nil, real)
			local grip, hand = frame.grips[down], frame.joints.hands[down]
			local snow = real(grip.x, grip.z)
			expect.truthy(snow > 0.03, `lean {tilt}: the snow there is {snow} m off the flat`)
			expect.near(grip.y, snow, 1e-9, `lean {tilt}: the place it is held is on the real snow`)
			expect.near(frame.rise[down], snow, 1e-9, `lean {tilt}: and the frame says how far that is off the flat`)
			expect.equal(frame.rise[3 - down], 0, `lean {tilt}: the hand that is up has no snow of its own`)
			expect.near(frame.holds[down], 1, 1e-9, `lean {tilt}: it is held`)
			expect.truthy(hand:distanceTo(vector(grip):setY(grip.y + 0.06)) < 0.03, `lean {tilt}: and the hand is there: {hand.y - grip.y} m over it`)
			boneLengths(frame, `lean {tilt}, on real snow`)
		end
		-- With nothing said of the real snow it is the flat the skeleton is given.
		local flat = carving(0.5, 1)
		expect.equal(flat.rise[1], 0, "no scene: front hand")
		expect.equal(flat.rise[2], 0, "no scene: back hand")
	end,

	["as the snow under the hand rises and falls the rider follows it, and nothing jumps"] = function()
		-- (On the heels the snow is behind them, and they are sat as low as they go
		-- with the hand on the hill's own line: snow lying lower than that is out of
		-- reach, and the hand stops short of it.)
		for _, tilt in { 0.5, -0.5 } do
			local down = if tilt > 0 then 2 else 1
			local function over(height: number)
				return skeleton.create().update({ air = 0, heading = 0, speed = 18 }, { bodyTilt = tilt,
					boardRoll = if tilt > 0 then 0.7 else -0.7, crouch = 0.86, handDrag = 1 }, 0, LEVEL, nil,
					function() return height end)
			end
			local before = snapshot(over(-0.15))
			for step = 1, 120 do
				local height = -0.15 + step * 0.0025
				local frame = over(height)
				local after = snapshot(frame)
				local moved, which = furthestMoved(before, after)
				expect.truthy(moved < 0.02, `lean {tilt}, snow {height} m: {which} moved {moved} m for 2.5 mm of snow`)
				if tilt > 0 or height >= 0 then
					expect.near(frame.joints.hands[down].y, height + 0.06, 1e-6, `lean {tilt}, snow {height} m: the hand over it`)
				end
				before = after
			end
		end
	end,

	-- (At speed the snow ripples by under a hand: a few centimetres, several times
	-- a second. A rider followed through time skims it: the hand keeps to the
	-- snow as it really lies, and is not thrown up and down by every ripple.)
	["the hand skims rippled snow: ripples passing under it do not shake the rider"] = function()
		for _, rate in { 60, 120 } do
			for _, tilt in { 0.5, -0.5 } do
				local down = if tilt > 0 then 2 else 1
				local bones = skeleton.create()
				local elapsed, lie, ripple = 0, 0.05, 0
				local function step()
					elapsed += 1 / rate
					return bones.update({ air = 0, heading = 0, speed = 18, elapsed = elapsed }, { bodyTilt = tilt,
						boardRoll = if tilt > 0 then 0.7 else -0.7, crouch = 0.86, handDrag = 1 }, 0, LEVEL, nil,
						function() return lie + ripple end)
				end
				for _ = 1, rate do
					step()
				end
				local before = snapshot(step())
				local lowest, highest, furthest, which = math.huge, -math.huge, 0, ""
				for frame = 1, 2 * rate do
					-- Eight centimetres from trough to crest, six a second.
					ripple = 0.04 * math.sin(frame / rate * 6 * 2 * math.pi)
					local shown = step()
					local after = snapshot(shown)
					local moved, joint = furthestMoved(before, after)
					if moved > furthest then
						furthest, which = moved, joint
					end
					lowest, highest = math.min(lowest, shown.joints.hands[down].y), math.max(highest, shown.joints.hands[down].y)
					expect.near(shown.grips[down].y, lie, 0.015, `{rate} a second, lean {tilt}: where the hand is held, against the snow's own lie`)
					before = after
				end
				expect.truthy(highest - lowest < 0.03, `{rate} a second, lean {tilt}: the hand goes up and down {highest - lowest} m`)
				expect.truthy(furthest * rate < 0.7, `{rate} a second, lean {tilt}: {which} moves at {furthest * rate} m/s`)
			end
		end
	end,

	-- (The mountain's own ripples are slower than that under a hand: two or three
	-- a second. The hand rides those; the body it hangs from does not fold and
	-- unfold to each one, but sits to where the snow lies and leaves the arm room.)
	["laid on the snow, the hand rides the snow's slower ripples and the body stays where it is"] = function()
		for _, tilt in { 0.5, -0.5 } do
			local down = if tilt > 0 then 2 else 1
			local bones = skeleton.create()
			local elapsed, ripple = 0, 0
			local function step()
				elapsed += 1 / 60
				return bones.update({ air = 0, heading = 0, speed = 18, elapsed = elapsed }, { bodyTilt = tilt,
					boardRoll = if tilt > 0 then 0.7 else -0.7, crouch = 0.86, handDrag = 1 }, 0, LEVEL, nil,
					function() return 0.05 + ripple end)
			end
			for _ = 1, 120 do
				step()
			end
			local low, high = { hand = math.huge, shoulder = math.huge, hips = math.huge }, { hand = -math.huge, shoulder = -math.huge, hips = -math.huge }
			for frame = 1, 120 do
				-- Ten centimetres from trough to crest, three a second.
				ripple = 0.05 * math.sin(frame / 60 * 3 * 2 * math.pi)
				local shown = step()
				local seen = { hand = shown.joints.hands[down].y, shoulder = shown.joints.shoulders[down].y, hips = shown.parts.body.position.y }
				for name, height in seen do
					low[name], high[name] = math.min(low[name], height), math.max(high[name], height)
				end
			end
			expect.truthy(high.hand - low.hand > 0.025, `lean {tilt}: the hand rides them: up and down {high.hand - low.hand} m`)
			expect.truthy(high.shoulder - low.shoulder < 0.025, `lean {tilt}: its shoulder goes up and down {high.shoulder - low.shoulder} m`)
			expect.truthy(high.hips - low.hips < 0.025, `lean {tilt}: the hips go up and down {high.hips - low.hips} m`)
		end
	end,

	-- (Folding down to the snow carries the hand across the hill, and on a hill
	-- that is somewhere higher or lower: that is no ripple, and is not waited for.)
	["on a hill, a hand that moves across it as they fold down is on the snow all the way"] = function()
		local STEEP = table.freeze({ x = 0, y = 1, z = -0.35 })
		local function hill(_x: number, z: number): number
			return 0.35 * z
		end
		for _, heading in { 0.7, -0.7 } do
			for _, tilt in { 0.5, -0.5 } do
				local down = if tilt > 0 then 2 else 1
				local bones = skeleton.create()
				local elapsed, moved = 0, 0
				local first
				for frame = 0, 40 do
					elapsed += 1 / 60
					local share = math.min(1, frame / 20)
					local shown = bones.update({ air = 0, heading = heading, boardYaw = heading, torsoYaw = heading, speed = 18,
						elapsed = elapsed, slopeGrade = 0.35 }, { bodyTilt = tilt, boardRoll = if tilt > 0 then 0.7 else -0.7,
						crouch = 0.5 + 0.36 * share, handDown = 1, handLaid = share }, 0, STEEP, nil, hill)
					local grip = shown.grips[down]
					first = first or grip.z
					moved = math.max(moved, math.abs(grip.z - first))
					expect.near(grip.y, hill(grip.x, grip.z), 0.01,
						`heading {heading}, lean {tilt}, frame {frame}: where the hand is held, against the hill there`)
				end
				expect.truthy(moved > 0.05, `heading {heading}, lean {tilt}: the hand moved {moved} m up or down the hill`)
			end
		end
	end,

	["a crest that comes up under the hand faster than it settles lifts it: the hand is never deep in the snow"] = function()
		for _, tilt in { 0.5, -0.5 } do
			local down = if tilt > 0 then 2 else 1
			local bones = skeleton.create()
			local elapsed, lie = 0, 0.02
			local function step()
				elapsed += 1 / 60
				return bones.update({ air = 0, heading = 0, speed = 18, elapsed = elapsed }, { bodyTilt = tilt,
					boardRoll = if tilt > 0 then 0.7 else -0.7, crouch = 0.86, handDrag = 1 }, 0, LEVEL, nil,
					function() return lie end)
			end
			for _ = 1, 30 do
				step()
			end
			local deepest = 0
			-- Thirty centimetres in a twentieth of a second, and away again.
			for _, height in { 0.12, 0.22, 0.32, 0.32, 0.22, 0.12, 0.02, 0.02, 0.02 } do
				lie = height
				local shown = step()
				deepest = math.max(deepest, lie - shown.grips[down].y)
				expect.truthy(shown.grips[down].y > lie - 0.08 - 1e-9, `lean {tilt}, snow at {lie} m: the hand is held {lie - shown.grips[down].y} m under it`)
				expect.truthy(shown.joints.hands[down].y > lie - 0.03, `lean {tilt}, snow at {lie} m: the hand is at {shown.joints.hands[down].y} m`)
			end
			-- (Short of that it is left to skim: the crest did come over it.)
			expect.truthy(deepest > 0.05, `lean {tilt}: the crest came {deepest} m over where the hand is held`)
		end
	end,

	["skimming, the hand still follows the snow as it really rises, and goes over a bump with the rider"] = function()
		for _, tilt in { 0.5, -0.5 } do
			local down = if tilt > 0 then 2 else 1
			local bones = skeleton.create()
			local elapsed, lie, ground = 0, 0.02, 0
			local function step()
				elapsed += 1 / 60
				return bones.update({ air = 0, heading = 0, speed = 18, elapsed = elapsed }, { bodyTilt = tilt,
					boardRoll = if tilt > 0 then 0.7 else -0.7, crouch = 0.86, handDrag = 1 }, ground, LEVEL, nil,
					function() return ground + lie end)
			end
			for _ = 1, 30 do
				step()
			end
			-- The snow beside them comes up 12 cm over half a second, and stays.
			for frame = 1, 30 do
				lie = 0.02 + 0.12 * frame / 30
				local shown = step()
				expect.truthy(shown.grips[down].y > 0.02 - 1e-9 and shown.grips[down].y < lie + 1e-9, `lean {tilt}: on the way up`)
				expect.truthy(lie - shown.grips[down].y < 0.04, `lean {tilt}: {lie - shown.grips[down].y} m behind the snow as it rises`)
			end
			local shown
			for _ = 1, 45 do
				shown = step()
			end
			expect.near(shown.grips[down].y, 0.14, 0.002, `lean {tilt}: on the snow where it has come to`)
			expect.near(shown.joints.hands[down].y, 0.14 + 0.06, 0.002, `lean {tilt}: and the hand with it`)
			-- A bump the whole rider goes over lifts the hand with them, at once.
			local hips = shown.parts.body.position.y
			ground = 0.07
			shown = step()
			expect.near(shown.parts.body.position.y, hips + 0.07, 1e-3, `lean {tilt}: the hips go over the bump`)
			expect.near(shown.grips[down].y, 0.14 + 0.07, 0.002, `lean {tilt}: and the hand with them`)
		end
	end,

	["getting low into a carve the rider goes down to the snow in one motion, however finely it is cut"] = function()
		-- (Folding down to the snow and sitting down to it are worked out, not
		-- stepped: a step would show as a jump somewhere along the way.)
		for _, tilt in { 0.65, -0.65, 0.3, -0.3 } do
			local function at(share: number)
				local eased = share * share * (3 - 2 * share)
				return carving(tilt, 0.6 + 0.4 * eased, LEVEL, nil, 0.47 + 0.39 * eased)
			end
			local before = snapshot(at(0))
			for step = 1, 400 do
				local after = snapshot(at(step / 400))
				local moved, which = furthestMoved(before, after)
				expect.truthy(moved < 0.012, `lean {tilt}, {step / 400} of the way: {which} moved {moved} m in one step of 400`)
				before = after
			end
		end
	end,

	["a frame says how far each hand is sent, whether or not it gets there"] = function()
		local low = { bodyTilt = 0.5, boardRoll = 0.7, crouch = 0.86, handDown = 1, handLaid = 1 }
		local riding = skeleton.create().update({ air = 0, heading = 0, speed = 18 }, low, 0, LEVEL)
		expect.near(riding.sent[2], 1, 1e-9, "the hand on the snow is sent to it")
		expect.equal(riding.sent[1], 0, "the other is sent nowhere")
		local flying = skeleton.create().update({ air = 1, heading = 0, speed = 18 }, low, 0, LEVEL)
		expect.near(flying.sent[2], 1, 1e-9, "a metre up it is still sent to the snow")
		expect.equal(flying.holds[2], 0, "and holds nothing")
		local grab = grabbing(1, { grabReach = 0.5 })
		expect.near(grab.sent[1], 0.5, 1e-9, "a hand half way to the board")
		expect.equal(grab.sent[2], 0, "the free hand")
		expect.equal(grabbing(0).sent[1], 0, "nothing grabbed")
	end,

	["the pose may say how far the chest is ducked over the knees; one that does not is ducked as low as it is, on the snow"] = function()
		local function low(air: number, duck: number?)
			local frame = skeleton.create().update({ air = air, heading = 0, speed = 18 }, { crouch = 0.86, duck = duck }, 0, LEVEL)
			return vector(frame.parts.head.position):sub(frame.parts.body.position)
		end
		local bare, over, up, half = low(0), low(0, 1), low(0, 0), low(0, 0.5)
		expect.truthy(bare:distanceTo(over) < 1e-9, "ducked right over is what a pose that says nothing is, low on the snow")
		expect.truthy(up.y - over.y > 0.08, `not ducked, the head is {up.y - over.y} m higher over the hips`)
		expect.truthy(half.y > over.y + 0.02 and half.y < up.y - 0.02, `half ducked it is between: {half.y}`)
		-- In the air a pose that says nothing is not ducked; one that says it still is, is.
		local flying, held = low(1), low(1, 1)
		expect.truthy(flying:distanceTo(low(1, 0)) < 1e-9, "in the air a pose that says nothing is not ducked")
		expect.truthy(flying.y - held.y > 0.05, `still ducked in the air, the head is {flying.y - held.y} m lower`)
	end,

	["the pose may say how far they have settled onto the snow; one that does not has settled as the board comes down"] = function()
		-- Low and folded at the waist, the chest tips back toward the uphill shoulder
		-- once they are on the snow: seen here as how far the shoulders are apart in height.
		local function tipped(air: number, planted: number?)
			local frame = skeleton.create().update({ air = air, heading = 0, speed = 18 }, { crouch = 0.86, duck = 0, planted = planted }, 0, LEVEL)
			return frame.joints.shoulders[2].y - frame.joints.shoulders[1].y
		end
		local bare, settled, clear = tipped(0), tipped(0, 1), tipped(0, 0)
		expect.near(settled, bare, 1e-9, "settled is what a pose that says nothing is, on the snow")
		expect.truthy(math.abs(settled - clear) > 0.04, `settling tips the shoulders {settled - clear} m`)
		local half = tipped(0, 0.5)
		expect.truthy(math.min(settled, clear) < half and half < math.max(settled, clear), `half settled is between: {half}`)
		expect.near(tipped(1), tipped(1, 0), 1e-9, "in the air a pose that says nothing has not settled")
		expect.near(tipped(1, 1) - tipped(1, 0), settled - clear, 0.02, "one that says it has, has, wherever the board is")
	end,

	["the pose may say how far they have sat down to the snow: the hand is sent before they are down to it"] = function()
		for _, tilt in { 0.5, -0.5 } do
			local down = if tilt > 0 then 2 else 1
			local function low(laid: number)
				return skeleton.create().update({ air = 0, heading = 0, speed = 18 }, { bodyTilt = tilt,
					boardRoll = if tilt > 0 then 0.7 else -0.7, crouch = 0.86, handDown = 1, handLaid = laid }, 0, LEVEL)
			end
			local up, sat = low(0), low(1)
			local upHead, satHead = up.parts.head.position.y, sat.parts.head.position.y
			expect.truthy(upHead - satHead > 0.15, `lean {tilt}: sat down to it their head is {upHead - satHead} m lower`)
			expect.near(sat.holds[down], 1, 1e-9, `lean {tilt}: sat down, the hand is on the snow`)
			expect.truthy(over(up.joints.hands[down], LEVEL) > 0.1, `lean {tilt}: not yet sat down, it is short of the snow`)
			-- And between the two, nothing jumps.
			local before = snapshot(up)
			for step = 1, 40 do
				local after = snapshot(low(step / 40))
				local moved, which = furthestMoved(before, after)
				expect.truthy(moved < 0.06, `lean {tilt}, sat {step / 40} down: {which} moved {moved} m in one step`)
				before = after
			end
		end
	end,

	["they start to sit down to the snow gently, and settle onto it gently"] = function()
		-- (On the heels, where laying the hand takes sitting right down. They commit
		-- to it from six tenths of the way down.)
		local function hips(drag: number): number
			return carving(-0.5, drag).parts.body.position.y
		end
		local whole = hips(0.6) - hips(1)
		expect.truthy(whole > 0.25, `laying the hand takes sitting down {whole} m`)
		expect.truthy(hips(0.6) - hips(0.64) < whole * 0.06, `the first tenth of it is {hips(0.6) - hips(0.64)} m`)
		expect.truthy(hips(0.6) - hips(0.7) > whole * 0.03, `by seven tenths they are on their way: {hips(0.6) - hips(0.7)} m`)
		expect.truthy(hips(0.96) - hips(1) < whole * 0.06, `the last tenth of it is {hips(0.96) - hips(1)} m`)
		expect.truthy(hips(0.74) - hips(0.86) > whole * 0.3, `and the middle of it is {hips(0.74) - hips(0.86)} m`)
	end,

	["a hand only held low does not pull them down after it: that takes riding low"] = function()
		for _, tilt in { 0.5, -0.5 } do
			local free = carving(tilt, 0, LEVEL, nil, 0.45)
			local hips = free.parts.body.position.y
			local chest = axis(free.parts.chest, 0, 1, 0).y
			local low = carving(tilt, 0.5, LEVEL, nil, 0.45)
			-- (Their weight follows the hand a little, as it always has: 6 cm or so.)
			expect.truthy(hips - low.parts.body.position.y < 0.08, `lean {tilt}: the hips stay up`)
			expect.truthy(math.abs(axis(low.parts.chest, 0, 1, 0).y - chest) < 0.05, `lean {tilt}: the chest stays as it was`)
			local down = if tilt > 0 then 2 else 1
			-- (Standing that tall the snow is out of its reach: it is held low, not to the snow.)
			expect.truthy(low.holds[down] <= 0.5 + 1e-9, `lean {tilt}: the hand is no more than half way held ({low.holds[down]})`)
			expect.truthy(over(low.joints.hands[down], LEVEL) > 0.12, `lean {tilt}: and not on the snow`)
			expect.truthy(low.joints.hands[down].y < free.joints.hands[down].y - 0.1, `lean {tilt}: but lower than it was`)
		end
	end,

	["with no lean at all neither hand is more for the snow than the other"] = function()
		local frame = carving(0, 1)
		expect.near(frame.holds[1], frame.holds[2], 1e-9, "the two hands")
		expect.truthy(frame.holds[1] <= 0.5, "and neither is fully held")
	end,
}
