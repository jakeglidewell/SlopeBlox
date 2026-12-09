-- A section of the mountain's snow, as the scene shows it: the rules' own heights
-- sampled on the grid src/mountain/world3d.js uses (fine across the run, coarse out
-- under the scenery) and made into one mesh. Where Roblox will not give out a mesh
-- to edit (a device out of memory for them, or a place with them switched off) the
-- same hill is laid in wedges on a coarser grid.
--
-- Everything is in studs from the section's own start: across is +X, up is +Y
-- from the snow's height in the middle of the run there, down the hill is -Z.

local AssetService = game:GetService("AssetService")

local rules = require(script.Parent.rules)
local units = require(script.Parent.units)
local course = require(rules.mountain.course)
local snoweffects = require(rules.mountain.snoweffects)
local terrain3d = require(rules.mountain.terrain3d)

local snow = {}

local K = units.STUDS_PER_METRE
local LENGTH = course.CHUNK_LENGTH

-- Snow that carries on past each edge line, under the scenery, in metres.
snow.SHOULDER = 31
-- The grid of the mesh: rows down a section, and metres between samples across.
snow.FINE = table.freeze({ rows = 48, run = 0.5, shoulder = 2.5 })
-- And of the wedges, four to a square.
snow.COARSE = table.freeze({ rows = 12, run = 3, shoulder = 7.75 })
snow.COLOUR = Color3.fromRGB(236, 243, 246)
local WEDGE_THICKNESS = 0.2

type Pace = (() -> ())?

local function samplesAcross(spacing): { number }
	local half = math.ceil(course.COURSE_HALF_WIDTH * 2) / 2
	local outer = half + snow.SHOULDER
	local beside = {}
	local across = half + spacing.shoulder
	while across < outer do
		table.insert(beside, across)
		across += spacing.shoulder
	end
	local samples = { -outer }
	for index = #beside, 1, -1 do
		table.insert(samples, -beside[index])
	end
	for step = 0, math.floor(2 * half / spacing.run + 1e-8) do
		table.insert(samples, -half + step * spacing.run)
	end
	for _, value in beside do
		table.insert(samples, value)
	end
	table.insert(samples, outer)
	return samples
end

-- The heights of section `index`: `heights[row][column]` in metres at
-- `across[column]`, `downhill[row]`; `base` is the height the section is hung from.
function snow.grid(index: number, spacing: typeof(snow.FINE)?, pace: Pace)
	local given = spacing or snow.FINE
	local across = samplesAcross(given)
	local start = index * LENGTH
	local downhill, heights = table.create(given.rows + 1), table.create(given.rows + 1)
	for row = 0, given.rows do
		local distance = start + row / given.rows * LENGTH
		local line = table.create(#across)
		for column, place in across do
			line[column] = terrain3d.bareSnowHeight(place, distance)
		end
		downhill[row + 1] = distance
		heights[row + 1] = line
		if pace then
			pace()
		end
	end
	return {
		index = index, start = start, rows = given.rows, across = across, downhill = downhill, heights = heights,
		base = terrain3d.bareSnowHeight(0, start),
	}
end

-- The height of the snow as the mesh draws it, in metres, at any place on the
-- mountain: flat between the samples, where the rules' own snow curves. What is
-- laid on the snow (the trench a board leaves) is laid on this.
local FINE_ACROSS
function snow.drawnHeight(across: number, downhill: number): number
	FINE_ACROSS = FINE_ACROSS or samplesAcross(snow.FINE)
	local samples = FINE_ACROSS
	local column = 1
	local low, high = 1, #samples - 1
	while low <= high do
		local middle = (low + high) // 2
		if samples[middle] <= across then
			column = middle
			low = middle + 1
		else
			high = middle - 1
		end
	end
	local left, right = samples[column], samples[column + 1]
	local step = LENGTH / snow.FINE.rows
	local near = math.floor(downhill / step) * step
	return snoweffects.drawnCellHeight(
		terrain3d.bareSnowHeight(left, near), terrain3d.bareSnowHeight(right, near),
		terrain3d.bareSnowHeight(left, near + step), terrain3d.bareSnowHeight(right, near + step),
		(across - left) / (right - left), (downhill - near) / step)
end

-- A sample's place in the section, in studs.
local function corner(grid, row: number, column: number): Vector3
	return Vector3.new(grid.across[column] * K, (grid.heights[row][column] - grid.base) * K,
		(grid.start - grid.downhill[row]) * K)
end

-- The grid as a mesh to edit, laid about its own middle (`centre`, in the
-- section's studs) so that the part made of it holds it. Nil when none can be had.
-- (`make` hands out the mesh: Roblox's own, unless a test gives another.)
function snow.mesh(grid, pace: Pace, make: (() -> any)?)
	local editable
	local made = pcall(function()
		editable = if make then make() else AssetService:CreateEditableMesh()
	end)
	if not made or not editable then
		return nil
	end
	local columns = #grid.across
	local low, high = math.huge, -math.huge
	for _, line in grid.heights do
		for _, height in line do
			low = math.min(low, height)
			high = math.max(high, height)
		end
	end
	local centre = Vector3.new((grid.across[1] + grid.across[columns]) / 2 * K,
		((low + high) / 2 - grid.base) * K, -LENGTH * K / 2)
	-- A mesh can be handed out and still not be ours to edit: in a play test of a
	-- place saved to Roblox without Game Settings > Security > Allow Mesh / Image
	-- APIs, everything asked of it is refused. Then it is no mesh, and it is let
	-- go: a device holds only a few.
	local filled = pcall(function()
		local ids = table.create(columns * (grid.rows + 1))
		for row = 1, grid.rows + 1 do
			for column = 1, columns do
				ids[(row - 1) * columns + column] = editable:AddVertex(corner(grid, row, column) - centre)
			end
			if pace then
				pace()
			end
		end
		-- Two triangles to a square, wound to face up.
		for row = 1, grid.rows do
			for column = 1, columns - 1 do
				local near, far = (row - 1) * columns + column, row * columns + column
				editable:AddTriangle(ids[near], ids[near + 1], ids[far])
				editable:AddTriangle(ids[near + 1], ids[far + 1], ids[far])
			end
			if pace then
				pace()
			end
		end
	end)
	if not filled then
		pcall(function()
			editable:Destroy()
		end)
		return nil
	end
	return { editable = editable, centre = centre }
end

local function dress(part: BasePart)
	part.Anchored = true
	part.CanCollide = false
	part.CanQuery = false
	part.CanTouch = false
	part.CastShadow = false
	part.Color = snow.COLOUR
	part.Material = Enum.Material.Snow
end

-- The mesh as a part, standing in the section, and the editable mesh it still
-- needs (nil when it needs none). No part at all when Roblox will not make one.
--
-- A device may hold only a few editable meshes at once: in a Studio play test,
-- eight of a section's, with nine sections to stand. So a finished mesh is
-- turned into the place's own content, which has no such budget, and let go; only
-- where Roblox will not do that does the part keep its editable mesh.
local function meshPart(built): (MeshPart?, EditableMesh?)
	local editable: EditableMesh? = built.editable
	local content = Content.fromObject(built.editable)
	local kept, result, own = pcall(function()
		return AssetService:CreateDataModelContentAsync(content)
	end)
	if kept and result == Enum.CreateContentResult.Success then
		content = own
		editable = nil
	end
	local part
	local made = pcall(function()
		part = AssetService:CreateMeshPartAsync(content, { CollisionFidelity = Enum.CollisionFidelity.Box })
	end)
	if not made or not part then
		return nil, nil
	end
	if not editable then
		built.editable:Destroy()
	end
	part.Name = "Snow"
	dress(part)
	part.CFrame = CFrame.new(built.centre)
	return part, editable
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
	local right = ac:Cross(ab).Unit
	local up = bc:Cross(right).Unit
	local back = bc.Unit
	local height = math.abs(ab:Dot(up))
	local first = like:Clone()
	first.Size = Vector3.new(WEDGE_THICKNESS, height, math.abs(ab:Dot(back)))
	first.CFrame = CFrame.fromMatrix((a + b) / 2, right, up, back)
	first.Parent = parent
	local second = like:Clone()
	second.Size = Vector3.new(WEDGE_THICKNESS, height, math.abs(ac:Dot(back)))
	second.CFrame = CFrame.fromMatrix((a + c) / 2, -right, up, -back)
	second.Parent = parent
end

local function wedges(index: number, pace: Pace): Model
	local grid = snow.grid(index, snow.COARSE, pace)
	local laid = Instance.new("Model")
	laid.Name = "SnowWedges"
	local like = Instance.new("WedgePart")
	dress(like)
	for row = 1, grid.rows do
		for column = 1, #grid.across - 1 do
			local near, beside = corner(grid, row, column), corner(grid, row, column + 1)
			local far, across = corner(grid, row + 1, column), corner(grid, row + 1, column + 1)
			triangle(near, beside, far, like, laid)
			triangle(beside, across, far, like, laid)
		end
		if pace then
			pace()
		end
	end
	like:Destroy()
	return laid
end

-- Lay section `index`'s snow in `parent`. `kind` "wedges" skips the mesh. `pace`
-- is called between rows, for a caller that spreads the work over frames.
-- Answers which it laid, the grid's `base`, and the editable mesh to let go of with
-- the section, if the snow still needs one.
function snow.build(index: number, parent: Instance, kind: string?, pace: Pace, make: (() -> any)?)
	if kind ~= "wedges" then
		local grid = snow.grid(index, snow.FINE, pace)
		local built = snow.mesh(grid, pace, make)
		if built then
			local part, editable = meshPart(built)
			if part then
				part.Parent = parent
				return { kind = "mesh", base = grid.base, editable = editable }
			end
			built.editable:Destroy()
		end
	end
	wedges(index, pace).Parent = parent
	return { kind = "wedges", base = terrain3d.bareSnowHeight(0, index * LENGTH) }
end

return snow
