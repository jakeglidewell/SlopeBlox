local expect = require(script.Parent.expect)
local fixtures = require(script.Parent.fixtures)
local course = require(script.Parent.Parent.SlopeBlox.mountain.course)

local function replay(fn: string)
	return function()
		fixtures.replay(fn, function(args)
			return course[fn](table.unpack(args, 1, 3))
		end)
	end
end

return {
	["the centre line matches along the run, before it and for a bad distance"] = replay("courseCenterAt"),
	["the bend matches"] = replay("courseBendAt"),
	["the relief matches"] = replay("courseReliefAt"),
	["the width factor matches"] = replay("courseWidthFactor"),
	["the scenery tier matches"] = replay("sceneryTier"),
	["the biome matches"] = replay("biomeAt"),
	["a section's trees and rocks are the same ones, seeded or not"] = replay("createSlopeChunk"),
	["the sections in view are the same ones"] = replay("visibleSlopeChunks"),

	["the section length, half width and top tier are the JavaScript's"] = function()
		expect.equal(course.CHUNK_LENGTH, 36)
		expect.equal(course.COURSE_HALF_WIDTH, 24)
		expect.equal(course.MAX_SCENERY_TIER, 3)
	end,

	["a section index must be a whole number, zero or more"] = function()
		for _, index in { -1, 1.5, 0 / 0, math.huge } do
			expect.equal(pcall(course.createSlopeChunk, index), false, tostring(index))
		end
	end,

	["a section's half width must be positive and finite"] = function()
		for _, halfWidth in { 0, -3, math.huge, 0 / 0 } do
			expect.equal(pcall(course.createSlopeChunk, 0, { halfWidth = halfWidth }), false, tostring(halfWidth))
		end
	end,

	["a view distance must be zero or more and finite"] = function()
		for _, view in { -1, math.huge, 0 / 0 } do
			expect.equal(pcall(course.visibleSlopeChunks, 0, view), false, tostring(view))
		end
	end,

	["asking for the same sections twice gives the same answer"] = function()
		local first = course.visibleSlopeChunks(500, 246)
		local second = course.visibleSlopeChunks(500, 246)
		expect.deepNear(second, first, 0)
	end,
}
