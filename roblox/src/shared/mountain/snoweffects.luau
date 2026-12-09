-- Port of src/mountain/snow-effects.js: the snow a board throws and the trench it
-- leaves. Nothing here draws anything.
--
-- The browser's own puffs (sprayParticle, createSprayCloud) and the trench's
-- cross-section (trailSection) are not ported: Roblox's particle emitters and
-- parts do that work, from the numbers these rules give.

local js = require(script.Parent.Parent.js)

local snoweffects = {}

snoweffects.BOARD = table.freeze({ length = 1.94, width = 0.4 })
local BOARD = snoweffects.BOARD

local clamp = js.clamp
local isFinite = js.isFinite
local truthy = js.truthy
local sign = js.sign
local hypot = js.hypot
local abs, sin, cos = math.abs, math.sin, math.cos

local function finiteOr(value: any, fallback: any?): any
	if isFinite(value) then
		return value
	end
	if fallback == nil then
		return 0
	end
	return fallback
end

-- What each kind of snow does when a board scrapes it: how much comes up, how
-- long it hangs in the air, how high it is thrown and how big each puff is.
local SNOW = table.freeze({
	powder = table.freeze({ amount = 1, hang = 1, lift = 1, grain = 1 }),
	chop = table.freeze({ amount = 0.75, hang = 0.8, lift = 0.9, grain = 0.9 }),
	slush = table.freeze({ amount = 0.6, hang = 0.45, lift = 0.6, grain = 1.1 }),
	groomed = table.freeze({ amount = 0.32, hang = 0.4, lift = 0.5, grain = 0.55 }),
	ice = table.freeze({ amount = 0.05, hang = 0.2, lift = 0.3, grain = 0.3 }),
	rail = table.freeze({ amount = 0, hang = 0, lift = 0, grain = 0 }),
})

-- Sideways speed, m/s, below which the base is not scraping anything loose, and
-- the further speed over which the spray builds to its fullest.
local SCRAPE_FROM = 0.8
local SCRAPE_SPAN = 9
local SKID_PUFFS = 320
local TAIL_PUFFS = 150

-- How the board is moving over the snow, split into running `along` its length
-- (positive nose-first) and sliding `sideways` across it (positive toward the
-- toe edge), in m/s. `nose` and `toe` are those two directions as
-- { across, downhill }.
function snoweffects.boardSlip(state: any, boardYaw: any)
	state = state or {}
	local heading = finiteOr(state.heading)
	local yaw = finiteOr(boardYaw, finiteOr(state.boardYaw, heading))
	local speed = finiteOr(state.speed)
	local velocity = state.velocity
	local across = finiteOr(velocity and velocity.across, sin(heading) * speed)
	local downhill = finiteOr(velocity and velocity.downhill, cos(heading) * speed)
	local nose = table.freeze({ sin(yaw), cos(yaw) })
	local toe = table.freeze({ cos(yaw), -sin(yaw) })
	return table.freeze({
		along = across * nose[1] + downhill * nose[2],
		sideways = across * toe[1] + downhill * toe[2],
		nose = nose,
		toe = toe,
	})
end

local NO_SPRAY = table.freeze({ rate = 0, tailRate = 0, edge = 1, way = 1, tailEnd = 1, lift = 0,
	throwSpeed = 0, carry = 0, life = 0, size = 0, along = 0, nose = table.freeze({ 0, 1 }),
	toe = table.freeze({ 1, 0 }) })

-- The snow a board is throwing this instant. A base sliding sideways scrapes
-- snow off along the edge that is dug in (`edge`: 1 toe, -1 heel) and pushes it
-- the way it is sliding (`way`), `rate` puffs a second at `throwSpeed` m/s along
-- the snow and `lift` m/s upward. A board carving cleanly on its edge throws
-- `tailRate` puffs a second off its trailing end (`tailEnd`: the local z of it)
-- instead. Running flat and true it throws nothing.
function snoweffects.skidSpray(state: any, pose: any)
	state = state or {}
	pose = pose or {}
	local snow = SNOW[state.surface] or SNOW.groomed
	if finiteOr(state.air) > 0.08 or truthy(state.crashed) or snow.amount <= 0 then
		return NO_SPRAY
	end
	local slip = snoweffects.boardSlip(state, pose.boardYaw)
	local roll = finiteOr(pose.boardRoll)
	-- An edge that is washing out lets the board drift out of its turn, away from
	-- that edge, even while it still points the way it is going.
	local washing = if abs(roll) > 0.06
		then -sign(roll) * clamp(finiteOr(state.skid), 0, 1) * abs(slip.along) * 0.3
		else 0
	local sideways = slip.sideways + washing
	local sliding = abs(sideways)
	local scrape = clamp((sliding - SCRAPE_FROM) / SCRAPE_SPAN, 0, 1)
	-- A base cannot slide sideways dead flat, or its leading edge would catch: the
	-- harder it skids, the more it must be riding the edge it drags behind it.
	local onEdge = clamp(math.max(abs(roll), scrape * 0.5) / 0.9, 0, 1)
	-- Math.sign(sideways) || 1
	local way = sign(sideways)
	if way ~= 1 and way ~= -1 then
		way = 1
	end
	-- The edge in the snow; with the board flat, the one it is dragging behind it.
	local edge = if abs(roll) > 0.06 then sign(roll) else -way
	-- A clean carve: hard on the edge, moving fast, hardly sliding.
	local carve = clamp((abs(roll) - 0.25) / 0.6, 0, 1)
		* clamp((abs(slip.along) - 8) / 18, 0, 1) * (1 - scrape)
	return table.freeze({
		rate = SKID_PUFFS * snow.amount * scrape * (0.45 + onEdge * 0.55),
		tailRate = TAIL_PUFFS * snow.amount * carve,
		edge = edge,
		way = way,
		-- The nose is the board's local -z end; whichever end trails is the tail.
		tailEnd = if slip.along < 0 then -1 else 1,
		-- More edge turns more of the slide upward; a faster slide throws harder. A
		-- board carving at speed throws with its speed along the edge as well.
		lift = (sliding * (0.06 + onEdge * 0.2) + scrape * 0.5 + abs(slip.along)
			* clamp(abs(roll) / 0.9, 0, 1) * 0.1 * (carve + math.min(1, abs(washing) / 3)))
			* snow.lift,
		throwSpeed = sliding * (0.35 + onEdge * 0.25),
		-- Snow scraped by a board running along its length is carried along with it
		-- for a moment; snow pushed by a board sliding sideways is not.
		carry = 0.06 + 0.34 * clamp(abs(washing) / math.max(sliding, 0.01), 0, 1),
		life = 0.3 + snow.hang * 0.8,
		size = 0.08 + snow.grain * 0.26,
		along = slip.along,
		nose = slip.nose,
		toe = slip.toe,
	})
end

-- Half the width of snow a board sweeps as it moves: half its own width running
-- true, half its length sliding fully sideways. Angles are the board's yaw and
-- the yaw of the way it is actually travelling.
function snoweffects.sweptHalfWidth(boardYaw: any, travelYaw: any): number
	local off = finiteOr(boardYaw) - finiteOr(travelYaw)
	return (BOARD.width * abs(cos(off)) + BOARD.length * abs(sin(off))) / 2
end

-- How deep a trench each snow keeps, as a share of powder's.
local TRENCH = table.freeze({ powder = 1, chop = 0.7, slush = 0.55, groomed = 0.3, ice = 0.05, rail = 0 })

-- Where the board has been. Each point is the middle of the board on the snow,
-- with the `halfWidth` it swept there, how `deep` that snow holds a trench, and
-- `starts` set on the first point of each stretch: a jump leaves a gap, and the
-- trench begins again where the board comes back down.
function snoweffects.createSnowTrail(options: { reach: number?, spacing: number? }?)
	local reach = if options and options.reach ~= nil then options.reach else 150
	local spacing = if options and options.spacing ~= nil then options.spacing else 0.3
	local points = {}
	local lifted = true
	local lastDownhill = -math.huge
	local self = {}

	function self.points()
		return points
	end

	function self.reset()
		points = {}
		lifted = true
		lastDownhill = -math.huge
	end

	function self.update(state: any, boardYaw: any)
		state = state or {}
		local position = state.position
		local across = finiteOr(position and position.across)
		local downhill = finiteOr(position and position.downhill)
		-- A new run starts back up the hill: the old trench is gone.
		if downhill < lastDownhill - 5 then
			points = {}
		end
		lastDownhill = downhill
		if finiteOr(state.air) > 0.05 or truthy(state.crashed) then
			lifted = true
			return
		end
		local last = points[#points]
		if last and not lifted and hypot(across - last.across, downhill - last.downhill) < spacing then
			return
		end
		local heading = finiteOr(state.heading)
		local speed = finiteOr(state.speed)
		local velocity = state.velocity
		local travel = math.atan2(finiteOr(velocity and velocity.across, sin(heading) * speed),
			finiteOr(velocity and velocity.downhill, cos(heading) * speed))
		table.insert(points, table.freeze({
			across = across,
			downhill = downhill,
			halfWidth = snoweffects.sweptHalfWidth(finiteOr(boardYaw, finiteOr(state.boardYaw, heading)), travel),
			deep = TRENCH[state.surface] or 0.3,
			starts = lifted or not last,
		}))
		lifted = false
		local stale = 0
		while stale < #points and points[stale + 1].downhill < downhill - reach do
			stale += 1
		end
		if stale > 0 then
			points = table.move(points, stale + 1, #points, 1, {})
		end
	end

	return table.freeze(self)
end

-- Height inside one cell of the snow mesh, exactly as it is drawn. The corners
-- are `near` and `far` rows by `left` and `right` columns; `across` and `along`
-- are 0..1 across the cell. The mesh splits each cell along the diagonal from
-- near-right to far-left, so that is where the two flat halves meet.
function snoweffects.drawnCellHeight(nearLeft: number, nearRight: number, farLeft: number, farRight: number,
	across: number, along: number): number
	local u = clamp(across, 0, 1)
	local v = clamp(along, 0, 1)
	return if u + v <= 1
		then nearLeft + (nearRight - nearLeft) * u + (farLeft - nearLeft) * v
		else farRight + (farLeft - farRight) * (1 - u) + (nearRight - farRight) * (1 - v)
end

return snoweffects
