-- Where the scene's middle is on the mountain. Roblox counts places in single
-- precision, so the middle follows the rider down the hill, a whole section at a time.

local expect = require(script.Parent.expect)
local client = script.Parent.Parent.SlopeBloxClient
local origin = require(client.origin)
local units = require(client.units)
local course = require(script.Parent.Parent.SlopeBlox.mountain.course)

local K = units.STUDS_PER_METRE

return {
	["the origin's own place is the middle of the world, and it starts at the top of the run"] = function()
		local middle = origin.create()
		expect.equal(middle.across, 0)
		expect.equal(middle.downhill, 0)
		local place = middle.toStuds(middle.across, middle.height, middle.downhill)
		expect.equal(place, Vector3.zero)
	end,

	["a metre is two studs: across is +X, up is +Y, down the hill is -Z"] = function()
		local middle = origin.create()
		local from = middle.toStuds(0, 0, 0)
		expect.equal(middle.toStuds(1, 0, 0) - from, Vector3.new(K, 0, 0))
		expect.equal(middle.toStuds(0, 1, 0) - from, Vector3.new(0, K, 0))
		expect.equal(middle.toStuds(0, 0, 1) - from, Vector3.new(0, 0, -K))
	end,

	["it stays put while the rider is near, and follows by whole sections when they are not"] = function()
		local middle = origin.create()
		expect.equal(middle.recenter(3, 2.5 * course.CHUNK_LENGTH), false)
		expect.equal(middle.downhill, 0)
		expect.equal(middle.version, 0)
		expect.equal(middle.recenter(3, 500.25), true)
		expect.equal(middle.downhill % course.CHUNK_LENGTH, 0)
		expect.truthy(math.abs(500.25 - middle.downhill) < course.CHUNK_LENGTH, "the section the rider is in")
		expect.equal(middle.across, 0)
		expect.equal(middle.version, 1)
		expect.equal(middle.recenter(-2, 520), false)
		expect.equal(middle.version, 1)
	end,

	["far down the mountain the rider is still near the middle, the hill's drop included"] = function()
		local middle = origin.create()
		local downhill = 250000.3
		middle.recenter(0, downhill)
		local hill = require(script.Parent.Parent.SlopeBlox.mountain.terrain3d).snowSurfaceHeight(0, downhill)
		local place = middle.toStuds(1.5, hill, downhill)
		expect.truthy(place.Magnitude < 2 * course.CHUNK_LENGTH * K, `{place.Magnitude} studs from the middle`)
		-- And as exact as at the top: the metres are taken away before the studs are counted.
		expect.near(place.X, 1.5 * K, 1e-6, "across")
		expect.near(place.Z, -(downhill - middle.downhill) * K, 1e-4, "down the hill")
	end,

	["it says where it is in the skeleton's own axes, for the rider to be drawn from"] = function()
		local middle = origin.create()
		middle.recenter(0, 720)
		local metres = middle.metres()
		expect.equal(metres.x, middle.across)
		expect.equal(metres.y, middle.height)
		expect.equal(metres.z, -middle.downhill)
	end,
}
