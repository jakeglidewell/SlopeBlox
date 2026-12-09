-- The park: what stands on the mountain to be ridden. Boxes and rails to slide,
-- kickers and hips to fly from, balls to bonk and walls to ride up, set out in
-- three lanes down the hill. New for Roblox: the browser's mountain has none.
--
-- Nothing here comes from chance. Where a feature stands and the shape of its
-- surface follow from how far down the hill it is and nothing else, so every
-- rider's device and the server work out the same park for themselves.
--
-- A feature's surface is made of pieces, each a height over a patch of the hill:
--   a sheet  corners in a grid with flat triangles between them (shaped snow)
--   a slab   a flat deck (the top of a box, a rail)
--   a dome   the top of a ball
-- With a park standing, the height of what is ridden at a place is the higher of
-- the hill's own snow and any piece over it. So a piece that dips under the snow
-- is buried there, and every edge of a feature is either buried or a drop.
--
-- No park stands until `park.install()`: until then the mountain is exactly the
-- browser's, and `park.step` is exactly the rules' own step.

local js = require(script.Parent.Parent.js)
local physics = require(script.Parent.Parent.rider.physics)
local tricks = require(script.Parent.Parent.rider.tricks)
local legsRules = require(script.Parent.Parent.rider.legs)
local terrain3d = require(script.Parent.terrain3d)

local park = {}

local bareSnowHeight = terrain3d.bareSnowHeight
local isFinite = js.isFinite
local floor, max, min, abs, sqrt = math.floor, math.max, math.min, math.abs, math.sqrt

-- The snow the hill is ridden on (client/main gives the ride the same).
park.SNOW = "powder"
-- Where the first stretch of park starts, in metres down the hill: the top is clean.
park.FIRST = 60
-- A stretch of park is as long as the hill's own long wave (its slope swings as
-- sin(0.024 d) in the rules' baseSlopeHeightAt), so the same feature always meets
-- the same part of the wave: a jump flies as far in every stretch.
park.BLOCK = 2 * math.pi / 0.024
-- The lanes features stand in, in metres across the run. They keep clear of the
-- side hits at its edges.
park.LANES = table.freeze({ -10, 0, 10 })
-- How far under the smooth hill a feature's buried edges go, in metres. Powder
-- stands as much as a third of a metre off the smooth hill either way.
park.BURIED = -0.8
-- A drop is a strip this many metres long with the fall in it: a cliff, nearly.
local CLIFF = 0.04
-- A lip is told to the rules from this far out, as a side hit's is (terrain3d).
local LIP_REACH = 12

-- Every feature's measure, in metres.
park.SIZES = table.freeze({
	-- A jump is three things: a takeoff, the snow of the gap, and a landing. The
	-- takeoff curves up out of the hill to a lip `lip` high that sends a rider up at
	-- `up` m/s at the speed it is built for (`designSpeed`), whatever the hill does there, then
	-- falls away behind at `back`. At least `gap` metres of snow on, the landing's
	-- face climbs at `face` to a flat top `top` long (its knuckle), as high as a
	-- flight at `speed` m/s clears by `clear` metres `knuckle` of the way to where it
	-- comes down, and then falls as that flight does (see `landing`). `half` is half
	-- the width ridden, `skirt` the bank at each side.
	kicker = table.freeze({
		lip = 3, up = 3.4, back = 1.2, gap = 4, face = 1, top = 2, knuckle = 0.45, clear = 1.4,
		half = 3, skirt = 2.5, speed = 17,
	}),
	-- A hip: a jump at the edge of the run, ridden out toward the edge at `angle`
	-- (radians off straight down the hill), so a rider flies out over the edge line
	-- as if off the side of the mountain, and comes down on a landing that reaches
	-- `outer` metres from the middle of the run (it ends at 24). Its lip is `edge`
	-- metres out, square to that way.
	hip = table.freeze({
		lip = 2.2, up = 2.3, back = 1.2, gap = 3, face = 1, top = 2, knuckle = 0.45, clear = 1.1,
		half = 3, skirt = 2, angle = 0.12, edge = 18, outer = 22.5, speed = 15,
	}),
	-- A box and a rail: a deck `top` over the hill at each end (more where the snow
	-- under it would otherwise reach within `clear` of it), `half` its half width,
	-- and a ride-on of snow `ramp` long and `rampHalf` wide each side of the middle.
	box = table.freeze({ length = 18, half = 1.3, top = 0.5, clear = 0.12, ramp = 10, rampHalf = 1.9, skirt = 0.8 }),
	rail = table.freeze({ length = 18, half = 0.35, top = 0.5, clear = 0.12, ramp = 10, rampHalf = 1.2, skirt = 0.8 }),
	-- A ball, its middle `sunk` under the hill.
	ball = table.freeze({ radius = 1.5, sunk = 0.6 }),
	-- A wall at the run's edge: a face from its `foot` (buried) up to its `crest`
	-- (metres across from the middle of the run, `rise` over the hill), `length`
	-- long, behind a way up `entry` long that climbs as `way` says (how far along,
	-- and what share of the wall's height by then). A corner every `rows` metres.
	wall = table.freeze({
		length = 24, foot = 20.6, crest = 23.4, rise = 3.6, entry = 32, rows = 4,
		way = table.freeze({ { 0, 0 }, { 12, 0.2 }, { 24, 0.75 }, { 32, 1 } }),
	}),
})
local SIZES = park.SIZES

-- Where each row of features stands in a stretch of park, in metres from its start
-- (a box or rail by where its deck starts, a ball by its middle, a jump by its
-- lip). A jump's place on the hill's wave is what decides how far it flies:
-- these were found by riding them.
local ROWS = table.freeze({ jibs1 = 30, ball = 70, jibs2 = 105, hip = 150, kicker = 178 })
-- A wall stands on whichever edge has no side hit beside it: the first place that
-- is free, trying from `first` metres into the stretch every `shift` metres,
-- with `margin` metres clear at each end.
local WALL = table.freeze({ first = 34, shift = 6, tries = 30, margin = 2 })
-- Where a hip may stand in its stretch: from `first` metres in to its end, its lip
-- tried every `shift` metres either way of its row, `margin` metres clear of
-- everything along the hill (and of side hits), and touching nothing across it.
local HIP = table.freeze({ first = 20, margin = 1.5, shift = 4, tries = 60 })

-- How a rail and a box hold a rider (see `park.step`).
park.GUIDE = table.freeze({
	-- A rider is on a rail only with the board this flat: an edge set deeper than this
	-- and they are on the snow's rules again, and slip off its side. (The rules
	-- crash a rider who sets an edge of 0.22 on a rail; at this, in steps of 1/120 s,
	-- a rider is off the rail before their edge gets there.)
	railEdge = 0.12,
	-- A rail draws a rider to its line: metres a second sideways for each metre they
	-- are off it, and how fast (a second) their sideways pace is brought to that.
	pull = 6, grip = 8,
	-- A box only straightens them: how fast (a second) sideways drift is taken off.
	box = 3,
})
local GUIDE = park.GUIDE

-- The smooth hill: the snow without its powder's ripple. Features are measured from it.
local function ground(across: number, downhill: number): number
	return bareSnowHeight(across, downhill, "rail")
end

local function powder(across: number, downhill: number): number
	return bareSnowHeight(across, downhill, park.SNOW)
end

-- A sheet. Its corners stand `us` metres across from `middle` and `ws` metres down
-- the hill from `at`, `heights[row][column]` high; `skew` leans its rows, so that a
-- corner `u` across stands `skew * u` further down the hill.
local function sheet(middle: number, at: number, us: { number }, ws: { number }, heights: { { number } }, skew: number)
	local reach = abs(skew) * max(-us[1], us[#us])
	return table.freeze({
		kind = "sheet", middle = middle, at = at, us = us, ws = ws, heights = heights, skew = skew,
		left = middle + us[1], right = middle + us[#us], from = at + ws[1] - reach, to = at + ws[#ws] + reach,
	})
end

-- Each square of a sheet is two flat triangles. Left of the sheet's middle they are
-- cut the other way, so a sheet that is the same either side rides the same.
local function sheetHeight(piece, across: number, downhill: number): number
	local u = across - piece.middle
	local w = downhill - piece.at - piece.skew * u
	local us, ws = piece.us, piece.ws
	local columns, rows = #us, #ws
	if u < us[1] or u > us[columns] or w < ws[1] or w > ws[rows] then
		return -math.huge
	end
	local i = 1
	while i < columns - 1 and u >= us[i + 1] do
		i += 1
	end
	local j = 1
	while j < rows - 1 and w >= ws[j + 1] do
		j += 1
	end
	local a = (u - us[i]) / (us[i + 1] - us[i])
	local t = (w - ws[j]) / (ws[j + 1] - ws[j])
	local near, far = piece.heights[j], piece.heights[j + 1]
	local z00, z10, z01, z11 = near[i], near[i + 1], far[i], far[i + 1]
	if us[i] + us[i + 1] < 0 then
		a = 1 - a
		z00, z10, z01, z11 = z10, z00, z11, z01
	end
	if a + t <= 1 then
		return z00 + (z10 - z00) * a + (z01 - z00) * t
	end
	return z11 + (z01 - z11) * (1 - a) + (z10 - z11) * (1 - t)
end

local function slabHeight(piece, across: number, downhill: number): number
	if across < piece.left or across > piece.right or downhill < piece.from or downhill > piece.to then
		return -math.huge
	end
	return piece.near + (piece.far - piece.near) * (downhill - piece.from) / (piece.to - piece.from)
end

local function domeHeight(piece, across: number, downhill: number): number
	local out = (across - piece.across) ^ 2 + (downhill - piece.downhill) ^ 2
	local radius = piece.radius
	if out >= radius * radius then
		return -math.huge
	end
	return piece.centre + sqrt(radius * radius - out)
end

local function pieceHeight(piece, across: number, downhill: number): number
	if piece.kind == "sheet" then
		return sheetHeight(piece, across, downhill)
	elseif piece.kind == "slab" then
		return slabHeight(piece, across, downhill)
	end
	return domeHeight(piece, across, downhill)
end

-- A feature, with the patch of hill its pieces cover between them.
local function feature(given)
	local left, right, from, to = math.huge, -math.huge, math.huge, -math.huge
	for _, piece in given.pieces do
		left, right = min(left, piece.left), max(right, piece.right)
		from, to = min(from, piece.from), max(to, piece.to)
	end
	given.left, given.right, given.from, given.to = left, right, from, to
	return given
end

-- A row of a jump's sheet: buried at each side, `top` over the hill between
-- (`low`, if given, on the side `fall` points to instead).
local function across4(middle: number, at: number, skew: number, us: { number }, w: number, top: number, low: number?, fall: number?)
	local line = table.create(4)
	for column, u in us do
		local over = if column == 1 or column == 4 then park.BURIED
			elseif low and ((fall :: number) > 0) == (column == 3) then low
			else top
		line[column] = ground(middle + u, at + w + skew * u) + over
	end
	return line
end

-- A jump's takeoff and landing, as two sheets. The takeoff curves up out of the
-- hill (its height over it going as the square of the way along) to the lip, so
-- the snow leaves the hill smoothly and meets the lip at the slope that sends a
-- rider up at `S.up` m/s at `speed`; behind the lip it falls at `S.back` under the snow.
-- A rider leaving the lip at `along` m/s down the hill then flies `flight(x)` high
-- `x` metres on. They come down at the sweet spot, where that flight has come down
-- to `SWEET` of the lip's height over the hill; the landing meets the flight there,
-- `CLEAR` metres under it before, less and less from its knuckle on. Past the
-- sweet spot it falls as the flight does, easing over `EASE` metres to `RUNOUT`
-- a metre steeper than the hill, until it is under the snow: a rider who flies
-- further comes down on a slope still. Before its knuckle, a flat top and a face
-- down to the snow of the gap.
local GRAVITY = 9.81
local CLEAR = 0.6
local SWEET = 0.35
local RUNWAY = 10
local HIGHEST = 0.8
local ROW = 2
local LONGEST = 90
local EASE = 12
local RUNOUT = 0.12
local TURNS = 12
local function slopeAt(across: number, downhill: number): number
	return (ground(across, downhill + 1) - ground(across, downhill - 1)) / 2
end

-- The takeoff's rows: `{ x, height over the hill }`, and how far back it starts.
local function takeoff(S, across: number, lip: number, speed: number)
	local fall = math.max(S.up / speed - slopeAt(across, lip), 0.25)
	local length = 2 * S.lip / fall
	local rows = { { -length - 1, park.BURIED } }
	for step = 1, TURNS do
		local x = -length + length * step / TURNS
		table.insert(rows, { x, S.lip * ((x + length) / length) ^ 2 })
	end
	table.insert(rows, { (S.lip - park.BURIED) / S.back, park.BURIED })
	-- (Left along the last row: straight, as the snow between two rows is.)
	local last, before = rows[#rows - 1], rows[#rows - 2]
	local leaves = (ground(across, lip + last[1]) + last[2] - ground(across, lip + before[1]) - before[2]) / (last[1] - before[1])
	return rows, length, leaves
end

-- The landing's rows down to under the snow (`us` its columns, the outer two
-- buried), and its sweet spot and knuckle, in metres past the lip.
local function landing(S, middle: number, at: number, us: { number }, rise: number, along: number, behind: number)
	local lipTop = ground(middle, at) + S.lip
	local function flight(x: number): number
		return lipTop + rise * x - 0.5 * GRAVITY * x * x / (along * along)
	end
	local function over(x: number): number
		return flight(x) - ground(middle, at + x)
	end
	-- How far a landing met at `x` falls on past it before it is under the snow.
	local function runout(x: number): number
		local fall = (flight(x + 0.1) - flight(x)) / 0.1
		local top, along = flight(x), x
		while along < x + LONGEST do
			local hill = (ground(middle, at + along + ROW) - ground(middle, at + along)) / ROW
			local eased = math.min((along - x) / EASE, 1)
			top += (fall + (hill - RUNOUT - fall) * eased) * ROW
			along += ROW
			if top <= ground(middle, at + along) + park.BURIED then
				break
			end
		end
		return along - x
	end
	-- (Past the top of the flight, as far down it as leaves `RUNWAY` metres of
	-- landing on past, and no lower than `SWEET` of the lip's height nor higher
	-- than `HIGHEST`.)
	local sweet = math.max(rise * along * along / GRAVITY, 1)
	while sweet < LONGEST and over(sweet + 0.5) > SWEET * S.lip
		and (runout(sweet + 0.5) >= RUNWAY or over(sweet) > HIGHEST * S.lip) do
		sweet += 0.5
	end
	local knuckle = sweet * S.knuckle
	local high = math.clamp(over(knuckle) - S.clear, 0.8, S.lip)
	local faceFrom = knuckle - S.top - (high - park.BURIED) / S.face
	if faceFrom < behind + S.gap then
		knuckle += behind + S.gap - faceFrom
		high = math.clamp(over(knuckle) - S.clear, 0.8, S.lip)
		faceFrom = knuckle - S.top - (high - park.BURIED) / S.face
	end
	local columns = #us
	local ws, heights = {}, {}
	local function rowAt(x: number, top: number?)
		local line = table.create(columns)
		for column, u in us do
			line[column] = if top == nil or column == 1 or column == columns
				then ground(middle + u, at + x) + park.BURIED
				else top
		end
		table.insert(ws, x)
		table.insert(heights, line)
	end
	rowAt(faceFrom, nil)
	rowAt(knuckle - S.top, ground(middle, at + knuckle - S.top) + high)
	rowAt(knuckle, ground(middle, at + knuckle) + high)
	local x = knuckle
	local under = flight(knuckle) - (ground(middle, at + knuckle) + high)
	while x < sweet do
		x = math.min(x + ROW, sweet)
		local share = (sweet - x) / (sweet - knuckle)
		rowAt(x, math.min(ground(middle, at + x) + high, flight(x) - math.min(under, CLEAR) * share))
	end
	local fall = (flight(sweet + 0.1) - flight(sweet)) / 0.1
	local top = flight(sweet)
	while x < LONGEST do
		local was = x
		x += ROW
		local hill = (ground(middle, at + x) - ground(middle, at + was)) / ROW
		local eased = math.min((x - sweet) / EASE, 1)
		top += (fall + (hill - RUNOUT - fall) * eased) * (x - was)
		if top <= ground(middle, at + x) + park.BURIED then
			rowAt(x, nil)
			break
		end
		rowAt(x, top)
	end
	return ws, heights, sweet, knuckle
end

-- The speed a jump is built for. (Built for the hill's quicker pace further down
-- the mountain, its flights grew too long for its stretch and its landings too
-- hard: a rider is slowed to it on the way in instead, park.SKID.)
local function designSpeed(S, _lip: number): number
	return S.speed
end

local function kicker(id: string, lane: number, lip: number)
	local S = SIZES.kicker
	local out = S.half + S.skirt
	local us = { -out, -S.half, S.half, out }
	local speed = designSpeed(S, lip)
	local rows, length, rise = takeoff(S, lane, lip, speed)
	local ws, heights = {}, {}
	for _, row in rows do
		table.insert(ws, row[1])
		table.insert(heights, across4(lane, lip, 0, us, row[1], row[2]))
	end
	local landWs, landHeights, sweet, knuckle = landing(S, lane, lip, us, rise, speed, rows[#rows][1])
	return feature({
		id = id, kind = "kicker", across = lane, at = lip, speed = speed, sweet = lip + sweet, knuckle = lip + knuckle,
		approach = 0, rampLength = length, rise = rise,
		lip = table.freeze({ at = lip, half = S.half, skew = 0 }),
		pieces = { sheet(lane, lip, us, ws, heights, 0), sheet(lane, lip, us, landWs, landHeights, 0) },
	})
end

-- `side` is the edge of the run it stands at (-1 or 1).
local function hip(id: string, side: number, lip: number)
	local S = SIZES.hip
	local lane = side * S.edge
	local approach = side * math.tan(S.angle)
	-- (The lip square to the way it is ridden: further down the hill toward the edge.)
	local skew = approach
	local out = S.half + S.skirt
	local us = { -out, -S.half, S.half, out }
	local speed = designSpeed(S, lip)
	local rows, length, rise = takeoff(S, lane, lip, speed)
	local ws, heights = {}, {}
	for _, row in rows do
		table.insert(ws, row[1])
		table.insert(heights, across4(lane, lip, skew, us, row[1], row[2]))
	end
	-- The landing: out to the far edge, from as far in as the takeoff's.
	local inner, outer = -out, side * S.outer - lane
	local landUs = if side > 0 then { inner, inner + S.skirt, outer - 1.5, outer } else { outer, outer + 1.5, -inner - S.skirt, -inner }
	local behind = rows[#rows][1] + math.abs(skew) * out
	local landWs, landHeights, sweet, knuckle = landing(S, lane, lip, landUs, rise, speed * math.cos(S.angle), behind)
	return feature({
		id = id, kind = "hip", across = lane, at = lip, side = side, speed = speed, sweet = lip + sweet,
		knuckle = lip + knuckle, approach = approach, rampLength = length, rise = rise,
		lip = table.freeze({ at = lip, half = S.half, skew = skew }),
		pieces = { sheet(lane, lip, us, ws, heights, skew), sheet(lane, lip, landUs, landWs, landHeights, 0) },
	})
end

-- A box or a rail: a straight deck from `at`, and the snow ridden up onto it.
local function slide(id: string, kind: string, lane: number, at: number)
	local S = SIZES[kind]
	local near, far = ground(lane, at) + S.top, ground(lane, at + S.length) + S.top
	-- A deck is straight and the hill is not: it is stood high enough to clear the
	-- snow all the way along.
	local lift = 0
	for step = 0, S.length * 2 do
		local along = step / 2
		local deck = near + (far - near) * along / S.length
		for _, across in { lane - S.half, lane, lane + S.half } do
			lift = max(lift, powder(across, at + along) + S.clear - deck)
		end
	end
	near += lift
	far += lift
	local slab = table.freeze({
		kind = "slab", left = lane - S.half, right = lane + S.half, from = at, to = at + S.length, near = near, far = far,
	})
	local out = S.rampHalf + S.skirt
	local us = { -out, -S.rampHalf, S.rampHalf, out }
	local ws = { -S.ramp, 0, CLIFF }
	local heights = {
		across4(lane, at, 0, us, -S.ramp, park.BURIED),
		across4(lane, at, 0, us, 0, park.BURIED),
		across4(lane, at, 0, us, CLIFF, park.BURIED),
	}
	-- The ride-on meets the deck where the deck starts, at the deck's own height.
	heights[2][2], heights[2][3] = near, near
	return feature({
		id = id, kind = kind, across = lane, at = at,
		slide = table.freeze({
			from = at, to = at + S.length, left = slab.left, right = slab.right, near = near, far = far,
			surface = if kind == "rail" then "rail" else "ice",
			rampFrom = at - S.ramp, rampHalf = S.rampHalf,
		}),
		pieces = { sheet(lane, at, us, ws, heights, 0), slab },
	})
end

local function ball(id: string, lane: number, at: number)
	local S = SIZES.ball
	return feature({
		id = id, kind = "ball", across = lane, at = at,
		pieces = { table.freeze({
			kind = "dome", across = lane, downhill = at, centre = ground(lane, at) - S.sunk, radius = S.radius,
			left = lane - S.radius, right = lane + S.radius, from = at - S.radius, to = at + S.radius,
		}) },
	})
end

-- What share of a wall's height its way up has reached `along` metres in.
local function wallShare(along: number): number
	local way = SIZES.wall.way
	for step = 2, #way do
		if along <= way[step][1] then
			local before, after = way[step - 1], way[step]
			return before[2] + (after[2] - before[2]) * (along - before[1]) / (after[1] - before[1])
		end
	end
	return 1
end

-- `side` is the edge of the run it stands at (-1 or 1); `at` is where its way up starts.
local function wall(id: string, side: number, at: number)
	local S = SIZES.wall
	local foot, crest = side * S.foot, side * S.crest
	local middle, half = (foot + crest) / 2, (S.crest - S.foot) / 2
	local us = { -half, half }
	local ws, heights = {}, {}
	for row = 0, (S.entry + S.length) / S.rows do
		local w = row * S.rows
		-- Both corners of a row are measured from the hill under the wall's middle, so
		-- the face is the same shape all the way along.
		local low = ground(middle, at + w) + park.BURIED
		local high = low + wallShare(w) * (S.rise - park.BURIED)
		table.insert(ws, w)
		table.insert(heights, if side > 0 then { low, high } else { high, low })
	end
	return feature({
		id = id, kind = "wall", across = middle, at = at, side = side,
		pieces = { sheet(middle, at, us, ws, heights, 0) },
	})
end

-- Is there a side hit on that edge of the run anywhere between two places down it?
local function sideHitBeside(side: number, from: number, to: number): boolean
	local first = floor((from - terrain3d.SIDE_HIT_FIRST_LIP) / terrain3d.SIDE_HIT_SPACING) - 1
	local last = floor((to - terrain3d.SIDE_HIT_FIRST_LIP) / terrain3d.SIDE_HIT_SPACING) + 2
	for id = max(0, first), last do
		local hit = terrain3d.sideHitFeatureAt(id)
		if hit.side == side and hit.landingEnd > from and hit.start < to then
			return true
		end
	end
	return false
end

local function build(index: number)
	local start = park.FIRST + index * park.BLOCK
	-- The lines swap lanes from one stretch to the next.
	local turn = index % 3
	local a, b, c = park.LANES[turn + 1], park.LANES[(turn + 1) % 3 + 1], park.LANES[(turn + 2) % 3 + 1]
	local name = tostring(index) .. ":"
	local features = {
		-- (The kicker's lane is left clear after the first row: a long way in to it,
		-- room to check speed.)
		slide(name .. "rail1", "rail", a, start + ROWS.jibs1),
		slide(name .. "box1", "box", c, start + ROWS.jibs1),
		ball(name .. "ball1", b, start + ROWS.ball),
		slide(name .. "rail2", "rail", a, start + ROWS.jibs2),
		slide(name .. "box2", "box", b, start + ROWS.jibs2),
		kicker(name .. "kicker", c, start + ROWS.kicker),
	}
	-- A hip stands at an edge, on the side of the lane left empty after the second
	-- jibs if it can (the kicker's at the other), at the first place down or up
	-- that edge from its row where it stands on nothing and no side hit is beside it.
	local hipped = nil
	local preferred = if a ~= 0 then math.sign(a) else math.sign(b)
	for _, side in { preferred, -preferred } do
		for try = 0, HIP.tries do
			local shift = (if try % 2 == 0 then 1 else -1) * math.ceil(try / 2) * HIP.shift
			local tried = hip(name .. "hip", side, start + ROWS.hip + shift)
			local fits = tried.from >= start + HIP.first and tried.to < start + park.BLOCK - HIP.margin
				and not sideHitBeside(side, tried.from - HIP.margin, tried.to + HIP.margin)
			for _, other in features do
				if fits and other.right > tried.left and other.left < tried.right
					and other.to >= tried.from - HIP.margin and other.from <= tried.to + HIP.margin then
					fits = false
				end
			end
			if fits then
				hipped = tried
				break
			end
		end
		if hipped then
			break
		end
	end
	if hipped then
		table.insert(features, hipped)
	end
	local length = SIZES.wall.entry + SIZES.wall.length
	local first = if index % 2 == 0 then -1 else 1
	local function clear(side: number, from: number): boolean
		local to = from + length + WALL.margin
		from -= WALL.margin
		return not sideHitBeside(side, from, to)
			and not (hipped and hipped.side == side and hipped.from < to and hipped.to > from)
	end
	for try = 0, WALL.tries - 1 do
		local from = start + WALL.first + try * WALL.shift
		local side = if clear(first, from) then first elseif clear(-first, from) then -first else nil
		if side then
			table.insert(features, wall(name .. "wall", side, from))
			break
		end
	end
	table.sort(features, function(one, other)
		return one.from < other.from
	end)
	for _, stood in features do
		stood.block = index
		table.freeze(stood.pieces)
		table.freeze(stood)
	end
	return table.freeze(features)
end

-- The last few stretches asked for.
local KEPT = 48
local kept: { [number]: any } = {}
local keeping = 0
local NONE = table.freeze({})

-- The features of stretch `index` of the park (0 is the first), top of the hill
-- first. Each has an `id` no other has, its `kind` ("box", "rail", "kicker", "hip",
-- "ball" or "wall"), the lane or place `across` it is on, `at` (see ROWS), the
-- patch of hill it covers (`left` to `right` across, `from` to `to` down), and its
-- `pieces`. A jump has its `lip` (`at` in its middle, `half` its half width, and
-- `skew` metres further down for each metre across); a box or rail its `slide`
-- (the deck's `from`, `to`, `left`, `right`, its heights `near` and `far`, the
-- `surface` it rides as, and where its ride-on starts); a wall its `side`.
function park.block(index: number)
	if not isFinite(index) or index < 0 or index % 1 ~= 0 then
		return NONE
	end
	local found = kept[index]
	if not found then
		if keeping >= KEPT then
			table.clear(kept)
			keeping = 0
		end
		found = build(index)
		kept[index] = found
		keeping += 1
	end
	return found
end
local block = park.block

local function blockAt(downhill: number): number
	return floor((downhill - park.FIRST) / park.BLOCK)
end

-- Every feature any part of which is between two places down the hill.
function park.between(from: number, to: number)
	local found = {}
	if not (isFinite(from) and isFinite(to)) then
		return found
	end
	for index = max(0, blockAt(from)), blockAt(to) do
		for _, stood in block(index) do
			if stood.to >= from and stood.from <= to then
				table.insert(found, stood)
			end
		end
	end
	return found
end

-- How high a feature's own surface is at a place: `-math.huge` where it has none.
function park.over(stood, across: number, downhill: number): number
	local top = -math.huge
	if downhill >= stood.from and downhill <= stood.to and across >= stood.left and across <= stood.right then
		for _, piece in stood.pieces do
			top = max(top, pieceHeight(piece, across, downhill))
		end
	end
	return top
end

-- The height of what is ridden at a place: the hill's snow, or the feature over it.
function park.height(across: any, downhill: any): number
	local top = bareSnowHeight(across, downhill, park.SNOW)
	if not (isFinite(across) and isFinite(downhill)) then
		return top
	end
	for _, stood in block(blockAt(downhill)) do
		if stood.from > downhill then
			break
		end
		if downhill <= stood.to and across >= stood.left and across <= stood.right then
			for _, piece in stood.pieces do
				local height = pieceHeight(piece, across, downhill)
				if height > top then
					top = height
				end
			end
		end
	end
	return top
end

-- The box or rail whose deck is over (or under) a place, if one is.
function park.deck(across: number, downhill: number)
	if not (isFinite(across) and isFinite(downhill)) then
		return nil
	end
	for _, stood in block(blockAt(downhill)) do
		if stood.from > downhill then
			break
		end
		local deck = stood.slide
		if deck and downhill >= deck.from and downhill <= deck.to and across >= deck.left and across <= deck.right then
			return stood
		end
	end
	return nil
end

-- What a deck there rides as ("ice" for a box, "rail" for a rail): nil on the snow.
function park.surface(across: number, downhill: number): string?
	local stood = park.deck(across, downhill)
	return if stood then stood.slide.surface else nil
end

-- The box or rail a rider is on, as the rules will ride it: the one whose deck
-- they are over. A rail only with the board flat on it (GUIDE.railEdge).
function park.sliding(state)
	local stood = park.deck(state.position.across, state.position.downhill)
	if stood and stood.kind == "rail" and abs(state.edge) > GUIDE.railEdge then
		return nil
	end
	return stood
end

-- For a rider standing on a rail's or a box's deck, the deck as a board feels it:
-- `heightAt(across, downhill)` answering the deck's own straight line, across and
-- past its ends, so a board laid along it or across it stands on it. (The board
-- feels the snow 2.4 m either side of its middle, rider/planing, and a deck is
-- narrower than that.) Nil anywhere else.
function park.deckLine(state)
	if not park.installed() or not state.grounded or state.crashed then
		return nil
	end
	local stood = park.sliding(state)
	if not stood then
		return nil
	end
	local deck = stood.slide
	local grade = (deck.far - deck.near) / (deck.to - deck.from)
	return function(_across: number, downhill: number): number
		return deck.near + grade * (downhill - deck.from)
	end
end

-- How far ahead a lip is, within LIP_REACH: a jump's, for a rider on its ramp; the
-- end of a rail's or a box's deck, for one on it; a ball's crest, for one riding
-- at its middle (within `BALL_LINE` of its radius). `math.huge` anywhere else.
-- (The rules stack a pop timed at a lip.)
local BALL_LINE = 0.6
function park.lipDistance(across: number, downhill: number): number
	local nearest = math.huge
	if not (isFinite(across) and isFinite(downhill)) then
		return nearest
	end
	for _, stood in block(blockAt(downhill)) do
		local lip, deck = stood.lip, stood.slide
		local ahead = math.huge
		if lip and abs(across - stood.across) <= lip.half then
			ahead = lip.at + lip.skew * (across - stood.across) - downhill
		elseif deck and downhill >= deck.from and across >= deck.left and across <= deck.right then
			ahead = deck.to - downhill
		elseif stood.kind == "ball" and abs(across - stood.across) <= SIZES.ball.radius * BALL_LINE then
			ahead = stood.at - downhill
		end
		if ahead >= 0 and ahead <= LIP_REACH then
			nearest = min(nearest, ahead)
		end
	end
	return nearest
end

-- The jump (kicker or hip) whose lip a place is at: within `before` metres short of
-- it or `after` past it, across the lip's width.
function park.jumpAt(across: number, downhill: number, before: number, after: number)
	if not (isFinite(across) and isFinite(downhill)) then
		return nil
	end
	for _, stood in block(blockAt(downhill)) do
		local lip = stood.lip
		if lip and abs(across - stood.across) <= lip.half then
			local ahead = lip.at + lip.skew * (across - stood.across) - downhill
			if ahead <= before and ahead >= -after then
				return stood
			end
		end
	end
	return nil
end

-- A sheet's triangles, each three corners `{ across, height, downhill }` in
-- metres: what `park.over` answers between them, for whoever draws it.
function park.triangles(stood)
	local found = {}
	for _, piece in stood.pieces do
		if piece.kind == "sheet" then
			local us, ws = piece.us, piece.ws
			local function corner(row: number, column: number)
				local u = us[column]
				return { piece.middle + u, piece.heights[row][column], piece.at + ws[row] + piece.skew * u }
			end
			for row = 1, #ws - 1 do
				for column = 1, #us - 1 do
					local p00, p10 = corner(row, column), corner(row, column + 1)
					local p01, p11 = corner(row + 1, column), corner(row + 1, column + 1)
					if us[column] + us[column + 1] < 0 then
						table.insert(found, { p10, p00, p11 })
						table.insert(found, { p01, p11, p00 })
					else
						table.insert(found, { p00, p10, p01 })
						table.insert(found, { p11, p01, p10 })
					end
				end
			end
		end
	end
	return found
end

local standing = false

-- Stand the park on the mountain: from here on its surfaces are the snow's height
-- to everything that asks the mountain (terrain3d.snowSurfaceHeight), whatever
-- kind of snow is asked for.
function park.install()
	standing = true
	terrain3d.cover(park.height)
end

function park.remove()
	standing = false
	terrain3d.cover(nil)
end

function park.installed(): boolean
	return standing
end

-- A rail holds a rider to its line and a box straightens them, as steel does and
-- a field of heights cannot: the rules push nobody sideways off a slope.
local function guided(state, delta: number)
	if not state.grounded or state.crashed then
		return state
	end
	local across, downhill = state.position.across, state.position.downhill
	local want, rate = nil, 0
	for _, stood in block(blockAt(downhill)) do
		if stood.from > downhill then
			break
		end
		local deck = stood.slide
		if deck and downhill <= deck.to and abs(across - stood.across) <= max(deck.rampHalf, deck.right - stood.across) then
			local onDeck = downhill >= deck.from and across >= deck.left and across <= deck.right
			if stood.kind == "box" then
				if onDeck then
					want, rate = 0, GUIDE.box
				end
			elseif abs(state.edge) <= GUIDE.railEdge and (onDeck or (downhill >= deck.rampFrom and downhill < deck.from)) then
				-- On the rail, or on the snow that leads up to it.
				want, rate = (stood.across - across) * GUIDE.pull, GUIDE.grip
			end
			break
		end
	end
	if not want then
		return state
	end
	local velocity = state.velocity
	local sideways = velocity.across + (want - velocity.across) * (1 - math.exp(-rate * delta))
	local speed = js.hypot(velocity.across, velocity.downhill)
	local turned = table.clone(state)
	turned.velocity = { across = sideways, downhill = sqrt(max(speed * speed - sideways * sideways, 1e-6)) }
	turned.heading = math.atan2(sideways, turned.velocity.downhill)
	return physics.createRiderState(turned)
end

-- The rules take how fast the snow under a rider rises from how much it rose in
-- the step, and a feature's side rises its whole height in one: met on the snow,
-- the side of a box would throw them up at forty metres a second. Nothing a rider
-- meets on the snow throws them up faster than going up it takes: what lifts them
-- the height it rose in the step (beyond what the way they were already going up
-- would have), plus `SPARE` metres. (Onto a feature only.)
local SPARE = 0.1
local function climbed(before, after, input)
	if not before.grounded or before.crashed or after.crashed or js.finiteOr(input and input.jump, 0) > 0 then
		return after
	end
	local was = js.finiteOr(before.worldVerticalVelocity, 0)
	local gain = js.finiteOr(after.worldVerticalVelocity, 0) - was
	local seconds = max(0, after.elapsed - before.elapsed)
	-- (Only onto a feature: the hill's own snow is the rules' to ride.)
	local onto = park.height(after.position.across, after.position.downhill)
	if onto <= powder(after.position.across, after.position.downhill) then
		return after
	end
	local rise = onto
		- park.height(before.position.across, before.position.downhill) - was * seconds
	if gain <= 0 or rise <= 0 then
		return after
	end
	local most = sqrt(2 * 9.81 * (rise + SPARE))
	if gain <= most then
		return after
	end
	local held = table.clone(after)
	held.worldVerticalVelocity = was + most
	if isFinite(after.hillRate) then
		held.hillRate = min(after.hillRate, was + most)
	end
	if isFinite(after.verticalVelocity) then
		held.verticalVelocity = after.verticalVelocity - (gain - most)
	end
	return physics.createRiderState(held)
end

-- A little help onto the park, as an arcade game gives it. Heading for a rail, a
-- box or a jump, on the snow from `ahead` metres before it begins (its ride-on, its
-- ramp) to where it is aimed at (the start of a deck, a jump's lip), a rider whose
-- line would pass within its
-- half width and `reach` metres more of its middle (or who is that near it now) is
-- drawn onto that middle: their
-- way across is brought, at `rate` a second (`near` times that close to it, `far`
-- times at `ahead`), toward `pull` metres a second for each metre they are off it
-- (no more than `most`), so they come onto it going straight, not across it.
-- (`near` and `far` go by how far through that stretch they are.) Only
-- their direction is turned, never their speed. A carve held away from it takes
-- that much of the help off: held all the way, none is left and they go past.
park.ASSIST = table.freeze({ ahead = 25, reach = 3.5, hipReach = 2, rate = 7, near = 1, far = 0.4, pull = 3, most = 5 })
local ASSIST = park.ASSIST

-- Where on a feature a rider aims, `across` metres across: nil for a ball or a wall.
local function aimedAt(stood, across: number): number?
	if stood.slide then
		return stood.slide.from
	elseif stood.lip then
		return stood.lip.at + stood.lip.skew * (across - stood.across)
	end
	return nil
end

-- Where across a feature's line is `ahead` metres short of it: straight down the
-- hill to its middle, or for a hip, at its angle along its ramp and straight down
-- the hill above that.
local function lineAt(stood, ahead: number): number
	return stood.across - (stood.approach or 0) * math.clamp(ahead, 0, stood.rampLength or 0)
end

function park.assist(state, input, delta: number)
	if not standing or not state.grounded or state.crashed or delta <= 0 or park.sliding(state) then
		return state
	end
	local velocity = state.velocity
	local across, downhill = state.position.across, state.position.downhill
	if velocity.downhill < 1 then
		return state
	end
	-- (Of all in reach, the one whose line they are nearest.)
	local best, bestAhead, bestOff = nil, math.huge, math.huge
	for index = max(0, blockAt(downhill)), blockAt(downhill + ASSIST.ahead + 40) do
		for _, stood in block(index) do
			local at = aimedAt(stood, across)
			local ahead = if at then at - downhill else -1
			-- (Its line: straight down the hill to its middle, or for a hip, at its angle.)
			local line = lineAt(stood, ahead)
			local off = abs(line - across)
			if ahead > 0 and downhill >= stood.from - ASSIST.ahead and off < bestOff then
				local half = if stood.slide then stood.slide.right - stood.across else stood.lip.half
				local miss = stood.across - (across + velocity.across * ahead / velocity.downhill)
				-- (Near its line now, or aimed near it: a rider the hill is carrying
				-- sideways is helped as much as one already turned toward it.)
				if min(abs(miss), off) <= half + (if stood.kind == "hip" then ASSIST.hipReach else ASSIST.reach) then
					best, bestAhead, bestOff = stood, ahead, off
				end
			end
		end
	end
	if not best then
		return state
	end
	local carve = js.clamp(js.finiteOr(input and input.carve, 0), -1, 1)
	local slope = if bestAhead <= (best.rampLength or 0) then best.approach or 0 else 0
	local line = lineAt(best, bestAhead)
	local will = if carve * (line - across) < 0 then 1 - abs(carve) else 1
	if will <= 0 then
		return state
	end
	local stretch = aimedAt(best, across) :: number - (best.from - ASSIST.ahead)
	local close = ASSIST.far + (ASSIST.near - ASSIST.far) * (1 - bestAhead / stretch)
	local want = js.clamp((line - across) * ASSIST.pull + slope * velocity.downhill, -ASSIST.most - abs(slope * velocity.downhill),
		ASSIST.most + abs(slope * velocity.downhill))
	local sideways = velocity.across + (want - velocity.across) * (1 - math.exp(-ASSIST.rate * close * will * delta))
	local speed = js.hypot(velocity.across, velocity.downhill)
	sideways = js.clamp(sideways, -speed * 0.95, speed * 0.95)
	local turned = table.clone(state)
	turned.velocity = { across = sideways, downhill = sqrt(max(speed * speed - sideways * sideways, 1e-6)) }
	turned.heading = math.atan2(sideways, turned.velocity.downhill)
	return physics.createRiderState(turned)
end

-- A jump pressed in front of a rail or a box hops onto it. From `before` metres
-- short of where its deck starts (and `beside` metres more to either side of its
-- ride-on) the rules' pop is shaped into a hop that comes down on the deck `onto`
-- metres in (or as far on as the hop takes `least` seconds to reach), its board
-- `over` metres above it, and drawn toward its middle no faster than `across` m/s.
park.POP = table.freeze({ before = 12, beside = 1, onto = 1.5, least = 0.15, over = 0.06, across = 4 })
local POP = park.POP

-- The rail or box a rider pressing jump there would hop onto, if any.
local function popTarget(state, input)
	if not state.grounded or state.crashed or js.finiteOr(input and input.jump, 0) <= 0 then
		return nil
	end
	local across, downhill = state.position.across, state.position.downhill
	for index = max(0, blockAt(downhill)), blockAt(downhill + POP.before) do
		for _, stood in block(index) do
			local deck = stood.slide
			if deck and downhill >= deck.from - POP.before and downhill < deck.from
				and abs(across - stood.across) <= deck.rampHalf + POP.beside then
				return stood
			end
		end
	end
	return nil
end

-- `after` (the step that popped) with the pop aimed onto `stood`'s deck.
local function hopOnto(stood, before, after)
	local deck = stood.slide
	local downhill, across = after.position.downhill, after.position.across
	local pace = max(after.velocity.downhill, 1)
	local target = max(deck.from + POP.onto, downhill + pace * POP.least)
	target = min(target, deck.to - 1)
	local seconds = max((target - downhill) / pace, 0.05)
	local deckAt = deck.near + (deck.far - deck.near) * (target - deck.from) / (deck.to - deck.from)
	-- (How far they must come down to be `over` the deck there, from how high they
	-- are over the snow under them now.)
	-- (Less what their legs will draw the board up under them in the air: the rules
	-- tuck them, from however far they were reaching when they left.)
	local tuck = max(0, js.finiteOr(after.legOffset, 0) - legsRules.AIR_LEG_TUCK)
	local drop = deckAt + POP.over - tuck - (park.height(across, downhill) + js.finiteOr(after.air, 0))
	local rate = (drop + 0.5 * GRAVITY * seconds * seconds) / seconds
	local hopped = table.clone(after)
	local change = rate - after.worldVerticalVelocity
	hopped.worldVerticalVelocity = rate
	if isFinite(after.verticalVelocity) then
		hopped.verticalVelocity = after.verticalVelocity + change
	end
	local sideways = js.clamp((stood.across - across) / seconds, -POP.across, POP.across)
	local speed = js.hypot(after.velocity.across, after.velocity.downhill)
	hopped.velocity = { across = sideways, downhill = sqrt(max(speed * speed - sideways * sideways, 1e-6)) }
	hopped.heading = math.atan2(sideways, hopped.velocity.downhill)
	return physics.createRiderState(hopped)
end

-- Off a lip, as an arcade game has it (`park.FLY`). On a jump's ramp (and its line
-- from `from` metres short of its lip) a rider's
-- speed is brought, at `rate` a second, to the speed its landing is shaped for (the
-- hill's slowest pace is let go there, so they can be slowed as well as sped up).
-- Over the last `steady` metres before its lip, and for `after` seconds after landing
-- an air on a jump (on its landing), a carve or the arrows still turn the board and the body, and
-- throw a spin, but take nothing off their speed and do not turn their way: that
-- is the rules' own step with neither held. And landed heading out toward the
-- edge of the run (off a hip), they are turned back down the hill at `straighten`
-- a second. From a jump's start to `beyond` metres past its landing the hill's
-- slowest pace is let go too: they come back up to it at no more than `regain`
-- metres a second, each second.
-- How a rider too fast for a jump checks their speed on its way in: skids held for
-- them `each` seconds a side, the arrow held as hard as `span` m/s too fast asks
-- (from `least` to `most`: the board turned out, not thrown across), from `over` m/s too fast, ending `straighten` metres
-- before the steady stretch at its lip; slowing at `brake` m/s a second, and a rider
-- too slow gathering speed at `push`.
park.SKID = table.freeze({ each = 0.55, span = 6, least = 0.4, most = 0.6, over = 0.8, straighten = 6, brake = 7, bite = 0.5, hardest = 12, push = 3,
	clear = 25, after = 15 })
local SKID = park.SKID

park.FLY = table.freeze({ rate = 6, from = 90, regain = 2.5, beyond = 60, steady = 10, after = 0.4, straighten = 3, edge = 12, air = 0.3 })
local FLY = park.FLY
-- A rider is launched off a lip leaving the snow from `before` metres short of it
-- to `after` past it.
local LAUNCH = table.freeze({ before = 3, after = 2 })
-- The most a pop at a lip adds to how fast a rider goes up, m/s.
local POP_MOST = 4
-- How much steeper (a fall a metre) than its landing a popped rider may come down.
local POP_STEEPER = 0.15
local POP_FURTHER = 2

-- The jump whose ramp a rider is on, and how far ahead its lip is.
function park.rampOf(state)
	if not state.grounded or state.crashed then
		return nil, 0
	end
	local across, downhill = state.position.across, state.position.downhill
	for index = max(0, blockAt(downhill)), blockAt(downhill + 40) do
		for _, stood in block(index) do
			local lip = stood.lip
			if lip then
				local at = lip.at + lip.skew * (across - stood.across)
				local ahead = at - downhill
				local length = math.max(stood.rampLength, FLY.from)
				local line = lineAt(stood, ahead)
				if ahead > 0 and ahead <= length and abs(across - line) <= lip.half + SIZES[stood.kind].skirt then
					return stood, ahead
				end
			end
		end
	end
	return nil, 0
end

-- Is a place on a jump (its landing, or past its lip anywhere it reaches)? Airs
-- off the snow and the side hits are the rules' own, landed as they land.
local function jumpLanding(across: number, downhill: number): boolean
	for index = max(0, blockAt(downhill) - 1), blockAt(downhill) do
		for _, stood in block(index) do
			if stood.lip and downhill >= stood.at and downhill <= stood.to and across >= stood.left and across <= stood.right then
				return true
			end
		end
	end
	return false
end

-- Is a place on the way into a rail or a box (within `SKID.clear` metres of its
-- ride-on), on it, or just off its end (`SKID.after` metres)? No speed check there.
local function nearDeck(across: number, downhill: number): boolean
	for index = max(0, blockAt(downhill - SKID.after)), blockAt(downhill + SKID.clear) do
		for _, stood in block(index) do
			local deck = stood.slide
			if deck and downhill >= deck.rampFrom - SKID.clear and downhill <= deck.to + SKID.after
				and abs(across - stood.across) <= deck.rampHalf + 2 then
				return true
			end
		end
	end
	return false
end

-- Is a place on a jump, or within `FLY.beyond` metres past its landing?
local function afterJump(across: number, downhill: number): boolean
	for index = max(0, blockAt(downhill - FLY.beyond) ), blockAt(downhill) do
		for _, stood in block(index) do
			if stood.lip and downhill >= stood.from and downhill <= stood.to + FLY.beyond
				and across >= stood.left - 2 and across <= stood.right + 2 then
				return true
			end
		end
	end
	return false
end

-- The wall whose face a place is on (between its foot and its crest, where it
-- stands at its full height), if any.
function park.wallAt(across: number, downhill: number)
	if not (isFinite(across) and isFinite(downhill)) then
		return nil
	end
	local S = SIZES.wall
	for _, stood in block(blockAt(downhill)) do
		if stood.kind == "wall" and downhill >= stood.at + S.entry * 0.5 and downhill <= stood.to then
			local out = across * stood.side
			if out >= S.foot and out <= S.crest + 0.3 then
				return stood
			end
		end
	end
	return nil
end

-- `after`, which has just left a wall's face, kicked off it back toward the run at
-- `WALL_KICK` metres a second (more than the way they were going out, if they were).
local WALL_KICK = 5
local function kickedOff(stood, after)
	local kicked = table.clone(after)
	local inward = -stood.side
	local across = after.velocity.across * inward
	kicked.velocity = { across = inward * math.max(WALL_KICK, across + WALL_KICK), downhill = after.velocity.downhill }
	kicked.heading = math.atan2(kicked.velocity.across, kicked.velocity.downhill)
	return physics.createRiderState(kicked)
end

-- `state` with its board flat and lined up with the way it goes: what a step with
-- neither carve nor arrows held takes them from. (The rules keep the lean and the
-- edges a carve set, and a board turned across its way skids.)
local function calmed(state)
	local calm = table.clone(state)
	calm.lean, calm.edge, calm.frontEdge, calm.rearEdge = 0, 0, 0, 0
	calm.steerHold = 0
	calm.boardYaw = state.boardYaw - state.boardOffset
	calm.boardOffset = 0
	return table.freeze(calm)
end

-- `after`, which has just left the snow off `stood`'s lip from `before`, sent off
-- at the lip's own angle: the rules ride the body on the snow smoothed over 16.5
-- metres (legs.smoothHeight), which flattens a takeoff shorter than that, and
-- the fall behind its lip, and at the speed it is built for. What a pop adds goes
-- into height, with the speed down the hill eased to land in the same place.
local function launched(stood, before, after)
	local way = math.atan2(after.velocity.across, after.velocity.downhill)
	local angle = math.atan(stood.approach or 0)
	-- The flight its landing is shaped for: off the lip at `rise`, `design` m/s down
	-- the hill, coming down `drop` metres below the lip `s` metres on.
	local design = stood.speed * math.cos(angle)
	local s = stood.sweet - stood.at
	local drop = stood.rise * s - 0.5 * GRAVITY * s * s / (design * design)
	-- (The landing there falls as that flight does.)
	local slope = stood.rise - GRAVITY * s / (design * design)
	-- From where they really left the snow: a step short of the lip or past it, and
	-- as much lower than its top.
	local from = before.position
	local lipAt = stood.lip.at + stood.lip.skew * (from.across - stood.across)
	local short = lipAt - from.downhill
	local lower = park.height(from.across, lipAt - 0.02) - park.height(from.across, from.downhill)
	local reach, fall = s + short, drop + lower
	-- (A pop: how much faster up than the snow under them it sent them, up to `POP_MOST`.)
	local popped = if after.popped and not before.popped
		then math.clamp(after.worldVerticalVelocity - js.finiteOr(before.worldVerticalVelocity, 0), 0, POP_MOST)
		else 0
	-- Popped, they go up faster: they are sent down the hill as much slower as comes
	-- down at the same spot, so a pop buys time in the air, not distance. And no more
	-- of it than comes down at the landing's own slope, within `POP_STEEPER`.
	local function flight(extra: number)
		-- (Aimed `POP_FURTHER` metres further down its landing for each m/s of pop,
		-- where the rules' smoothed snow is clear of its knuckle and as steep as it.)
		local aim = reach + extra * POP_FURTHER
		local up = design * stood.rise + extra
		local below = fall + (aim - reach) * slope
		local seconds = (up + math.sqrt(up * up - 2 * GRAVITY * below)) / GRAVITY
		local downhill = aim / seconds
		return up, downhill, (up - GRAVITY * seconds) / downhill
	end
	local _, _, landing = flight(0)
	local up, downhill, coming = flight(popped)
	while popped > 0 and coming < landing - POP_STEEPER do
		popped = math.max(0, popped - 0.25)
		up, downhill, coming = flight(popped)
	end
	local sent = table.clone(after)
	sent.velocity = { across = downhill * math.tan(math.clamp(way, -1.2, 1.2)), downhill = downhill }
	local change = up - after.worldVerticalVelocity
	sent.worldVerticalVelocity = up
	if isFinite(after.verticalVelocity) then
		sent.verticalVelocity = after.verticalVelocity + change
	end
	return physics.createRiderState(sent)
end

-- `state` going `speed` m/s the way it goes, or turned `heading` (radians).
local function going(state, speed: number, heading: number?)
	local way = heading or math.atan2(state.velocity.across, state.velocity.downhill)
	local turned = table.clone(state)
	turned.velocity = { across = speed * math.sin(way), downhill = speed * math.cos(way) }
	turned.speed = speed
	turned.heading = way
	return physics.createRiderState(turned)
end

-- One step of riding, park and all: the rules' own step (physics.stepRider, and
-- exactly that while no park stands), told what the rider is on and how far the
-- next lip is, then held by a rail or a box, and by `climbed`, and helped onto
-- what is ahead (`park.assist`), off a lip (`park.FLY`), with the tricks
-- (shared/rider/tricks) carried on.
-- On a deck or hopping onto one the arrows choose the side it is slid on, not a
-- spin; in the air W and S flip, rather than press.
function park.step(state, input, delta: number?, environment)
	if not standing then
		return physics.stepRider(state, input, delta, environment)
	end
	local position = state.position
	local given = table.clone(environment or {})
	local on = park.sliding(state)
	if on then
		given.surface = on.slide.surface
	end
	given.lipDistance = min(if isFinite(given.lipDistance) then given.lipDistance else math.huge,
		park.lipDistance(position.across, position.downhill))
	local onto = popTarget(state, input)
	local ruled = input or {}
	-- (A jump pressed on a deck pops off it, and the arrows held into it spin them out.)
	local poppingOff = on ~= nil and js.finiteOr(input and input.jump, 0) > 0
	if on or onto or state.ontoDeck or not state.grounded then
		ruled = table.clone(ruled)
		if (on and not poppingOff) or onto or state.ontoDeck then
			ruled.steer = 0
		end
		if not state.grounded then
			ruled.press = 0
		end
	end
	local ramp, rampAhead = park.rampOf(state)
	local slowest = if isFinite(given.slowest) then given.slowest else math.huge
	if ramp then
		given.slowest = min(slowest, ramp.speed - 1)
	elseif state.grounded and not state.crashed and afterJump(position.across, position.downhill) then
		-- (Off a jump, built for slower than the hill's pace here: back up to it gently.)
		given.slowest = min(slowest, js.finiteOr(state.speed, 0) + FLY.regain * js.finiteOr(delta, 0))
	end
	-- Too fast for it, they check their speed: the arrows are held for them, skidding
	-- the board out to one side and then the other (`park.SKID`), unless they hold
	-- one themselves.
	local skidding = ramp ~= nil and state.grounded and not state.crashed and not on
		and not nearDeck(position.across, position.downhill)
		and rampAhead > FLY.steady + SKID.straighten
		and js.finiteOr(state.speed, 0) > ramp.speed + SKID.over
		and js.finiteOr(ruled.steer, 0) == 0
	if skidding then
		ruled = table.clone(ruled)
		local side = if math.floor(js.finiteOr(state.elapsed, 0) / SKID.each) % 2 == 0 then 1 else -1
		ruled.steer = side * js.clamp((state.speed - ramp.speed) / SKID.span, SKID.least, SKID.most)
	end
	local after = physics.stepRider(state, ruled, delta, given)
	local steady = state.grounded and not after.crashed
		and ((ramp and rampAhead <= FLY.steady) or js.finiteOr(state.steadyFor, 0) > 0)
	local guiding = ruled
	if steady and (js.finiteOr(ruled.carve, 0) ~= 0 or js.finiteOr(ruled.steer, 0) ~= 0) then
		local calm = table.clone(ruled)
		calm.carve, calm.steer = 0, 0
		guiding = calm
		local plain = physics.stepRider(calmed(state), calm, delta, given)
		local kept = table.clone(after)
		for _, name in { "position", "velocity", "speed", "heading", "turnRate" } do
			kept[name] = plain[name]
		end
		after = table.freeze(kept)
	end
	after = climbed(state, after, ruled)
	if state.grounded and not after.grounded and not after.crashed and js.finiteOr(input and input.jump, 0) > 0
		and park.wallAt(position.across, position.downhill) then
		after = kickedOff(park.wallAt(position.across, position.downhill), after)
	end
	if state.grounded and not after.grounded and not after.crashed then
		local off = park.jumpAt(after.position.across, after.position.downhill, LAUNCH.before, LAUNCH.after)
		if off then
			after = launched(off, state, after)
		end
	end
	if onto and not after.grounded and not after.crashed then
		after = hopOnto(onto, state, after)
	end
	local seconds = max(0, after.elapsed - state.elapsed)
	after = park.assist(guided(after, seconds), guiding, seconds)
	if ramp and after.grounded and not after.crashed then
		-- (Skidding, they slow as hard as a skid does; nothing on its ride-up slows them
		-- harder; too slow, they gather speed gently. Whatever is left is made up as they leave the lip.)
		local was = js.finiteOr(state.speed, 0)
		local speed = js.hypot(after.velocity.across, after.velocity.downhill)
		-- (The more too fast, the harder the skid bites: `brake` m/s a second, more by
		-- `bite` for each m/s too fast, no more than `hardest`.)
		local brake = math.clamp(SKID.bite * (was - ramp.speed), SKID.brake, SKID.hardest)
		local floor = was - brake * seconds
		local want = if skidding then math.max(ramp.speed, floor) else math.max(speed, floor)
		if want < ramp.speed then
			want = math.min(ramp.speed, math.max(want, was + SKID.push * seconds))
		end
		if want ~= speed then
			after = going(after, want)
		end
	end
	local landed = not state.grounded and after.grounded and not after.crashed
		and js.finiteOr(state.airtime, 0) >= FLY.air and jumpLanding(after.position.across, after.position.downhill)
	local steadyFor = if landed then FLY.after else max(0, js.finiteOr(state.steadyFor, 0) - seconds)
	if steadyFor > 0 and after.grounded and not after.crashed and abs(after.position.across) > FLY.edge then
		local heading = math.atan2(after.velocity.across, after.velocity.downhill)
		if heading * after.position.across > 0 then
			after = going(after, js.hypot(after.velocity.across, after.velocity.downhill),
				heading * math.exp(-FLY.straighten * seconds))
		end
	end
	local hopping = if after.grounded or after.crashed then nil
		elseif onto and not after.grounded then onto.id
		else state.ontoDeck
	-- (Hopping onto one, the arrows already choose the side it is slid on.)
	after = tricks.step(state, input, after, seconds, (park.sliding(after) ~= nil and after.grounded) or hopping ~= nil)
	if hopping ~= after.ontoDeck or steadyFor ~= after.steadyFor then
		local marked = table.clone(after)
		marked.ontoDeck = hopping
		marked.steadyFor = if after.crashed then 0 else steadyFor
		after = table.freeze(marked)
	end
	return after
end

return park
