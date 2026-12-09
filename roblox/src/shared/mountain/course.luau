-- Port of src/mountain/course.js. The canvas projection helpers are not ported:
-- Roblox draws the hill in 3D.

local js = require(script.Parent.Parent.js)

local course = {}

course.CHUNK_LENGTH = 36
-- Metres from the centre line to each marked edge of the run.
course.COURSE_HALF_WIDTH = 24
course.MAX_SCENERY_TIER = 3

local CHUNK_LENGTH = course.CHUNK_LENGTH
local COURSE_HALF_WIDTH = course.COURSE_HALF_WIDTH

local BIOMES = { "summit", "forest", "rocky", "glow" }
local BASE_COUNT = { summit = 7, forest = 15, rocky = 10, glow = 9 }
local ROCK_CHANCE = { summit = 0.46, forest = 0.1, rocky = 0.68, glow = 0.22 }

local TWO_32 = 4294967296

-- JavaScript's `value | 0`, kept as the same 32 bits read unsigned.
local function toUint32(value: number): number
	if not js.isFinite(value) then
		return 0
	end
	local whole = if value >= 0 then math.floor(value) else math.ceil(value)
	return whole % TWO_32
end

-- Math.imul: the low 32 bits of a product. Split in halves so no step passes 2^53.
local function imul(a: number, b: number): number
	local aHigh, aLow = bit32.rshift(a, 16), bit32.band(a, 0xFFFF)
	local bHigh, bLow = bit32.rshift(b, 16), bit32.band(b, 0xFFFF)
	return (aLow * bLow + ((aHigh * bLow + aLow * bHigh) % 65536) * 65536) % TWO_32
end

local function hash(value: number): number
	local bits = toUint32(value)
	bits = imul(bit32.bxor(bits, bit32.rshift(bits, 16)), 0x7feb352d)
	bits = imul(bit32.bxor(bits, bit32.rshift(bits, 15)), 0x846ca68b)
	return bit32.bxor(bits, bit32.rshift(bits, 16))
end

local function randomAt(seed: number, chunk: number, slot: number, channel: number): number
	return hash(bit32.bxor(toUint32(seed), imul(toUint32(chunk + 1), 0x9e3779b1),
		imul(toUint32(slot + 1), 0x85ebca6b), toUint32(channel))) / TWO_32
end

local function distanceFrom(value: any): number
	return math.max(0, js.finiteOr(value, 0))
end

-- The course bends ahead of the rider; its center remains at zero at the board.
function course.courseBendAt(distance: number): number
	local safeDistance = distanceFrom(distance)
	return math.sin(safeDistance * 0.035 - 0.5) * 2.8 + math.sin(safeDistance * 0.082 + 0.7)
end

-- Smooth centerline in world space.
function course.courseCenterAt(distance: number): number
	return course.courseBendAt(distance)
end

function course.courseWidthFactor(travel: number, ahead: number): number
	local distance = distanceFrom(travel)
	local z = distanceFrom(ahead)
	return 1 + 0.07 * (math.sin((distance + z) * 0.046 + 0.3) - math.sin(distance * 0.046 + 0.3))
end

function course.courseReliefAt(distance: number): number
	local along = distanceFrom(distance)
	return math.sin(along * 0.11) * 0.45 + math.sin(along * 0.38) * 0.18
end

-- Roadside scenery gets denser further down the run.
function course.sceneryTier(distance: number): number
	return math.min(course.MAX_SCENERY_TIER, math.floor(distanceFrom(distance) / (CHUNK_LENGTH * 2)))
end

function course.biomeAt(distance: number): string
	local chunk = math.floor(distanceFrom(distance) / CHUNK_LENGTH)
	return BIOMES[math.floor(chunk / 4) % #BIOMES + 1]
end

-- Stable world-space props for one course section. The white slope stays empty.
function course.createSlopeChunk(index: number, options: { halfWidth: number?, seed: number? }?)
	local halfWidth = if options and options.halfWidth ~= nil then options.halfWidth else COURSE_HALF_WIDTH
	local seed = if options and options.seed ~= nil then options.seed else 1
	if not js.isFinite(index) or math.floor(index) ~= index or index < 0 then
		error("Chunk index must be a non-negative integer", 2)
	end
	if not js.isFinite(halfWidth) or halfWidth <= 0 then
		error("Slope half-width must be positive and finite", 2)
	end

	local tier = course.sceneryTier(index * CHUNK_LENGTH)
	local biome = course.biomeAt(index * CHUNK_LENGTH)
	local count = BASE_COUNT[biome] + tier * 2
	local rockChance = ROCK_CHANCE[biome]
	local section = CHUNK_LENGTH / count
	local scenery = table.create(count)
	for slot = 0, count - 1 do
		local side = if randomAt(seed, index, slot, 4) < 0.5 then -1 else 1
		local z = index * CHUNK_LENGTH + (slot + 0.3 + randomAt(seed, index, slot, 0) * 0.4) * section
		local clearance = 2.2 + randomAt(seed, index, slot, 1) * 17
		scenery[slot + 1] = table.freeze({
			kind = if randomAt(seed, index, slot, 2) < rockChance then "rock" else "pine",
			size = 0.72 + randomAt(seed, index, slot, 3) * 0.75,
			x = side * (halfWidth + clearance),
			z = z,
		})
	end

	return table.freeze({ biome = biome, index = index, tier = tier, scenery = table.freeze(scenery) })
end

-- The last few sections asked for, oldest first, so a frame does not rebuild them.
local CACHE_SIZE = 32
local visibleChunkCache = {}
local visibleChunkOrder = {}

local function cachedSlopeChunk(index: number, options)
	local key = string.format("%d:%s:%s", index,
		tostring(if options.halfWidth ~= nil then options.halfWidth else COURSE_HALF_WIDTH),
		tostring(if options.seed ~= nil then options.seed else 1))
	local chunk = visibleChunkCache[key]
	if not chunk then
		chunk = course.createSlopeChunk(index, options)
		visibleChunkCache[key] = chunk
		table.insert(visibleChunkOrder, key)
		if #visibleChunkOrder > CACHE_SIZE then
			visibleChunkCache[table.remove(visibleChunkOrder, 1) :: string] = nil
		end
	end
	return chunk
end

function course.visibleSlopeChunks(distance: number, viewDistance: number, options: { halfWidth: number?, seed: number? }?)
	if not js.isFinite(viewDistance) or viewDistance < 0 then
		error("View distance must be non-negative and finite", 2)
	end

	local startDistance = distanceFrom(distance)
	local first = math.floor(startDistance / CHUNK_LENGTH)
	local last = math.floor((startDistance + viewDistance) / CHUNK_LENGTH)
	local chunks = table.create(last - first + 1)
	for index = first, last do
		table.insert(chunks, cachedSlopeChunk(index, options or {}))
	end
	return chunks
end

return course
