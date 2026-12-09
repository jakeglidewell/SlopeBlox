local expect = require(script.Parent.expect)
local fixtures = require(script.Parent.fixtures)
local shared = script.Parent.Parent.SlopeBlox
local loop = require(shared.rider.loop)
local physics = require(shared.rider.physics)

local function replay(fn: string)
	return function()
		fixtures.replay(fn, function(args)
			return loop[fn](args[1], args[2])
		end)
	end
end

return {
	["a frame is cut into the same equal steps of at most 1/120 s"] = replay("planPhysicsSteps"),
	["setting a rider's pace matches, on the snow, in the air and fallen"] = replay("setRiderSpeed"),
	["the speed the course passes at matches"] = replay("courseSpeedForRider"),
	["a rider past the marked edge is outside the course"] = replay("riderOutsideCourse"),

	["a pace that is no pace leaves the rider as they are"] = function()
		local riding = physics.createRiderState({ speed = 20 })
		expect.equal(loop.setRiderSpeed(riding, 0 / 0), riding)
		expect.equal(loop.setRiderSpeed(riding, 0), riding)
		expect.truthy(loop.setRiderSpeed(riding, 30) ~= riding, "a real pace makes a new state")
	end,

	["the edge of the course is 24 m out, and the edge itself is still inside"] = function()
		expect.equal(loop.riderOutsideCourse({ position = { across = 24 } }), false)
		expect.equal(loop.riderOutsideCourse({ position = { across = -24.01 } }), true)
		expect.equal(loop.riderOutsideCourse({}), false)
		expect.equal(loop.riderOutsideCourse(nil), false)
	end,
}
