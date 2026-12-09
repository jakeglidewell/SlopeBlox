local expect = require(script.Parent.expect)
local fixtures = require(script.Parent.fixtures)
local shared = script.Parent.Parent.SlopeBlox
local physics = require(shared.rider.physics)
local terrain3d = require(shared.mountain.terrain3d)
local rides = require(script.Parent.rides)

local STEP = 1 / 120

-- A recorded environment, on the mountain's own snow (a function cannot be recorded).
local function onTheMountain(environment)
	local onSnow = table.clone(environment)
	onSnow.surfaceHeight = terrain3d.snowSurfaceHeight
	return onSnow
end

local function replay(fn: string)
	return function()
		fixtures.replay(fn, function(args)
			return physics[fn](args[1], args[2])
		end)
	end
end

return {
	["every recorded riding step matches: carving, popping, spinning, landing, crashing, switch"] = function()
		local count = fixtures.replay("stepRider", function(args)
			return physics.stepRider(args[1], args[2], args[3], onTheMountain(args[4]))
		end)
		expect.truthy(count > 300, "riding steps replayed")
	end,

	["a rider starts in the same state, from nothing or from a state"] = replay("createRiderState"),
	["a rider knocked down by the course edge falls the same way"] = replay("crashRiderOnHazard"),
	["the speed range matches down the run"] = replay("riderSpeedRangeAt"),
	["the hill's base height matches"] = replay("baseSlopeHeightAt"),
	["the snow's ripples match on every kind of snow"] = replay("sampleSnowTerrain"),

	["every ride matches the JavaScript at every frame, start to finish"] = function()
		local count = fixtures.replay("wholeRide", function(args)
			local trace = {}
			local final = rides.play(args, function(state)
				table.insert(trace, fixtures.stateDigest(state))
			end)
			return { trace = trace, final = final }
		end)
		expect.truthy(count >= 31, "rides replayed")
	end,

	["a rider already down is not knocked down again"] = function()
		local down = physics.crashRiderOnHazard(physics.createRiderState({ speed = 20 }), { x = 1 })
		expect.equal(down.crashed, true)
		expect.equal(physics.crashRiderOnHazard(down, { x = -1 }), down)
	end,

	["a hazard with no position still knocks the rider down"] = function()
		local down = physics.crashRiderOnHazard(physics.createRiderState({ speed = 20 }), {})
		expect.equal(down.crashReason, "hazard")
		expect.equal(down.crashSpin, 1)
	end,

	["with no mountain given the rider rides the built-in slope"] = function()
		local start = physics.createRiderState({})
		local after = physics.stepRider(start, {}, STEP)
		expect.equal(after.grounded, true)
		expect.truthy(after.position.downhill > start.position.downhill, "moved downhill")
	end,

	["a step longer than a twentieth of a second is cut to that"] = function()
		local start = physics.createRiderState({ speed = 20 })
		expect.near(physics.stepRider(start, {}, 5).elapsed, 1 / 20, 1e-12)
	end,

	["states cannot be written to, as in JavaScript"] = function()
		local state = physics.createRiderState({})
		expect.equal(pcall(function()
			(state :: any).speed = 99
		end), false, "state")
		expect.equal(pcall(function()
			(state.position :: any).across = 99
		end), false, "position")
		local after = physics.stepRider(state, {}, STEP)
		expect.equal(pcall(function()
			(after.velocity :: any).downhill = 99
		end), false, "velocity after a step")
	end,
}
