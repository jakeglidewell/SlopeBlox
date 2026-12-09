local expect = require(script.Parent.expect)
local fixtures = require(script.Parent.fixtures)
local shared = script.Parent.Parent.SlopeBlox
local legs = require(shared.rider.legs)
local planing = require(shared.rider.planing)
local terrain3d = require(shared.mountain.terrain3d)

local function replay(fn: string)
	return function()
		fixtures.replay(fn, function(args)
			return terrain3d[fn](table.unpack(args, 1, 4))
		end)
	end
end

-- "snow:powder" names the mountain's own snow of that kind.
local function snowNamed(name: string)
	local surface = string.sub(name, #"snow:" + 1)
	return function(across: number, downhill: number): number
		return terrain3d.snowSurfaceHeight(across, downhill, surface)
	end
end

return {
	["each side hit sits where the JavaScript puts it, for odd indexes too"] = replay("sideHitFeatureAt"),
	["the side hit near a spot is the same one, or none"] = replay("sideHitFeatureNear"),
	["the distance to the next lip matches, and is infinite away from one"] = replay("sideHitLipDistance"),
	["a side hit's shape matches"] = replay("sideHitReliefAt"),
	["the snow's height matches on every kind of snow"] = replay("snowSurfaceHeight"),
	["the snow's normal matches"] = replay("snowSurfaceNormal"),
	["a rut's shape matches, for bad widths and depths too"] = replay("snowRutProfile"),

	["the smooth line over the real snow matches"] = function()
		fixtures.replay("smoothHeight_snow", function(args)
			return legs.smoothHeight(snowNamed(args[1]), args[2], args[3])
		end)
	end,

	["the board planes the real snow as it does in JavaScript"] = function()
		fixtures.replay("planeBoard_snow", function(args)
			return planing.planeBoard(snowNamed(args[1]), args[2], args[3], args[4])
		end)
	end,

	["the first lip and the spacing are the JavaScript's"] = function()
		expect.equal(terrain3d.SIDE_HIT_FIRST_LIP, 90)
		expect.equal(terrain3d.SIDE_HIT_SPACING, 82)
	end,

	["snow is powder unless told otherwise"] = function()
		expect.equal(terrain3d.snowSurfaceHeight(3.3, 62), terrain3d.snowSurfaceHeight(3.3, 62, "powder"))
		expect.truthy(terrain3d.snowSurfaceHeight(3.3, 62) ~= terrain3d.snowSurfaceHeight(3.3, 62, "ice"), "ice differs")
	end,
}
