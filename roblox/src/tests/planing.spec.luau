local fixtures = require(script.Parent.fixtures)
local planing = require(script.Parent.Parent.SlopeBlox.rider.planing)

return {
	["the board planes each test surface as it does in JavaScript, at every heading"] = function()
		fixtures.replay("planeBoard", function(args)
			return planing.planeBoard(fixtures.surfaces[args[1]], args[2], args[3], args[4])
		end)
	end,
}
