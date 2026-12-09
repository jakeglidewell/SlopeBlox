local expect = require(script.Parent.expect)
local fixtures = require(script.Parent.fixtures)
local shared = script.Parent.Parent.SlopeBlox
local rig = require(shared.rider.rig)
local style = require(shared.rider.style)

return {
	["the hands go where the JavaScript puts them"] = function()
		fixtures.replay("armTargets", function(args)
			return style.armTargets(args[1])
		end)
	end,

	["each of the rider's own moves matches all the way through"] = function()
		local count = fixtures.replay("flourish", function(args)
			local move = style.FLOURISHES[args[1]]
			local added = move.at(args[2])
			added.seconds = move.seconds
			return added
		end)
		expect.truthy(count >= 80, "moves replayed")
	end,

	["the moves come in the same order, after the same gaps"] = function()
		fixtures.replay("flourishAfter", function(args)
			return style.flourishAfter(args[1])
		end)
		fixtures.replay("flourishGap", function(args)
			return style.flourishGap(args[1])
		end)
	end,

	["with nothing asked the arms hang at rest, lead hand first"] = function()
		local arms = style.armTargets()
		expect.equal(#arms, 2)
		expect.deepNear(arms, rig.REST_ARMS, 0)
		expect.equal(rig.SHOULDER_SPAN, 0.258)
		expect.deepNear(rig.REST_ARMS, { { x = 0.2, y = -0.57, out = 0.23 }, { x = -0.02, y = -0.6, out = 0.21 } }, 0)
	end,

	["riding switch the hands change places"] = function()
		local regular = style.armTargets({ tilt = 0.5 })
		local switch = style.armTargets({ tilt = 0.5, switchRiding = true })
		expect.deepNear(switch, { regular[2], regular[1] }, 0)
	end,

	["the arms and the rig's measurements cannot be written to"] = function()
		local arms = style.armTargets({})
		expect.equal(pcall(function()
			(arms[1] :: any).x = 9
		end), false, "an arm")
		expect.equal(pcall(function()
			(rig.REST_ARMS[1] :: any).x = 9
		end), false, "the rest pose")
	end,
}
