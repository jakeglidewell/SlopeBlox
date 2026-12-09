-- The snow a board throws and the trench it leaves, held to the browser game's rules.

local expect = require(script.Parent.expect)
local fixtures = require(script.Parent.fixtures)
local snoweffects = require(script.Parent.Parent.SlopeBlox.mountain.snoweffects)

return {
	["the spray at every recorded frame is the browser's: how much, from which edge, how hard, how long"] = function()
		local count = fixtures.replay("skidSpray", function(args)
			return snoweffects.skidSpray(args[1], args[2])
		end)
		expect.truthy(count >= 250, `{count} frames replayed`)
	end,

	["a board sweeps half its width running true and half its length sliding sideways"] = function()
		local count = fixtures.replay("sweptHalfWidth", function(args)
			return snoweffects.sweptHalfWidth(args[1], args[2])
		end)
		expect.truthy(count >= 40, "angles replayed")
		expect.near(snoweffects.sweptHalfWidth(0, 0), snoweffects.BOARD.width / 2, 1e-12)
		expect.near(snoweffects.sweptHalfWidth(math.pi / 2, 0), snoweffects.BOARD.length / 2, 1e-12)
	end,

	["the trench of each recorded ride is the browser's, point for point, with its gaps where the board flew"] = function()
		local count = fixtures.replay("snowTrail", function(args)
			local trail = snoweffects.createSnowTrail(args[2])
			for _, step in args[1] do
				trail.update(step[1], step[2])
			end
			return trail.points()
		end)
		expect.truthy(count >= 6, `{count} rides replayed`)
	end,

	["the height inside a cell of the drawn snow is on one of its two flat halves"] = function()
		local count = fixtures.replay("drawnCellHeight", function(args)
			return snoweffects.drawnCellHeight(args[1], args[2], args[3], args[4], args[5], args[6])
		end)
		expect.truthy(count >= 100, "places replayed")
	end,

	["a trench can be wiped: a new run starts on clean snow"] = function()
		local trail = snoweffects.createSnowTrail()
		trail.update({ position = { across = 0, downhill = 10 }, speed = 16, heading = 0 })
		trail.update({ position = { across = 0, downhill = 11 }, speed = 16, heading = 0 })
		expect.equal(#trail.points(), 2)
		trail.reset()
		expect.equal(#trail.points(), 0)
		trail.update({ position = { across = 0, downhill = 3 }, speed = 16, heading = 0 })
		expect.equal(trail.points()[1].starts, true)
	end,
}
