local expect = require(script.Parent.expect)
local fixtures = require(script.Parent.fixtures)
local shared = script.Parent.Parent.SlopeBlox
local camera = require(shared.rider.camera)
local terrain3d = require(shared.mountain.terrain3d)

return {
	["a camera starts in the same state, with its numbers held to their ranges"] = function()
		fixtures.replay("createCameraState", function(args)
			return camera.createCameraState(args[1])
		end)
	end,

	["the camera's odd steps match: no hill, a fresh camera, long steps, a rider nothing is known about"] = function()
		local count = fixtures.replay("stepCamera", function(args)
			local surface = args[4]
			local hill = if surface
				then { height = function(across, downhill)
					return terrain3d.snowSurfaceHeight(across, downhill, surface)
				end }
				else nil
			return camera.stepCamera(args[1], args[2], args[3], hill)
		end)
		expect.truthy(count >= 10, "camera steps replayed")
	end,

	["with no arguments a camera sits at the origin looking sixty degrees wide"] = function()
		local fresh = camera.createCameraState()
		expect.deepNear(fresh, { action = 0, dip = 0, fov = 60, framing = 0, position = { across = 0, downhill = 0 },
			roll = 0, zoom = 1 }, 0)
	end,

	["cameras cannot be written to"] = function()
		local fresh = camera.createCameraState({})
		local hill = { height = function(_across, downhill)
			return -0.3 * downhill
		end }
		local stepped = camera.stepCamera(fresh, { speed = 20, position = { across = 0, downhill = 30 } }, 1 / 60, hill)
		for label, value in { fresh = fresh, position = fresh.position, stepped = stepped, rig = stepped.rig,
			target = stepped.rig.target } do
			expect.equal(pcall(function()
				(value :: any).x = 9
			end), false, label)
		end
	end,
}
