local expect = require(script.Parent.expect)
local fixtures = require(script.Parent.fixtures)
local legs = require(script.Parent.Parent.SlopeBlox.rider.legs)

return {
	["every recorded leg step matches, on the snow, off the kicker and back down"] = function()
		fixtures.replay("stepLegs", function(args)
			return legs.stepLegs(args[1], args[2], args[3], args[4])
		end)
	end,

	["the smooth line over each test surface matches"] = function()
		fixtures.replay("smoothHeight", function(args)
			return legs.smoothHeight(fixtures.surfaces[args[1]], args[2], args[3])
		end)
	end,

	["leg travel and the air tuck are the JavaScript's"] = function()
		expect.equal(legs.LEG_COMPRESS, 0.42)
		expect.equal(legs.LEG_REACH, 0.45)
		expect.equal(legs.AIR_LEG_TUCK, -0.12)
	end,

	["with no time passing the legs stay put and report resting load"] = function()
		local result = legs.stepLegs({ onSnow = true, ride = 0.1, height = 0, velocity = 0, leg = 0 },
			{ snowFrom = 0, snowTo = 0, carryFrom = 0, carryTo = 0 }, {}, 0)
		expect.equal(result.onSnow, true)
		expect.equal(result.load, 1)
		expect.equal(result.liftoff, false)
		expect.equal(result.touchdown, nil)
	end,
}
