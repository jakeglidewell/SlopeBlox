-- What a player sees of each recorded ride: the Luau plays the ride itself, then
-- animates, films and scores every frame of it as the browser game does.

local expect = require(script.Parent.expect)
local fixtures = require(script.Parent.fixtures)
local rides = require(script.Parent.rides)
local shared = script.Parent.Parent.SlopeBlox
local animation = require(shared.rider.animation)
local camera = require(shared.rider.camera)
local scoring = require(shared.game.scoring)
local terrain3d = require(shared.mountain.terrain3d)

return {
	["every ride looks the same at every frame: the pose, the camera, the score, the rider's own moves"] = function()
		local count = fixtures.replay("shownRide", function(args, case)
			local options = args[3]
			local every = options.every
			local delta = every / 60
			local hill = { height = function(across, downhill)
				return terrain3d.snowSurfaceHeight(across, downhill, options.surface)
			end }
			local animator = animation.createRiderAnimator()
			local filmed = camera.createCameraState()
			local tracker = scoring.createAirScoreTracker()
			local before, pose
			local flourish = ""
			local seen = { poses = {}, cameras = {}, awards = {}, flourishes = {},
				checkpoints = if case.expect.checkpoints then {} else nil }
			rides.play(args, function(state, input, frame)
				if frame % every ~= every - 1 then
					return
				end
				pose = animator.step(state, input, delta)
				filmed = camera.stepCamera(filmed, state, delta, hill)
				local scored = scoring.stepAirScore(tracker, before or state, state, pose)
				tracker = scored.tracker
				before = state
				if scored.award then
					table.insert(seen.awards, { frame = frame, featureId = scored.award.featureId,
						label = scored.award.label, points = scored.award.points })
				end
				if pose.flourish ~= flourish then
					flourish = pose.flourish
					if flourish ~= "" then
						table.insert(seen.flourishes, { frame = frame, name = flourish })
					end
				end
				table.insert(seen.poses, fixtures.digest(pose)[1])
				table.insert(seen.cameras, fixtures.digest(filmed, fixtures.CAMERA_FAR_FIELDS))
				if seen.checkpoints and frame % 30 == 29 then
					table.insert(seen.checkpoints, { frame = frame, pose = pose, camera = filmed })
				end
			end)
			seen.finalPose = pose
			seen.finalCamera = filmed
			return seen
		end)
		expect.truthy(count >= 32, "rides shown")
	end,
}
