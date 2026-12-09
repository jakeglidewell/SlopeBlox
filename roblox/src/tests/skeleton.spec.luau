-- Where the rider's joints and body parts go, against the three.js model in
-- src/rider/model3d.js: single poses, and every frame of every recorded ride.

local expect = require(script.Parent.expect)
local fixtures = require(script.Parent.fixtures)
local rides = require(script.Parent.rides)
local shared = script.Parent.Parent.SlopeBlox
local THREE = require(shared.three)
local animation = require(shared.rider.animation)
local physics = require(shared.rider.physics)
local planing = require(shared.rider.planing)
local skeleton = require(shared.rider.skeleton)
local terrain3d = require(shared.mountain.terrain3d)

local function point(value)
	return { x = value.x, y = value.y, z = value.z }
end

-- A frame as the recorder reads the three.js model (`skeletonOf` in
-- roblox/tools/record-fixtures.mjs): each joint, and each part's place and its own
-- x and y axes, so a turn compares the same however its quaternion is signed.
local function view(frame)
	local seen = { origin = point(frame.origin), joints = {}, parts = {} }
	for name, pair in frame.joints do
		seen.joints[name] = { point(pair[1]), point(pair[2]) }
	end
	for name, part in frame.parts do
		seen.parts[name] = {
			position = point(part.position),
			x = point(THREE.Vector3.new(1, 0, 0):applyQuaternion(part.rotation)),
			y = point(THREE.Vector3.new(0, 1, 0):applyQuaternion(part.rotation)),
		}
	end
	return seen
end

local JOINTS = { "ankles", "elbows", "hands", "hips", "knees", "shoulders" }
local PARTS = { "board", "body", "chest", "head", "pelvis" }

-- Where a hand is sent to the board or the snow the rider is the game's own and
-- no longer the browser's: its grab is a backside one, and the hand it lays on the
-- snow is the one nearer it (hands.spec holds those). Everywhere else every joint
-- is still three.js's. (Sent, whether or not it gets there: a hand sent to snow
-- out of its reach holds nothing, and is the game's own all the same.)
local function holding(frame): boolean
	return frame.sent[1] > 0 or frame.sent[2] > 0
end
-- The head remembers where it was looking, and turns back from there at 12 a
-- second (HEAD_QUICKNESS): for this many seconds after a hand was held its turn
-- alone is still the game's own, down to the last decimal compared. Its turn is
-- digested apart for that (HEAD_TURN_FIELDS in roblox/tools/record-fixtures.mjs).
local HEAD_SETTLES = 2
local HEAD_TURN = {}
for _, axis in { "x.x", "x.y", "x.z", "y.x", "y.y", "y.z" } do
	HEAD_TURN["parts.head." .. axis] = true
end

local function names(of)
	local found = {}
	for name in of do
		table.insert(found, name)
	end
	table.sort(found)
	return table.concat(found, " ")
end

return {
	["a single pose stands as the three.js rider does: sat down, half known, past its limits"] = function()
		local compared = 0
		local count = fixtures.replay("skeleton", function(args, case)
			local frame = skeleton.create().update(args[1], args[2], args[3], args[4], args[5])
			if holding(frame) then
				return case.expect
			end
			compared += 1
			return view(frame)
		end)
		expect.truthy(count >= 58, "poses replayed")
		expect.truthy(compared >= 45, `poses with no hand held: {compared}`)
	end,

	["the rider's bone lengths are given out, and are the ones the joints keep"] = function()
		local sizes = skeleton.SIZES
		local frame = skeleton.create().update({}, {})
		local function apart(a, b)
			return a:distanceTo(b)
		end
		for side = 1, 2 do
			expect.near(apart(frame.joints.hips[side], frame.joints.knees[side]), sizes.thigh, 1e-9, "thigh")
			expect.near(apart(frame.joints.knees[side], frame.joints.ankles[side]), sizes.shin, 1e-9, "shin")
			expect.near(apart(frame.joints.shoulders[side], frame.joints.elbows[side]), sizes.upperArm, 1e-9, "upper arm")
			expect.near(apart(frame.joints.elbows[side], frame.joints.hands[side]), sizes.forearm, 1e-9, "forearm to the hand")
		end
		expect.near(apart(frame.joints.ankles[1], frame.joints.ankles[2]), 2 * sizes.stance, 1e-9, "stance")
		expect.equal(pcall(function()
			(sizes :: any).thigh = 1
		end), false, "sizes cannot be written to")
	end,

	["a hand going for the board or the snow says how far it is sent there, and how far it is held"] = function()
		local function hands(label: string)
			for _, case in fixtures.load("skeleton").cases do
				if case.label == label then
					local args = case.args
					local frame = skeleton.create().update(args[1], args[2], args[3], args[4], args[5])
					return frame.sent, frame.holds
				end
			end
			error("no recorded pose " .. label)
		end
		local sent, held = hands("pose:flat")
		expect.deepNear(sent, { 0, 0 }, 1e-12, "riding flat: sent")
		expect.deepNear(held, { 0, 0 }, 1e-12, "riding flat: held")
		sent, held = hands("pose:grab")
		expect.truthy(sent[1] > 0.9 and held[1] > 0.9, "the lead hand is on the board")
		expect.equal(sent[2], 0, "the trailing hand is sent nowhere")
		expect.equal(held[2], 0, "and is free")
		-- Dragging a hand on a toe-side carve: the trailing hand, riding regular.
		sent, held = hands("crafted:past:toe-lean")
		expect.deepNear(sent, { 0, 1 }, 1e-12, "hand for the snow: sent")
		expect.deepNear(held, { 0, 1 }, 1e-12, "hand for the snow: held")
		sent, held = hands("pose:fallen")
		expect.deepNear(sent, { 0, 0 }, 1e-12, "fallen: sent")
		expect.deepNear(held, { 0, 0 }, 1e-12, "fallen: held")
	end,

	["a second pose follows the first as in three.js: a frame later, after a stall, a step back, no time"] = function()
		local count = fixtures.replay("skeletonNext", function(args)
			local rider = skeleton.create()
			local frame
			for _, shown in args do
				frame = rider.update(shown[1], shown[2], shown[3], shown[4], shown[5])
			end
			return view(frame)
		end)
		expect.truthy(count >= 4, "pairs replayed")
	end,

	["every ride's skeleton matches three.js at every frame shown, start to finish"] = function()
		-- (A frame with a hand held is not compared: what three.js made of it is
		-- put in its place. Nor is the head's turn for a moment after one; all the
		-- rest of those frames is.)
		local compared, turns = 0, 0
		local count = fixtures.replay("skeletonRide", function(args, case)
			local every = args[3].every
			local animator = animation.createRiderAnimator()
			local bones = skeleton.create()
			local seen = { frames = {}, checkpoints = if case.expect.checkpoints then {} else nil }
			local sinceHeld = math.huge
			rides.play(args, function(state, input, frame)
				if frame % every ~= every - 1 then
					return
				end
				local pose = animator.step(state, input, every / 60)
				local ground, normal, plane = skeleton.footing(state, pose)
				local shown = bones.update(state, pose, ground, normal, plane)
				local own = holding(shown)
				sinceHeld = if own then 0 else sinceHeld + every / 60
				local settled = sinceHeld > HEAD_SETTLES
				local recorded = case.expect.frames[#seen.frames + 1]
				local checkpoint = if seen.checkpoints and frame % 60 == 59
					then case.expect.checkpoints[#seen.checkpoints + 1] else nil
				if own then
					seen.final = case.expect.final
					table.insert(seen.frames, recorded)
					if checkpoint then
						table.insert(seen.checkpoints, checkpoint)
					end
					return
				end
				compared += 1
				turns += if settled then 1 else 0
				local looked = view(shown)
				local digest = fixtures.digest(looked, HEAD_TURN)
				table.insert(seen.frames, { digest[1], if settled then digest[2] else recorded[2] })
				-- Whole skeletons: a head still turning back takes three.js's turn.
				local function whole(from)
					if not settled then
						looked.parts.head.x, looked.parts.head.y = from.parts.head.x, from.parts.head.y
					end
					return looked
				end
				seen.final = whole(case.expect.final)
				if checkpoint then
					table.insert(seen.checkpoints, { frame = frame, skeleton = whole(checkpoint.skeleton) })
				end
			end)
			return seen
		end)
		expect.truthy(count >= 32, "rides replayed")
		expect.truthy(compared >= 6500, `frames with no hand held: {compared}`)
		expect.truthy(turns >= 5600, `of them, frames whose head turn is compared too: {turns}`)
	end,

	["a frame names every joint, lead side first, and every part"] = function()
		local frame = skeleton.create().update(physics.createRiderState({}), {}, 0, { x = 0, y = 1, z = -0.35 })
		expect.equal(names(frame.joints), table.concat(JOINTS, " "))
		expect.equal(names(frame.parts), table.concat(PARTS, " "))
		for _, name in JOINTS do
			expect.equal(#frame.joints[name], 2, name)
		end
		-- Regular, the lead foot is the one down the hill: the scene's -z.
		expect.truthy(frame.joints.ankles[1].z < frame.joints.ankles[2].z, "lead ankle first")
	end,

	["a frame is measured from where the rider is, so far down the hill its numbers stay small"] = function()
		local state = physics.createRiderState({ position = { across = 7, downhill = 4000 } })
		local ground = terrain3d.snowSurfaceHeight(7, 4000, state.surface)
		local frame = skeleton.create().update(state, {}, ground, { x = 0, y = 1, z = -0.35 })
		expect.deepNear(point(frame.origin), { x = 7, y = 0, z = -4000 }, 0)
		expect.truthy(math.abs(frame.joints.hips[1].z) < 2, "hips beside the origin")
		expect.truthy(math.abs(frame.parts.head.position.y - ground) < 4, "head above the ground given")
	end,

	["the ground under a rider is the mountain's snow there, its normal, and the board's planing line"] = function()
		local state = { position = { across = -18.5, downhill = 86 }, surface = "powder", boardYaw = 0.3 }
		local function heightAt(across, downhill)
			return terrain3d.snowSurfaceHeight(across, downhill, "powder")
		end
		local ground, normal, plane = skeleton.footing(state, { boardYaw = 0.9 })
		expect.equal(ground, heightAt(-18.5, 86))
		expect.deepNear(normal, terrain3d.snowSurfaceNormal(-18.5, 86, "powder"), 0)
		expect.deepNear(plane, planing.planeBoard(heightAt, -18.5, 86, 0.9), 0)
		-- With no yaw in the pose the board's own is used; with no place, the top of the run.
		local _, _, own = skeleton.footing(state, {})
		expect.deepNear(own, planing.planeBoard(heightAt, -18.5, 86, 0.3), 0)
		expect.equal((skeleton.footing({}, {})), terrain3d.snowSurfaceHeight(0, 0))
	end,

	["each skeleton remembers for itself: one rider in the air does not move another's head or board"] = function()
		local state = physics.createRiderState({ speed = 14 })
		local flying = table.clone(state)
		flying.air = 1.2
		flying.elapsed = 1
		local later = table.clone(flying)
		later.elapsed = 1.02
		later.heading = 1.1
		local function shown(bones)
			return view(bones.update(later, { headLook = 1 }, 0, { x = 0.1, y = 1, z = -0.2 }))
		end
		local alone = skeleton.create()
		alone.update(flying, {}, 0, { x = 0, y = 1, z = -0.35 })
		local expected = shown(alone)
		local first, second = skeleton.create(), skeleton.create()
		first.update(flying, {}, 0, { x = 0, y = 1, z = -0.35 })
		second.update(state, { bodyTilt = 0.5 }, 0, { x = 0.3, y = 1, z = -0.6 }, { height = 0.1, pitch = 0.4, roll = 0.2 })
		expect.deepNear(shown(first), expected, 0)
	end,

	["a skeleton keeps one frame and writes each pose into it"] = function()
		local bones = skeleton.create()
		local state = physics.createRiderState({})
		local frame = bones.update(state, {}, 0, { x = 0, y = 1, z = -0.35 })
		local before = frame.joints.hips[1].y
		expect.equal(bones.update(state, { crouch = 1 }, 0, { x = 0, y = 1, z = -0.35 }), frame)
		expect.truthy(frame.joints.hips[1].y < before - 0.1, "crouched lower")
	end,
}
