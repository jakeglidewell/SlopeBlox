-- The snowboard, built from parts: a deck, two tips that hinge where the kick
-- begins so the board can flex, and two bindings turned out duck-footed. Its sizes
-- are the browser board's (BOARD and createBoard in src/rider/model3d.js), in metres.

local rules = require(script.Parent.rules)
local THREE = require(rules.three)
local skeleton = require(rules.rider.skeleton)
local units = require(script.Parent.units)

local K = units.STUDS_PER_METRE

local board = {}

board.BOARD = table.freeze({ half = 0.97, flat = 0.7, widest = 0.75, waist = 0.176, tip = 0.208, kick = 0.095,
	top = 0.1, thick = 0.034 })
local BOARD = board.BOARD
-- Each binding is turned out this far, the same angle each way, and its baseplate
-- is this thick: the sole of the foot stands on it.
board.DUCK = 0.2
board.PLATE = 0.022
-- How far a fully loaded board bows each tip up, in radians.
local FLEX = 0.1

local COLORS = table.freeze({
	board = Color3.fromRGB(0xf1, 0x6e, 0x50),
	base = Color3.fromRGB(0x1c, 0x1e, 0x24),
	deck = Color3.fromRGB(0x29, 0x35, 0x4e),
	graphic = Color3.fromRGB(0xf4, 0xe9, 0xd8),
	binding = Color3.fromRGB(0x23, 0x26, 0x2d),
	strap = Color3.fromRGB(0xf1, 0x6e, 0x50),
	metal = Color3.fromRGB(0xc4, 0xc8, 0xcf),
	accent = Color3.fromRGB(0x6f, 0x7a, 0x8c),
})

-- A foot nobody measured: an ordinary avatar's, in studs (across, tall, long).
local DEFAULT_FOOT = Vector3.new(1, 0.3, 1)

-- The base runs out past the topsheet by this much all round, so the board is
-- outlined by its edges seen from above and has a dark base line seen side on.
local RIM = 0.006
-- How round a tip's corners are (of its half width, BOARD.tip).
local CORNER = 0.13
-- How far a highback leans in over the calf, in radians.
local LEAN = 0.13

-- What each built board's parts keep from the board, by model. Weak, so a board
-- that is dropped without being destroyed is still let go.
local kept = setmetatable({}, { __mode = "k" })

local function piece(model: Model, name: string, size: Vector3, color: Color3, shape: Enum.PartType?): Part
	local part = Instance.new("Part")
	part.Name = name
	part.Size = size * K
	part.Color = color
	part.Material = Enum.Material.SmoothPlastic
	part.Shape = shape or Enum.PartType.Block
	part.Anchored = true
	part.CanCollide = false
	part.CanQuery = false
	part.CanTouch = false
	part.CastShadow = true
	part.TopSurface = Enum.SurfaceType.Smooth
	part.BottomSurface = Enum.SurfaceType.Smooth
	part.Parent = model
	return part
end

-- A wedge's right angle and its two legs: `up` (its height) and `along` (its
-- length) are the directions from the right angle to the other two corners, and
-- `through` the way its thickness goes. The answer is the wedge's CFrame about its
-- middle, for a wedge of size (thickness, |up leg|, |along leg|).
local function wedge(corner: Vector3, up: Vector3, along: Vector3): CFrame
	local y, z = up.Unit, -along.Unit
	return CFrame.fromMatrix(corner + up / 2 + along / 2, y:Cross(z), y, z)
end

local function metal(part: Part): Part
	part.Material = Enum.Material.Metal
	part.Reflectance = 0.15
	return part
end

-- An offset written in metres, kept in studs as the parts are.
local function inStuds(offset: CFrame): CFrame
	return offset.Rotation + offset.Position * K
end

-- The middle of the board's thickness, above the board's own origin.
local CORE = BOARD.top - BOARD.thick / 2

--[[
	A board for a foot of the given size (the avatar's, in studs; an ordinary foot
	when not given). In the board's own space x is toward the toe edge, y up, and z
	along the board with the nose at -z.
]]
function board.build(foot: Vector3?): Model
	local footSize = (foot or DEFAULT_FOOT) / K
	local model = Instance.new("Model")
	model.Name = "Board"
	-- Each part, and the CFrame it keeps: from the board, or from its tip's hinge.
	local fixed, hinged = {}, { {}, {} }

	-- Two layers, each the board's outline: the topsheet, and under it the base,
	-- RIM bigger all round. `inset` is how far a layer's outline is in from the
	-- board's, `height` the middle of the layer above the board's core.
	local topsheet = BOARD.thick * 0.6
	local layers = {
		{ suffix = "", inset = RIM, thick = topsheet, height = (BOARD.thick - topsheet) / 2, deck = COLORS.deck,
			tip = COLORS.board },
		{ suffix = "Base", inset = 0, thick = BOARD.thick - topsheet, height = -topsheet / 2, deck = COLORS.base,
			tip = COLORS.base },
	}
	local reach = BOARD.half - BOARD.flat
	local flare = BOARD.tip - BOARD.waist
	for _, layer in layers do
		local inset, thick, y = layer.inset, layer.thick, CORE + layer.height
		local name = if layer.suffix == "" then "Deck" else "Base"
		-- The waist, between the hinges, and the sidecut: it flares out from the
		-- middle to the full width of the tips at each hinge.
		fixed[piece(model, name, Vector3.new((BOARD.waist - inset) * 2, thick, BOARD.flat * 2), layer.deck)] =
			CFrame.new(0, y, 0)
		for _, edge in { 1, -1 } do
			for _, way in { -1, 1 } do
				local part = piece(model, (if way < 0 then "Nose" else "Tail") .. (if edge > 0 then "Toe" else "Heel")
					.. "Sidecut" .. layer.suffix, Vector3.new(thick, flare, BOARD.flat), layer.deck)
				part.Shape = Enum.PartType.Wedge
				fixed[part] = wedge(Vector3.new(edge * (BOARD.waist - inset), y, way * BOARD.flat),
					Vector3.new(edge * flare, 0, 0), Vector3.new(0, 0, -way * BOARD.flat))
			end
		end
		-- Each tip, kicked up from its hinge: a block the full width, then a
		-- narrower one out to the end and a round corner either side of it.
		for index, way in { -1, 1 } do
			local tipName = (if way < 0 then "Nose" else "Tail")
			local kicked = CFrame.Angles(-way * math.atan(BOARD.kick / reach), 0, 0) * CFrame.new(0, layer.height, 0)
			local radius = CORNER - inset
			local square = reach - CORNER
			local tips = hinged[index]
			tips[piece(model, tipName .. layer.suffix, Vector3.new((BOARD.tip - inset) * 2, thick, square),
				layer.tip)] = kicked * CFrame.new(0, 0, way * square / 2)
			tips[piece(model, tipName .. "End" .. layer.suffix,
				Vector3.new((BOARD.tip - CORNER) * 2, thick, radius), layer.tip)] =
				kicked * CFrame.new(0, 0, way * (square + radius / 2))
			for _, edge in { 1, -1 } do
				tips[piece(model, tipName .. (if edge > 0 then "Toe" else "Heel") .. "Corner" .. layer.suffix,
					Vector3.new(thick, radius * 2, radius * 2), layer.tip, Enum.PartType.Cylinder)] =
					kicked * CFrame.new(edge * (BOARD.tip - CORNER), 0, way * square) * CFrame.Angles(0, 0, math.pi / 2)
			end
		end
	end
	for index, way in { -1, 1 } do
		local tipName = (if way < 0 then "Nose" else "Tail")
		-- A roll of base across each hinge, so the bend has no notch under it.
		hinged[index][piece(model, tipName .. "Roll", Vector3.new(BOARD.tip * 2, BOARD.thick, BOARD.thick),
			COLORS.base, Enum.PartType.Cylinder)] = CFrame.new()
		-- A pale pinstripe where the deck's colour gives way to the tip's.
		fixed[piece(model, tipName .. "Stripe", Vector3.new((BOARD.tip - RIM) * 2 - 0.012, 0.002, 0.02),
			COLORS.graphic)] = CFrame.new(0, BOARD.top, way * (BOARD.flat - 0.03))
	end
	-- Between the feet, two slashes across the topsheet.
	for index, colour in { COLORS.graphic, COLORS.board } do
		local slant = 0.62
		local length = (BOARD.waist - RIM - 0.03) * 2 / math.cos(slant) - 0.06
		fixed[piece(model, if index == 1 then "Graphic" else "GraphicAccent", Vector3.new(length, 0.002, 0.045),
			colour)] = CFrame.new(0, BOARD.top, (index - 1.5) * 0.11) * CFrame.Angles(0, slant, 0)
	end

	-- A binding, made to the foot that stands in it: a disc screwed to the deck, a
	-- low baseplate on it, sidewalls rising to a heel cup, a tapered highback behind
	-- the heel leaning in over the calf, and two thin padded straps arching over the
	-- foot, the ankle strap across the instep and the toe strap capping the toe, each
	-- with a ratchet on the inside of the foot.
	local long, tall, wide = footSize.Z, footSize.Y, footSize.X
	for _, way in { -1, 1 } do
		local binding = CFrame.new(0, BOARD.top, way * skeleton.SIZES.stance) * CFrame.Angles(0, -way * board.DUCK, 0)
		local side = if way < 0 then "Lead" else "Trailing"
		local inside = -way
		local function add(name: string, size: Vector3, color: Color3, offset: CFrame, shape: Enum.PartType?): Part
			local part = piece(model, side .. name, size, color, shape)
			fixed[part] = binding * offset
			return part
		end
		local function slope(name: string, size: Vector3, color: Color3, offset: CFrame): Part
			local part = add(name, size, color, offset)
			part.Shape = Enum.PartType.Wedge
			return part
		end
		local disc, plate = 0.008, board.PLATE - 0.008
		local across = wide * 0.36
		metal(add("Disc", Vector3.new(disc, (across + 0.035) * 2, (across + 0.035) * 2), COLORS.metal,
			CFrame.new(0, disc / 2, 0) * CFrame.Angles(0, 0, math.pi / 2), Enum.PartType.Cylinder))
		add("Plate", Vector3.new(long * 0.94, plate, across * 2), COLORS.binding, CFrame.new(0, disc + plate / 2, 0))

		-- Sidewalls low along the foot, highest at the heel, joined by the heel cup.
		local heel = -long / 2
		local wall, cupHeight = 0.016, board.PLATE + tall * 0.55
		for _, edge in { 1, -1 } do
			slope(if edge == inside then "WallIn" else "WallOut", Vector3.new(wall, cupHeight, long * 0.85),
				COLORS.binding, wedge(Vector3.new(heel, 0, edge * (wide / 2 + wall / 2)), Vector3.new(0, cupHeight, 0),
					Vector3.new(long * 0.85, 0, 0)))
		end
		add("HeelCup", Vector3.new(wall, cupHeight, wide + wall * 2), COLORS.binding,
			CFrame.new(heel - wall / 2, cupHeight / 2, 0))

		-- The highback: thin, wide at the heel cup and narrowing to a rounded top,
		-- a pale spine up its middle between dark flanks.
		local backThick, backHeight = 0.015, tall + 0.16
		local bottom, top = wide + wall * 2, wide * 0.76
		local back = CFrame.new(heel - wall - backThick / 2, board.PLATE + 0.01, 0) * CFrame.Angles(0, 0, -LEAN)
		add("Highback", Vector3.new(backThick, backHeight, top), COLORS.accent, back * CFrame.new(0, backHeight / 2, 0))
		add("HighbackCap", Vector3.new(backThick, top, top), COLORS.accent,
			back * CFrame.new(0, backHeight, 0), Enum.PartType.Cylinder)
		for _, edge in { 1, -1 } do
			slope(if edge == inside then "HighbackIn" else "HighbackOut", Vector3.new(backThick, backHeight,
				(bottom - top) / 2), COLORS.binding, back * wedge(Vector3.new(0, 0, edge * top / 2),
					Vector3.new(0, backHeight, 0), Vector3.new(0, 0, edge * (bottom - top) / 2)))
		end

		-- A strap: two thin sides rising from the sidewalls and a band over the top
		-- of the foot, with a pale line down the padding and a ratchet inside.
		local strapThick = 0.024
		local function strap(name: string, at: number, tilt: number, band: number)
			local frame = CFrame.new(at, board.PLATE, 0) * CFrame.Angles(0, 0, tilt)
			local over = tall / math.cos(tilt)
			local span = wide + strapThick * 2
			add(name, Vector3.new(band, strapThick, span), COLORS.strap, frame * CFrame.new(0, over + strapThick / 2, 0))
			add(name .. "Pad", Vector3.new(band * 0.3, 0.004, span - 0.03), COLORS.graphic,
				frame * CFrame.new(0, over + strapThick + 0.002, 0))
			for _, edge in { 1, -1 } do
				local rise = over * 0.75
				add(name .. (if edge == inside then "In" else "Out"), Vector3.new(band, rise, strapThick),
					COLORS.strap, frame * CFrame.new(0, over + strapThick - rise / 2, edge * (wide / 2 + strapThick / 2)))
			end
			local buckle = if name == "AnkleStrap" then "AnkleBuckle" else "ToeBuckle"
			metal(add(buckle, Vector3.new(band * 0.9, over * 0.4, 0.012), COLORS.metal,
				frame * CFrame.new(0, over * 0.62, inside * (wide / 2 + strapThick + 0.006))))
		end
		strap("AnkleStrap", -long * 0.12, -0.32, 0.075)
		strap("ToeStrap", long * 0.27, -0.55, 0.06)
	end
	for _, offsets in { fixed, hinged[1], hinged[2] } do
		for part, offset in offsets do
			offsets[part] = inStuds(offset)
		end
	end
	kept[model] = { fixed = fixed, hinged = hinged }
	return model
end

local function turn(q): CFrame
	return CFrame.new(0, 0, 0, q.x, q.y, q.z, q.w)
end

--[[
	Where a binding is: on the deck under the rider's ankle (`side` 1 is the lead
	foot, toward the nose), turned out duck-footed. `part` is the frame's board part;
	the answer is in the frame's own metres, `x` pointing at the toes.
]]
function board.binding(part, side: number)
	local way = if side == 1 then -1 else 1
	local position = THREE.Vector3.new(0, BOARD.top, way * skeleton.SIZES.stance)
		:applyQuaternion(part.rotation):add(part.position)
	local rotation = THREE.Quaternion.new():setFromAxisAngle(THREE.Vector3.new(0, 1, 0), -way * board.DUCK)
		:premultiply(part.rotation)
	return { position = position, rotation = rotation }
end

--[[
	Set a built board down where the skeleton's frame has it, bowed as the pose says.
	`originMetres` is the place in the rules' metres that is drawn at the middle of
	the world.
]]
function board.apply(model: Model, frame, pose, originMetres)
	local parts = kept[model]
	assert(parts, "this board was not made by board.build")
	local part = frame.parts.board
	local at = CFrame.new(
		(frame.origin.x - originMetres.x + part.position.x) * K,
		(frame.origin.y - originMetres.y + part.position.y) * K,
		(frame.origin.z - originMetres.z + part.position.z) * K
	) * turn(part.rotation)
	for fixedPart, offset in parts.fixed do
		fixedPart.CFrame = at * offset
	end
	-- Loaded, the board bows: both tips lift a little more, the same amount.
	local flex = tonumber(pose and pose.boardFlex) or 0
	flex = if flex == flex then math.clamp(flex, 0, 1) else 0
	for index, way in { -1, 1 } do
		local hinge = at * CFrame.new(0, CORE * K, way * BOARD.flat * K) * CFrame.Angles(-way * flex * FLEX, 0, 0)
		for tipPart, offset in parts.hinged[index] do
			tipPart.CFrame = hinge * offset
		end
	end
end

return board
