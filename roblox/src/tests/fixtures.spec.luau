local expect = require(script.Parent.expect)
local fixtures = require(script.Parent.fixtures)

return {
	["a recording loads with its cases and tolerance"] = function()
		local fixture = fixtures.load("landingVerdict")
		expect.equal(fixture.fn, "landingVerdict")
		expect.equal(fixture.tolerance, 1e-9)
		expect.truthy(#fixture.cases >= 224, "landingVerdict cases")
		expect.equal(fixture.cases[1].expect, "clean")
	end,

	["a recording cut into several modules is joined back together"] = function()
		local fixture = fixtures.load("stepRider")
		expect.truthy(#fixture.cases > 300, "stepRider cases")
		expect.equal(type(fixture.cases[#fixture.cases].expect.speed), "number")
	end,

	["NaN and infinity come back as numbers"] = function()
		local nan = fixtures.load("planPhysicsSteps").cases[3].args[1]
		expect.truthy(nan ~= nan, "the NaN argument")
		expect.equal(fixtures.load("sideHitLipDistance").cases[1].expect, math.huge)
	end,

	["a missing recording says so"] = function()
		local ok, problem = pcall(fixtures.load, "noSuchFunction")
		expect.equal(ok, false)
		expect.truthy(string.find(tostring(problem), "no recording named noSuchFunction", 1, true), "the message")
	end,

	["replay counts the cases that differ"] = function()
		local ok, problem = pcall(fixtures.replay, "landingVerdict", function()
			return "clean"
		end)
		expect.equal(ok, false)
		expect.truthy(string.find(tostring(problem), "landingVerdict: %d+ of %d+ recorded cases differ"), tostring(problem))
	end,

	["a state's digest is the number the recorder computes for the same state"] = function()
		local state = {
			edge = 0.25, lean = 0.5, grounded = true, surface = "powder",
			position = { across = 3, downhill = 40 }, velocity = { across = 1, downhill = 20 }, worldHeight = -14,
		}
		local digest = fixtures.stateDigest(state)
		expect.near(digest[1], 43.164948453608247, 1e-14, "near")
		expect.near(digest[2], 38.134020618556704, 1e-14, "far")
	end,

	["any value digests to the numbers the recorder computes: lists by place, far fields apart"] = function()
		local value = { a = 1, b = { true, "xy", { c = 2.5 } }, d = { e = -3 } }
		local digest = fixtures.digest(value, { ["d.e"] = true })
		expect.near(digest[1], 10.695876288659793, 1e-14, "near")
		expect.near(digest[2], -4.639175257731958, 1e-14, "far")
		expect.near(fixtures.digest(value)[1], 10.695876288659793 - 4.639175257731958, 1e-14, "all near")
		expect.truthy(fixtures.digest({ a = 1, b = { "xy", true, { c = 2.5 } } })[1]
			~= fixtures.digest({ a = 1, b = { true, "xy", { c = 2.5 } } })[1], "a list out of order")
	end,

	["two fields trading values changes the digest"] = function()
		local one = fixtures.stateDigest({ edge = 0.25, lean = 0.5, position = {}, velocity = {} })
		local other = fixtures.stateDigest({ edge = 0.5, lean = 0.25, position = {}, velocity = {} })
		expect.truthy(one[1] ~= other[1], "near differs")
	end,

	["the test surfaces are the ones the recorder used"] = function()
		expect.near(fixtures.surfaces.wave(3.5, 12.25), 0.3 * math.sin(0.735) + 0.2 * math.cos(1.5925) - 4.165, 1e-12)
		expect.near(fixtures.surfaces.kicker(0, 30), -10.2 + 1.2, 1e-12)
	end,
}
