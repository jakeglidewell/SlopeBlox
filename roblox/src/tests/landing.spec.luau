local expect = require(script.Parent.expect)
local fixtures = require(script.Parent.fixtures)
local landing = require(script.Parent.Parent.SlopeBlox.rider.landing)

return {
	["every recorded landing gets the JavaScript's verdict"] = function()
		fixtures.replay("landingVerdict", function(args)
			return landing.landingVerdict(args[1])
		end)
	end,

	["the angles, touch speed and stumble time are the JavaScript's"] = function()
		expect.near(landing.CLEAN_LANDING_ANGLE, math.pi / 9, 1e-15)
		expect.near(landing.CRASH_LANDING_ANGLE, math.pi * 7 / 18, 1e-15)
		expect.equal(landing.SOFT_TOUCH, 1.2)
		expect.equal(landing.STUMBLE_TIME, 0.45)
	end,
}
