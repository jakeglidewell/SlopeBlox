-- three.js's vectors and quaternions, written out in Luau for the skeleton: every
-- answer is checked against what the vendored three.js itself gives.

local expect = require(script.Parent.expect)
local fixtures = require(script.Parent.fixtures)
local THREE = require(script.Parent.Parent.SlopeBlox.three)

local function v3(value)
	return THREE.Vector3.new(value.x, value.y, value.z)
end
local function q4(value)
	return THREE.Quaternion.new(value.x, value.y, value.z, value.w)
end
local function xyz(value)
	return { x = value.x, y = value.y, z = value.z }
end
local function xyzw(value)
	return { x = value.x, y = value.y, z = value.z, w = value.w }
end

local MATH = {
	setFromEuler = function(x, y, z, order)
		return xyzw(THREE.Quaternion.new():setFromEuler(x, y, z, order))
	end,
	setFromAxisAngle = function(axis, angle)
		return xyzw(THREE.Quaternion.new():setFromAxisAngle(v3(axis), angle))
	end,
	multiply = function(a, b)
		return xyzw(q4(a):multiply(q4(b)))
	end,
	premultiply = function(a, b)
		return xyzw(q4(a):premultiply(q4(b)))
	end,
	invert = function(a)
		return xyzw(q4(a):invert())
	end,
	slerp = function(a, b, share)
		return xyzw(q4(a):slerp(q4(b), share))
	end,
	applyQuaternion = function(point, turn)
		return xyz(v3(point):applyQuaternion(q4(turn)))
	end,
	normalize = function(point)
		return xyz(v3(point):normalize())
	end,
	divideScalar = function(point, by)
		return xyz(v3(point):divideScalar(by))
	end,
	lerp = function(from, to, share)
		return xyz(v3(from):lerp(v3(to), share))
	end,
	crossVectors = function(a, b)
		return xyz(THREE.Vector3.new():crossVectors(v3(a), v3(b)))
	end,
	addScaledVector = function(point, step, by)
		return xyz(v3(point):addScaledVector(v3(step), by))
	end,
	distanceTo = function(a, b)
		return v3(a):distanceTo(v3(b))
	end,
}

return {
	["every recorded operation answers as three.js does"] = function()
		local count = fixtures.replay("threeMath", function(args)
			return MATH[args[1]](table.unpack(args, 2))
		end)
		expect.truthy(count >= 70, "operations replayed")
	end,

	["made with nothing given, a vector is zero and a quaternion is no turn"] = function()
		expect.deepNear(xyz(THREE.Vector3.new()), { x = 0, y = 0, z = 0 }, 0)
		expect.deepNear(xyzw(THREE.Quaternion.new()), { x = 0, y = 0, z = 0, w = 1 }, 0)
		expect.deepNear(xyzw(q4({ x = 0.5, y = 0.5, z = 0.5, w = 0.5 }):identity()), { x = 0, y = 0, z = 0, w = 1 }, 0)
	end,

	["a method changes what it is called on and hands it back, so calls chain as in three.js"] = function()
		local point = THREE.Vector3.new(1, 2, 3)
		local same = point:set(4, 5, 6):add(THREE.Vector3.new(1, 1, 1)):sub(THREE.Vector3.new(0, 0, 2))
			:multiplyScalar(2):negate():setY(9)
		expect.equal(same, point)
		expect.deepNear(xyz(point), { x = -10, y = 9, z = -10 }, 0)
		local other = THREE.Vector3.new():copy(point):subVectors(point, THREE.Vector3.new(-10, 0, 0))
		expect.deepNear(xyz(other), { x = 0, y = 9, z = -10 }, 0)
		expect.deepNear(xyz(point), { x = -10, y = 9, z = -10 }, 0, "copied from, not changed")
		local turn = THREE.Quaternion.new()
		expect.equal(turn:set(0, 1, 0, 0):copy(THREE.Quaternion.new(1, 0, 0, 0)), turn)
		expect.deepNear(xyzw(turn), { x = 1, y = 0, z = 0, w = 0 }, 0)
	end,

	["lengths and dot products are the plain sums"] = function()
		local point = THREE.Vector3.new(3, -4, 12)
		expect.equal(point:length(), 13)
		expect.equal(point:lengthSq(), 169)
		expect.equal(point:dot(THREE.Vector3.new(1, 2, 0.5)), 1)
		expect.equal(THREE.Quaternion.new(1, 2, 3, 4):dot(THREE.Quaternion.new(4, 3, 2, 1)), 20)
	end,

	["an Euler order three.js does not have is refused"] = function()
		expect.equal(pcall(function()
			THREE.Quaternion.new():setFromEuler(0.1, 0.2, 0.3, "ZZZ")
		end), false)
	end,
}
