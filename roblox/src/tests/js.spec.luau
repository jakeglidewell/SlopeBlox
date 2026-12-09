-- The places where JavaScript and Luau disagree, pinned so the port can lean on them.
local expect = require(script.Parent.expect)
local js = require(script.Parent.Parent.SlopeBlox.js)

return {
	["mod keeps the sign of the dividend, as JavaScript's % does"] = function()
		expect.equal(js.mod(-1, 3), -1)
		expect.equal(js.mod(5.5, -2), 1.5)
		expect.equal(js.mod(7, 3), 1)
	end,

	["round sends halves up, as Math.round does"] = function()
		expect.equal(js.round(2.5), 3)
		expect.equal(js.round(-2.5), -2)
		expect.equal(js.round(-2.51), -3)
		expect.equal(js.round(0.49), 0)
	end,

	["truthy is false for nil, false, 0, NaN and the empty string"] = function()
		for _, value in { false, 0, 0 / 0, "" } do
			expect.equal(js.truthy(value), false, tostring(value))
		end
		expect.equal(js.truthy(nil), false)
		for _, value in { true, 1, -1, "0", {} } do
			expect.equal(js.truthy(value), true, tostring(value))
		end
	end,

	["orDefault is JavaScript's ||"] = function()
		expect.equal(js.orDefault(0, 16), 16)
		expect.equal(js.orDefault(nil, 16), 16)
		expect.equal(js.orDefault(0 / 0, 16), 16)
		expect.equal(js.orDefault(12, 16), 12)
	end,

	["sign of zero is zero"] = function()
		expect.equal(js.sign(-0.0), 0)
		expect.equal(js.sign(-3), -1)
		expect.equal(js.sign(0.1), 1)
	end,

	["isFinite is true only for real, finite numbers"] = function()
		expect.equal(js.isFinite(0 / 0), false)
		expect.equal(js.isFinite(math.huge), false)
		expect.equal(js.isFinite(-math.huge), false)
		expect.equal(js.isFinite("12"), false)
		expect.equal(js.isFinite(nil), false)
		expect.equal(js.isFinite(-4.5), true)
	end,

	["finiteOr falls back for anything isFinite refuses"] = function()
		expect.equal(js.finiteOr(nil, 5), 5)
		expect.equal(js.finiteOr("12", 5), 5)
		expect.equal(js.finiteOr(0 / 0, 5), 5)
		expect.equal(js.finiteOr(0, 5), 0)
	end,

	["hypot is the length of its arguments"] = function()
		expect.equal(js.hypot(3, 4), 5)
		expect.near(js.hypot(1, 2, 2), 3, 1e-15)
	end,

	["clamp holds a value between two bounds and passes NaN through"] = function()
		expect.equal(js.clamp(5, 0, 1), 1)
		expect.equal(js.clamp(-5, 0, 1), 0)
		expect.equal(js.clamp(0.5, 0, 1), 0.5)
		local nan = js.clamp(0 / 0, 0, 1)
		expect.truthy(nan ~= nan, "NaN")
	end,

	["number converts the way Number() does"] = function()
		expect.equal(js.number(true), 1)
		expect.equal(js.number(false), 0)
		expect.equal(js.number("3.5"), 3.5)
		expect.equal(js.number(7), 7)
		local fromNil, fromText = js.number(nil), js.number("abc")
		expect.truthy(fromNil ~= fromNil, "nil")
		expect.truthy(fromText ~= fromText, "text")
	end,

	["assign merges into a new table and leaves its sources alone"] = function()
		local first, second = { a = 1, b = 2 }, { b = 3, c = 4 }
		local merged = js.assign(first, second)
		expect.deepNear(merged, { a = 1, b = 3, c = 4 }, 0)
		expect.deepNear(first, { a = 1, b = 2 }, 0)
		expect.truthy(merged ~= first, "a new table")
	end,
	["max and min answer NaN when either side is NaN, as Math.max and Math.min do"] = function()
		local nan = 0 / 0
		expect.equal(js.max(0, nan), nan)
		expect.equal(js.max(nan, 0), nan)
		expect.equal(js.min(0, nan), nan)
		expect.equal(js.min(nan, 0), nan)
		expect.equal(js.max(2, -3), 2)
		expect.equal(js.min(2, -3), -3)
		expect.equal(js.max(-math.huge, 1), 1)
	end,

	["orNil is JavaScript's ??: only a missing value falls back"] = function()
		expect.equal(js.orNil(nil, 5), 5)
		expect.equal(js.orNil(0, 5), 0)
		expect.equal(js.orNil(false, true), false)
		expect.equal(js.orNil("", "x"), "")
	end,
}
