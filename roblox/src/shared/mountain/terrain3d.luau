-- Port of src/mountain/terrain3d.js: the snow everyone rides, and its side hits.

local js = require(script.Parent.Parent.js)
local physics = require(script.Parent.Parent.rider.physics)
local course = require(script.Parent.course)

local terrain3d = {}

local baseSlopeHeightAt = physics.baseSlopeHeightAt
local sampleSnowTerrain = physics.sampleSnowTerrain
local COURSE_HALF_WIDTH = course.COURSE_HALF_WIDTH
local courseReliefAt = course.courseReliefAt
local clamp = js.clamp
local isFinite = js.isFinite
local abs, sin = math.abs, math.sin

local function finiteOr(value: any, fallback: number?): number
	return if isFinite(value) then value else (fallback or 0)
end

local function smoothstep(value: number): number
	local t = clamp(value, 0, 1)
	return t * t * (3 - 2 * t)
end

terrain3d.SIDE_HIT_FIRST_LIP = 90
terrain3d.SIDE_HIT_SPACING = 82
local SIDE_HIT_FIRST_LIP = terrain3d.SIDE_HIT_FIRST_LIP
local SIDE_HIT_SPACING = terrain3d.SIDE_HIT_SPACING
local SIDE_HIT_APPROACH = 28
local SIDE_HIT_RUNOUT = 30
local SIDE_HIT_HALF_WIDTH = 3.6
-- Far enough in from the edge line that the whole bank sits on the run.
local SIDE_HIT_EDGE_INSET = 4

-- The last few side hits asked for, oldest first.
local CACHE_SIZE = 32
local sideHitFeatureCache = {}
local sideHitFeatureOrder = {}

function terrain3d.sideHitFeatureAt(index: any)
	local id = math.max(0, math.floor(finiteOr(index)))
	local cached = sideHitFeatureCache[id]
	if cached then
		return cached
	end
	local lip = SIDE_HIT_FIRST_LIP + id * SIDE_HIT_SPACING
	local side = if id % 2 == 0 then -1 else 1
	local feature = table.freeze({
		id = id,
		lip = lip,
		start = lip - SIDE_HIT_APPROACH,
		landingEnd = lip + SIDE_HIT_RUNOUT,
		centerX = side * (COURSE_HALF_WIDTH - SIDE_HIT_EDGE_INSET + sin(id * 1.7) * 0.25),
		side = side,
		height = 1.2 + sin(id * 1.7) * 0.14,
	})
	sideHitFeatureCache[id] = feature
	table.insert(sideHitFeatureOrder, id)
	if #sideHitFeatureOrder > CACHE_SIZE then
		sideHitFeatureCache[table.remove(sideHitFeatureOrder, 1) :: number] = nil
	end
	return feature
end
local sideHitFeatureAt = terrain3d.sideHitFeatureAt

function terrain3d.sideHitFeatureNear(downhill: any, across: any, range: number?)
	if across == nil then
		across = 0
	end
	local reach = if range == nil then 0 else range
	if not isFinite(downhill) or not isFinite(across) or downhill < 0 then
		return nil
	end
	local index = math.max(0, js.round((downhill - SIDE_HIT_FIRST_LIP) / SIDE_HIT_SPACING))
	local feature = sideHitFeatureAt(index)
	if abs(downhill - feature.lip) <= reach and abs(across - feature.centerX) <= 2.4 then
		return feature
	end
	return nil
end

function terrain3d.sideHitLipDistance(across: number, downhill: number): number
	local feature = terrain3d.sideHitFeatureNear(downhill, across, 12)
	return if feature and downhill <= feature.lip then feature.lip - downhill else math.huge
end

function terrain3d.sideHitReliefAt(across: any, downhill: any): number
	if not isFinite(across) or not isFinite(downhill) then
		return 0
	end
	local index = math.max(0, math.floor((downhill - SIDE_HIT_FIRST_LIP + SIDE_HIT_APPROACH) / SIDE_HIT_SPACING))
	local feature = sideHitFeatureAt(index)
	local along = downhill - feature.lip
	local lateral = abs(across - feature.centerX)
	if along < -SIDE_HIT_APPROACH or along >= SIDE_HIT_RUNOUT or lateral >= SIDE_HIT_HALF_WIDTH then
		return 0
	end
	local width = 1 - smoothstep((lateral - 0.9) / (SIDE_HIT_HALF_WIDTH - 0.9))
	local relief
	if along < 0 then
		relief = feature.height * ((along + SIDE_HIT_APPROACH) / SIDE_HIT_APPROACH) ^ 2.35
	elseif along < 6 then
		relief = feature.height + (-0.35 - feature.height) * smoothstep(along / 6)
	elseif along < 18 then
		relief = -0.35
	else
		relief = -0.35 * (1 - smoothstep((along - 18) / 12))
	end
	return relief * width
end
local sideHitReliefAt = terrain3d.sideHitReliefAt

local function sideHitPackedSnowWeight(across: number, downhill: number): number
	local index = math.max(0,
		math.floor((downhill - SIDE_HIT_FIRST_LIP + SIDE_HIT_APPROACH + 3) / SIDE_HIT_SPACING))
	local feature = sideHitFeatureAt(index)
	local lateral = abs(across - feature.centerX)
	if lateral >= SIDE_HIT_HALF_WIDTH then
		return 0
	end
	local along = downhill - feature.lip
	return (1 - smoothstep((lateral - 0.9) / (SIDE_HIT_HALF_WIDTH - 0.9)))
		* smoothstep((along + SIDE_HIT_APPROACH + 3) / 4)
		* (1 - smoothstep((along - SIDE_HIT_RUNOUT + 5) / 8))
end

-- Local snow displacement: a packed trough with a slight displaced berm.
function terrain3d.snowRutProfile(acrossOffset: number, downhillOffset: number, halfWidth: any, depth: any): number
	local width = math.max(0.05, finiteOr(halfWidth, 0.5))
	local amount = math.max(0, finiteOr(depth, 0))
	local distance = js.hypot(acrossOffset, downhillOffset * 0.55)
	local core = width * 0.85
	local outer = width * 1.8
	if distance <= core then
		return -amount * (1 - (distance / core) ^ 2)
	end
	if distance >= outer then
		return 0
	end
	return amount * 0.22 * sin(math.pi * (distance - core) / (outer - core))
end

-- World-space snow height without the small side hit banks.
local function baseSnowSurfaceHeight(x: number, d: number, surface: string): number
	local grade = baseSlopeHeightAt(d)
	local shoulder = math.max(0, abs(x) - COURSE_HALF_WIDTH)
	local bank = shoulder ^ 1.8 * 0.021 + sin(d * 0.065 + x * 0.12) * shoulder * 0.025
	local broadRoll = sin(d * 0.075 + x * 0.095) * 0.22 + sin(d * 0.19 - x * 0.16) * 0.085
	local localSnow = sampleSnowTerrain({ across = x, downhill = d }, surface).height

	return grade + courseReliefAt(d) * 0.48 + bank + broadRoll + localSnow
end

-- Side hits share the same collision and rendering surface.
-- (This is the browser's snowSurfaceHeight, whole: the mountain with nothing stood on it.)
function terrain3d.bareSnowHeight(across: any, downhill: any, surface: string?): number
	local snow = if surface == nil then "powder" else surface
	local x = finiteOr(across)
	local d = finiteOr(downhill)
	local packed = sideHitPackedSnowWeight(x, d)
	local snowDifference = if packed > 0
		then (sampleSnowTerrain({ across = x, downhill = d }, "groomed").height
			- sampleSnowTerrain({ across = x, downhill = d }, snow).height) * packed
		else 0
	return baseSnowSurfaceHeight(x, d, snow) + snowDifference + sideHitReliefAt(x, d)
end
local bareSnowHeight = terrain3d.bareSnowHeight

-- (Roblox only: the browser's mountain has nothing stood on it.) What stands on the
-- snow, if anything does: a function that answers the height of the surface at a
-- place, in the snow's stead. Nothing stands until `terrain3d.cover` is given one
-- (shared/mountain/park gives its own when a park is installed), and `nil` takes
-- it away again.
local covering: ((any, any) -> number)? = nil

function terrain3d.cover(height: ((any, any) -> number)?)
	covering = height
end

-- The height of whatever is ridden at a place: the snow, or what stands on it.
function terrain3d.snowSurfaceHeight(across: any, downhill: any, surface: string?): number
	if covering then
		return covering(across, downhill)
	end
	return bareSnowHeight(across, downhill, surface)
end
local snowSurfaceHeight = terrain3d.snowSurfaceHeight

-- Normal in the JavaScript scene's coordinates, where downhill is negative Z.
function terrain3d.snowSurfaceNormal(across: number, downhill: number, surface: string?)
	local spacing = 0.25
	local dx = (snowSurfaceHeight(across + spacing, downhill, surface)
		- snowSurfaceHeight(across - spacing, downhill, surface)) / (spacing * 2)
	local dz = (snowSurfaceHeight(across, downhill - spacing, surface)
		- snowSurfaceHeight(across, downhill + spacing, surface)) / (spacing * 2)
	local length = js.hypot(dx, 1, dz)

	return table.freeze({ x = -dx / length, y = 1 / length, z = -dz / length })
end

return terrain3d
