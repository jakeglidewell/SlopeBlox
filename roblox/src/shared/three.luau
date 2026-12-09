-- The vectors and quaternions of three.js (src/vendor/three/three.core.js), as far as
-- the rider's skeleton uses them, with the same arithmetic in the same order. They
-- are changed in place and hand themselves back, so the skeleton reads line for
-- line against src/rider/model3d.js and makes nothing new each frame. Numbers are
-- Luau's own (64-bit), where Roblox's Vector3 and CFrame keep 32 bits.

local Vector3 = {}
Vector3.__index = Vector3

function Vector3.new(x: number?, y: number?, z: number?)
	return setmetatable({ x = x or 0, y = y or 0, z = z or 0 }, Vector3)
end

function Vector3:set(x: number, y: number, z: number)
	self.x = x
	self.y = y
	self.z = z
	return self
end

function Vector3:setY(y: number)
	self.y = y
	return self
end

function Vector3:copy(v)
	self.x = v.x
	self.y = v.y
	self.z = v.z
	return self
end

function Vector3:add(v)
	self.x += v.x
	self.y += v.y
	self.z += v.z
	return self
end

function Vector3:sub(v)
	self.x -= v.x
	self.y -= v.y
	self.z -= v.z
	return self
end

function Vector3:subVectors(a, b)
	self.x = a.x - b.x
	self.y = a.y - b.y
	self.z = a.z - b.z
	return self
end

function Vector3:addScaledVector(v, s: number)
	self.x += v.x * s
	self.y += v.y * s
	self.z += v.z * s
	return self
end

function Vector3:multiplyScalar(scalar: number)
	self.x *= scalar
	self.y *= scalar
	self.z *= scalar
	return self
end

function Vector3:divideScalar(scalar: number)
	return self:multiplyScalar(1 / scalar)
end

function Vector3:negate()
	self.x = -self.x
	self.y = -self.y
	self.z = -self.z
	return self
end

function Vector3:dot(v): number
	return self.x * v.x + self.y * v.y + self.z * v.z
end

function Vector3:lengthSq(): number
	return self.x * self.x + self.y * self.y + self.z * self.z
end

function Vector3:length(): number
	return math.sqrt(self.x * self.x + self.y * self.y + self.z * self.z)
end

-- A vector of no length is left as it is.
function Vector3:normalize()
	local length = self:length()
	return self:divideScalar(if length == 0 then 1 else length)
end

function Vector3:distanceTo(v): number
	local dx, dy, dz = self.x - v.x, self.y - v.y, self.z - v.z
	return math.sqrt(dx * dx + dy * dy + dz * dz)
end

function Vector3:lerp(v, alpha: number)
	self.x += (v.x - self.x) * alpha
	self.y += (v.y - self.y) * alpha
	self.z += (v.z - self.z) * alpha
	return self
end

function Vector3:crossVectors(a, b)
	local ax, ay, az = a.x, a.y, a.z
	local bx, by, bz = b.x, b.y, b.z
	self.x = ay * bz - az * by
	self.y = az * bx - ax * bz
	self.z = ax * by - ay * bx
	return self
end

-- `q` is taken to be of unit length.
function Vector3:applyQuaternion(q)
	local vx, vy, vz = self.x, self.y, self.z
	local qx, qy, qz, qw = q.x, q.y, q.z, q.w
	local tx = 2 * (qy * vz - qz * vy)
	local ty = 2 * (qz * vx - qx * vz)
	local tz = 2 * (qx * vy - qy * vx)
	self.x = vx + qw * tx + qy * tz - qz * ty
	self.y = vy + qw * ty + qz * tx - qx * tz
	self.z = vz + qw * tz + qx * ty - qy * tx
	return self
end

local Quaternion = {}
Quaternion.__index = Quaternion

function Quaternion.new(x: number?, y: number?, z: number?, w: number?)
	return setmetatable({ x = x or 0, y = y or 0, z = z or 0, w = w or 1 }, Quaternion)
end

function Quaternion:set(x: number, y: number, z: number, w: number)
	self.x = x
	self.y = y
	self.z = z
	self.w = w
	return self
end

function Quaternion:copy(q)
	self.x = q.x
	self.y = q.y
	self.z = q.z
	self.w = q.w
	return self
end

function Quaternion:identity()
	return self:set(0, 0, 0, 1)
end

-- The turn of an Euler rotation: three.js's `setFromEuler` of `new Euler(x, y, z, order)`.
function Quaternion:setFromEuler(x: number, y: number, z: number, order: string)
	local c1 = math.cos(x / 2)
	local c2 = math.cos(y / 2)
	local c3 = math.cos(z / 2)
	local s1 = math.sin(x / 2)
	local s2 = math.sin(y / 2)
	local s3 = math.sin(z / 2)
	if order == "XYZ" then
		self.x = s1 * c2 * c3 + c1 * s2 * s3
		self.y = c1 * s2 * c3 - s1 * c2 * s3
		self.z = c1 * c2 * s3 + s1 * s2 * c3
		self.w = c1 * c2 * c3 - s1 * s2 * s3
	elseif order == "YXZ" then
		self.x = s1 * c2 * c3 + c1 * s2 * s3
		self.y = c1 * s2 * c3 - s1 * c2 * s3
		self.z = c1 * c2 * s3 - s1 * s2 * c3
		self.w = c1 * c2 * c3 + s1 * s2 * s3
	elseif order == "YZX" then
		self.x = s1 * c2 * c3 + c1 * s2 * s3
		self.y = c1 * s2 * c3 + s1 * c2 * s3
		self.z = c1 * c2 * s3 - s1 * s2 * c3
		self.w = c1 * c2 * c3 - s1 * s2 * s3
	elseif order == "XZY" then
		self.x = s1 * c2 * c3 - c1 * s2 * s3
		self.y = c1 * s2 * c3 - s1 * c2 * s3
		self.z = c1 * c2 * s3 + s1 * s2 * c3
		self.w = c1 * c2 * c3 + s1 * s2 * s3
	else
		error("setFromEuler: the skeleton turns nothing in the order " .. tostring(order), 2)
	end
	return self
end

-- `axis` is taken to be of unit length.
function Quaternion:setFromAxisAngle(axis, angle: number)
	local halfAngle = angle / 2
	local s = math.sin(halfAngle)
	self.x = axis.x * s
	self.y = axis.y * s
	self.z = axis.z * s
	self.w = math.cos(halfAngle)
	return self
end

-- A unit quaternion's inverse is its conjugate.
function Quaternion:invert()
	self.x *= -1
	self.y *= -1
	self.z *= -1
	return self
end

function Quaternion:dot(q): number
	return self.x * q.x + self.y * q.y + self.z * q.z + self.w * q.w
end

function Quaternion:length(): number
	return math.sqrt(self.x * self.x + self.y * self.y + self.z * self.z + self.w * self.w)
end

function Quaternion:normalize()
	local l = self:length()
	if l == 0 then
		self.x = 0
		self.y = 0
		self.z = 0
		self.w = 1
	else
		l = 1 / l
		self.x = self.x * l
		self.y = self.y * l
		self.z = self.z * l
		self.w = self.w * l
	end
	return self
end

function Quaternion:multiplyQuaternions(a, b)
	local qax, qay, qaz, qaw = a.x, a.y, a.z, a.w
	local qbx, qby, qbz, qbw = b.x, b.y, b.z, b.w
	self.x = qax * qbw + qaw * qbx + qay * qbz - qaz * qby
	self.y = qay * qbw + qaw * qby + qaz * qbx - qax * qbz
	self.z = qaz * qbw + qaw * qbz + qax * qby - qay * qbx
	self.w = qaw * qbw - qax * qbx - qay * qby - qaz * qbz
	return self
end

function Quaternion:multiply(q)
	return self:multiplyQuaternions(self, q)
end

function Quaternion:premultiply(q)
	return self:multiplyQuaternions(q, self)
end

-- Toward `qb` by the share `t`, the short way round; nearly the same, in a straight line.
function Quaternion:slerp(qb, t: number)
	local x, y, z, w = qb.x, qb.y, qb.z, qb.w
	local dot = self:dot(qb)
	if dot < 0 then
		x = -x
		y = -y
		z = -z
		w = -w
		dot = -dot
	end
	local s = 1 - t
	if dot < 0.9995 then
		local theta = math.acos(dot)
		local sin = math.sin(theta)
		s = math.sin(s * theta) / sin
		t = math.sin(t * theta) / sin
		self.x = self.x * s + x * t
		self.y = self.y * s + y * t
		self.z = self.z * s + z * t
		self.w = self.w * s + w * t
	else
		self.x = self.x * s + x * t
		self.y = self.y * s + y * t
		self.z = self.z * s + z * t
		self.w = self.w * s + w * t
		self:normalize()
	end
	return self
end

return { Vector3 = Vector3, Quaternion = Quaternion }
