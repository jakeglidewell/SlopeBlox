-- Where the scene's middle is on the mountain.
--
-- The rules count in metres from the top of the run, in doubles. Roblox places
-- things in single precision, which is too coarse a few kilometres down, so the
-- scene is drawn about a middle that follows the rider: a whole section of the
-- course at a time, and down the hill's own drop with it. Whatever was placed
-- before a move has to be placed again (`version` says when).

local rules = require(script.Parent.rules)
local units = require(script.Parent.units)
local course = require(rules.mountain.course)
local terrain3d = require(rules.mountain.terrain3d)

local origin = {}

local K = units.STUDS_PER_METRE
-- How many sections the rider may be from the middle before it follows them.
local REACH = 4

function origin.create()
	local self = { across = 0, downhill = 0, height = terrain3d.snowSurfaceHeight(0, 0), version = 0 }

	-- A place on the mountain (metres across, up, and down the hill) in the scene.
	function self.toStuds(across: number, height: number, downhill: number): Vector3
		return Vector3.new((across - self.across) * K, (height - self.height) * K, (self.downhill - downhill) * K)
	end

	-- The middle in the skeleton's axes (z is minus downhill): what `rig.apply`
	-- and `board.apply` draw from.
	function self.metres()
		return { x = self.across, y = self.height, z = -self.downhill }
	end

	-- Follow the rider. True when the middle moved.
	function self.recenter(_across: number, downhill: number): boolean
		if math.abs(downhill - self.downhill) <= REACH * course.CHUNK_LENGTH then
			return false
		end
		self.downhill = math.max(0, math.floor(downhill / course.CHUNK_LENGTH)) * course.CHUNK_LENGTH
		self.height = terrain3d.snowSurfaceHeight(0, self.downhill)
		self.version += 1
		return true
	end

	return self
end

return origin
