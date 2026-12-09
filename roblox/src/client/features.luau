-- The park as the scene shows it (shared/mountain/park has what stands where):
-- the shaped snow of a kicker, a hip, a wall and the ride-on of a box or a rail as
-- wedges, every triangle the rules ride, with a jump's lip painted; a box's deck as
-- a block, a rail as a bar on posts, and a ball as a ball.

local rules = require(script.Parent.rules)
local units = require(script.Parent.units)
local park = require(rules.mountain.park)
local terrain3d = require(rules.mountain.terrain3d)

local features = {}

local K = units.STUDS_PER_METRE
-- Snow packed into a shape: a shade off the hill's own, so it reads against it.
features.PACKED = Color3.fromRGB(214, 228, 238)
features.BOX = Color3.fromRGB(46, 118, 214)
features.RAIL = Color3.fromRGB(176, 184, 192)
features.BALL = Color3.fromRGB(236, 120, 44)
features.LIP = Color3.fromRGB(41, 98, 196)
-- How thick a wedge of packed snow is, in studs, and how far below the deck a
-- box's block reaches into the snow, in metres.
local WEDGE_THICKNESS = 0.2
local BOX_DEPTH = 0.9
-- A rail's bar, in metres: its width and how deep, and a post every so far.
local BAR = 0.08
local POST_EVERY = 4
local POST = 0.06
-- A jump's lip line, in metres: how wide a stripe, how thick, and how far short of
-- the lip it is painted.
local LIP_WIDE = 0.25
local LIP_THICK = 0.03
local LIP_BACK = 0.15

local function dress(part: BasePart, name: string, colour: Color3, material: Enum.Material)
	part.Name = name
	part.Anchored = true
	part.CanCollide = false
	part.CanQuery = false
	part.CanTouch = false
	part.Color = colour
	part.Material = material
end

-- A triangle as two wedges, back to back along its longest side.
local function triangle(a: Vector3, b: Vector3, c: Vector3, like: WedgePart, parent: Instance)
	local ab, ac, bc = b - a, c - a, c - b
	local abd, acd, bcd = ab:Dot(ab), ac:Dot(ac), bc:Dot(bc)
	if abd > acd and abd > bcd then
		c, a = a, c
	elseif acd > bcd and acd > abd then
		a, b = b, a
	end
	ab, ac, bc = b - a, c - a, c - b
	local cross = ac:Cross(ab)
	if cross.Magnitude < 1e-6 then
		-- (Flat as a line: nothing to see. Still two wedges, each nothing.)
		for _ = 1, 2 do
			local none = like:Clone()
			none.Size = Vector3.new(WEDGE_THICKNESS, 0.001, 0.001)
			none.CFrame = CFrame.new((a + b + c) / 3)
			none.Transparency = 1
			none.Parent = parent
		end
		return
	end
	local right = cross.Unit
	local up = bc:Cross(right).Unit
	local back = bc.Unit
	local height = math.abs(ab:Dot(up))
	-- (Each wedge sunk by half its thickness, so its face is the surface ridden.)
	local sink = -right * (if right.Y >= 0 then 1 else -1) * WEDGE_THICKNESS / 2
	local first = like:Clone()
	first.Size = Vector3.new(WEDGE_THICKNESS, height, math.abs(ab:Dot(back)))
	first.CFrame = CFrame.fromMatrix((a + b) / 2 + sink, right, up, back)
	first.Parent = parent
	local second = like:Clone()
	second.Size = Vector3.new(WEDGE_THICKNESS, height, math.abs(ac:Dot(back)))
	second.CFrame = CFrame.fromMatrix((a + c) / 2 + sink, -right, up, -back)
	second.Parent = parent
end

-- A straight piece of `size` (x across, y up, z along) whose top face's middle line
-- runs from `from` to `to`.
local function along(name: string, size: Vector3, from: Vector3, to: Vector3, colour: Color3,
	material: Enum.Material, parent: Instance, class: string?)
	local part = Instance.new(class or "Part") :: BasePart
	dress(part, name, colour, material)
	local look = CFrame.lookAt((from + to) / 2, to)
	part.Size = Vector3.new(size.X, size.Y, (to - from).Magnitude)
	part.CFrame = look * CFrame.new(0, -size.Y / 2, 0)
	part.Parent = parent
	return part
end

-- Draw `stood` (one of park.block's features). `place(across, height, downhill)`
-- answers where a point of the mountain is, in studs, in whatever the drawing is
-- stood in. Answers a Model named after the feature.
function features.draw(stood, place: (number, number, number) -> Vector3): Model
	local model = Instance.new("Model")
	model.Name = stood.id
	local like = Instance.new("WedgePart")
	dress(like, "Packed", features.PACKED, Enum.Material.Snow)
	like.CastShadow = true
	for _, corners in park.triangles(stood) do
		local a, b, c = corners[1], corners[2], corners[3]
		triangle(place(a[1], a[2], a[3]), place(b[1], b[2], b[3]), place(c[1], c[2], c[3]), like, model)
	end
	like:Destroy()
	local deck = stood.slide
	if deck then
		local from = place(stood.across, deck.near, deck.from)
		local to = place(stood.across, deck.far, deck.to)
		if stood.kind == "box" then
			along("Deck", Vector3.new((deck.right - deck.left) * K, BOX_DEPTH * K, 0), from, to,
				features.BOX, Enum.Material.SmoothPlastic, model)
		else
			along("Deck", Vector3.new(BAR * K, BAR * K, 0), from, to, features.RAIL, Enum.Material.Metal, model)
			local posts = math.max(2, math.floor((deck.to - deck.from) / POST_EVERY) + 1)
			for index = 0, posts - 1 do
				local share = index / (posts - 1)
				local downhill = deck.from + (deck.to - deck.from) * share
				local top = deck.near + (deck.far - deck.near) * share - BAR
				local foot = terrain3d.bareSnowHeight(stood.across, downhill, park.SNOW) - 0.3
				along("Post", Vector3.new(POST * K, POST * K, 0), place(stood.across, top, downhill),
					place(stood.across, foot, downhill), features.RAIL, Enum.Material.Metal, model)
			end
		end
	end
	local lip = stood.lip
	if lip then
		-- A line of colour across the lip, on the snow just short of it, as parks paint them.
		local function onLip(side: number): Vector3
			local across = stood.across + side * lip.half
			local downhill = lip.at + lip.skew * (across - stood.across) - LIP_BACK
			return place(across, park.height(across, downhill), downhill)
		end
		local line = along("Lip", Vector3.new(LIP_WIDE * K, LIP_THICK * K, 0), onLip(-1), onLip(1),
			features.LIP, Enum.Material.SmoothPlastic, model)
		line.CFrame *= CFrame.new(0, LIP_THICK * K / 2, 0)
	end
	for _, piece in stood.pieces do
		if piece.kind == "dome" then
			local ball = Instance.new("Part")
			dress(ball, "Ball", features.BALL, Enum.Material.SmoothPlastic)
			ball.Shape = Enum.PartType.Ball
			ball.Size = Vector3.one * piece.radius * 2 * K
			ball.CFrame = CFrame.new(place(piece.across, piece.centre, piece.downhill))
			ball.Parent = model
		end
	end
	return model
end

-- The features a stretch of hill draws, from `from` to `to` metres down it: each
-- counted where it ends, so it stands for as long as any of it is in sight
-- behind. Nil when no park stands.
function features.near(from: number, to: number)
	if not park.installed() then
		return nil
	end
	local found = {}
	for _, stood in park.between(from, to) do
		if stood.to >= from and stood.to < to then
			table.insert(found, stood)
		end
	end
	return found
end

return features
