-- The mountain as the scene shows it: sections of snow at the rules' own heights,
-- the course's edge lines, the seed's scenery and the side hits' flags, standing
-- round the rider and nowhere else.

local expect = require(script.Parent.expect)
local client = script.Parent.Parent.SlopeBloxClient
local origin = require(client.origin)
local snow = require(client.snow)
local units = require(client.units)
local world = require(client.world)
local shared = script.Parent.Parent.SlopeBlox
local course = require(shared.mountain.course)
local terrain3d = require(shared.mountain.terrain3d)

local K = units.STUDS_PER_METRE
local LENGTH = course.CHUNK_LENGTH

-- A world built off to one side (nothing is drawn), with no pauses between rows.
local function stood(seed: number, options: { [string]: any }?)
	local middle = origin.create()
	local given = { parent = Instance.new("Folder"), slice = math.huge }
	for key, value in options or {} do
		given[key] = value
	end
	return world.create(seed, middle, given), middle
end

local function settled(mountain)
	local waited = 0
	while mountain.busy() do
		waited += task.wait()
		if waited > 60 then
			error("the mountain was still being built after a minute", 2)
		end
	end
end

local function wantedAt(downhill: number, seed: number): { number }
	local indices = {}
	for _, chunk in course.visibleSlopeChunks(math.max(0, downhill - world.BEHIND), world.AHEAD + world.BEHIND, { seed = seed }) do
		table.insert(indices, chunk.index)
	end
	return indices
end

-- What stands with the rider at `downhill`: the sections round them, and the top
-- of the hill, where every run starts.
local function standingAt(downhill: number, seed: number): { number }
	local indices = wantedAt(downhill, seed)
	local top = wantedAt(0, seed)
	for place = 1, world.TOP do
		if not table.find(indices, top[place]) then
			table.insert(indices, top[place])
		end
	end
	table.sort(indices)
	return indices
end

return {
	["a section's snow is sampled from the rules: fine across the run, coarse out on the shoulders"] = function()
		local grid = snow.grid(3)
		expect.equal(grid.start, 3 * LENGTH)
		expect.equal(grid.rows, 48)
		expect.equal(grid.across[1], -(course.COURSE_HALF_WIDTH + snow.SHOULDER))
		expect.equal(grid.across[#grid.across], course.COURSE_HALF_WIDTH + snow.SHOULDER)
		local fine, coarse = 0, 0
		for column = 2, #grid.across do
			local gap = grid.across[column] - grid.across[column - 1]
			expect.truthy(gap > 0, "samples run left to right")
			local inside = math.abs(grid.across[column]) <= course.COURSE_HALF_WIDTH
				and math.abs(grid.across[column - 1]) <= course.COURSE_HALF_WIDTH
			if inside then
				expect.equal(gap, 0.5, "half a metre apart on the run")
				fine += 1
			else
				expect.truthy(gap <= 2.5, "at most two and a half metres apart beside it")
				coarse += 1
			end
		end
		expect.equal(fine, 4 * course.COURSE_HALF_WIDTH)
		expect.truthy(coarse >= 20, "shoulders")
		for row = 1, grid.rows + 1 do
			expect.equal(grid.downhill[row], grid.start + (row - 1) / grid.rows * LENGTH)
			for column = 1, #grid.across, 7 do
				expect.equal(grid.heights[row][column], terrain3d.snowSurfaceHeight(grid.across[column], grid.downhill[row]))
			end
		end
		expect.equal(grid.base, terrain3d.snowSurfaceHeight(0, grid.start))
	end,

	["neighbouring sections meet: the last row of one is the first row of the next"] = function()
		local upper, lower = snow.grid(4), snow.grid(5)
		expect.equal(upper.downhill[upper.rows + 1], lower.downhill[1])
		for column = 1, #upper.across do
			expect.equal(upper.heights[upper.rows + 1][column], lower.heights[1][column])
		end
	end,

	["the snow's mesh has a corner at every sample, in studs from the section's start, facing up"] = function()
		local grid = snow.grid(2)
		local built = snow.mesh(grid)
		expect.truthy(built, "Studio gives out meshes to edit")
		local editable = built.editable
		local columns = #grid.across
		local vertices = editable:GetVertices()
		expect.equal(#vertices, columns * (grid.rows + 1))
		expect.equal(#editable:GetFaces(), (columns - 1) * grid.rows * 2)
		for _, at in { { 1, 1 }, { 1, columns }, { 20, 61 }, { grid.rows + 1, 1 }, { grid.rows + 1, columns } } do
			local row, column = at[1], at[2]
			local place = editable:GetPosition(vertices[(row - 1) * columns + column]) + built.centre
			local wanted = Vector3.new(grid.across[column] * K, (grid.heights[row][column] - grid.base) * K,
				-(grid.downhill[row] - grid.start) * K)
			expect.truthy((place - wanted).Magnitude < 1e-3, `row {row} column {column}: {place} for {wanted}`)
		end
		-- Laid about its own middle, so the part's box holds it.
		expect.truthy(math.abs(built.centre.X) < 1e-6 and math.abs(built.centre.Z + LENGTH * K / 2) < 1e-6, "its middle")
		for _, face in editable:GetFaces() do
			local corners = editable:GetFaceVertices(face)
			local a, b, c = editable:GetPosition(corners[1]), editable:GetPosition(corners[2]), editable:GetPosition(corners[3])
			if (b - a):Cross(c - a).Y <= 0 then
				error("a face of the snow faces down")
			end
		end
		editable:Destroy()
	end,

	["the drawn snow's height can be asked anywhere, and is the mesh's own: on the flat of whichever triangle is there"] = function()
		local grid = snow.grid(2)
		local built = snow.mesh(grid)
		local editable = built.editable
		local faces = editable:GetFaces()
		local checked = 0
		for index = 1, #faces, 37 do
			local corners = editable:GetFaceVertices(faces[index])
			local middle = (editable:GetPosition(corners[1]) + editable:GetPosition(corners[2])
				+ editable:GetPosition(corners[3])) / 3 + built.centre
			-- In the section's studs: across is +X, down the hill is -Z, up from the grid's base.
			local across, downhill = middle.X / K, grid.start - middle.Z / K
			expect.near(snow.drawnHeight(across, downhill), middle.Y / K + grid.base, 1e-4,
				`the face over {across}, {downhill}`)
			checked += 1
		end
		expect.truthy(checked > 200, "faces all over the section, shoulders too")
		-- And at a sample it is the sample.
		expect.near(snow.drawnHeight(grid.across[40], grid.downhill[7]), grid.heights[7][40], 1e-9)
		editable:Destroy()
	end,

	["laid snow is the place's own content: the mesh it was made from is let go, and its budget with it"] = function()
		-- A player's device may hold only a few editable meshes at once (eight of these,
		-- measured in a Studio play test), and the hill needs nine sections standing.
		local parent = Instance.new("Folder")
		local laid = snow.build(3, parent)
		expect.equal(laid.kind, "mesh")
		expect.equal(laid.editable, nil, "no editable mesh is kept")
		local part = parent.Snow
		expect.equal(part.MeshContent.SourceType, Enum.ContentSourceType.Opaque)
		local grid = snow.grid(3)
		expect.near(part.Size.X, (grid.across[#grid.across] - grid.across[1]) * K, 0.01, "as wide as the hill")
		expect.near(part.Size.Z, LENGTH * K, 0.01, "and as long as a section")
		parent:Destroy()
	end,

	["the sections round the rider stand, and the ones left behind are taken away"] = function()
		local mountain = stood(7)
		mountain.update(1000)
		settled(mountain)
		expect.deepNear(mountain.indices(), standingAt(1000, 7), 0)
		local first = mountain.folder:FindFirstChild("Section" .. wantedAt(1000, 7)[1])
		expect.truthy(first, "the section just behind the rider stands")

		mountain.update(1000 + 5 * LENGTH)
		expect.equal(first.Parent, nil, "it is gone as soon as it is left behind")
		settled(mountain)
		expect.deepNear(mountain.indices(), standingAt(1000 + 5 * LENGTH, 7), 0)
		expect.equal(#mountain.folder:GetChildren(), #mountain.indices())
		mountain.destroy()
	end,

	["the top of the hill stays standing however far down the rider is, so the next run starts on snow"] = function()
		local mountain = stood(7)
		expect.equal(world.TOP, 2)
		local top = wantedAt(0, 7)
		mountain.update(3000)
		settled(mountain)
		for place = 1, world.TOP do
			expect.truthy(mountain.folder:FindFirstChild("Section" .. top[place]), `section {top[place]}, at the top, stands`)
		end
		expect.equal(mountain.folder:FindFirstChild("Section" .. top[world.TOP + 1]), nil, "and no more of the top than that")
		expect.equal(#mountain.indices(), #wantedAt(3000, 7) + world.TOP)
		mountain.destroy()
	end,

	["while the snow under the rider or just ahead of them is not standing the hill is built in a hurry, and at its easy pace after"] = function()
		local mountain = stood(7, { slice = 0.02, rush = 0.5 })
		mountain.update(0)
		expect.equal(mountain.allowance(), 0.5, "nothing stands yet")
		settled(mountain)
		mountain.update(0)
		expect.equal(mountain.allowance(), 0.02, "all round the rider stands")
		-- A place the builder has not reached: riding faster than it builds, or a new place.
		mountain.update(2000)
		expect.equal(mountain.allowance(), 0.5)
		settled(mountain)
		mountain.update(2000)
		expect.equal(mountain.allowance(), 0.02)
		mountain.destroy()
	end,

	["where no mesh can be had the hill says so once, lays wedges, and asks again a few sections on"] = function()
		local asked, said = {}, {}
		local mountain = stood(7, {
			-- A device that will give out no mesh: asked for one, it lays wedges.
			lay = function(index, parent, kind)
				table.insert(asked, kind or "mesh")
				return { kind = "wedges", base = terrain3d.snowSurfaceHeight(0, index * LENGTH) }
			end,
			warn = function(message)
				table.insert(said, message)
			end,
		})
		mountain.update(0)
		settled(mountain)
		mountain.update(1000)
		settled(mountain)
		expect.truthy(#asked >= 8, `{#asked} sections laid`)
		expect.equal(asked[1], "mesh")
		local meshes = 0
		for place, kind in asked do
			meshes += if kind == "mesh" then 1 else 0
			if kind == "mesh" and place > 1 then
				expect.equal(place % (world.ASK_AGAIN + 1), 1, `asked again at section {place}`)
			end
		end
		expect.equal(meshes, math.ceil(#asked / (world.ASK_AGAIN + 1)), "a mesh is asked for again every few sections, not never")
		expect.equal(#said, 1)
		expect.truthy(string.find(said[1], "Allow Mesh", 1, true), said[1])
		mountain.destroy()
	end,

	["each section stands where the origin says, and is stood again when the origin moves"] = function()
		local mountain, middle = stood(7)
		mountain.update(0)
		settled(mountain)
		local section = mountain.folder.Section2
		local base = terrain3d.snowSurfaceHeight(0, 2 * LENGTH)
		expect.truthy((section:GetPivot().Position - middle.toStuds(0, base, 2 * LENGTH)).Magnitude < 1e-3, "section 2")
		-- The snow under a place on the run is at the rules' height there.
		local mesh = section.Snow
		expect.truthy(mesh:IsA("MeshPart"), "snow in one piece")
		expect.truthy((mesh.Position.X) < 1e-3 and math.abs(mesh.Position.Z - (section:GetPivot().Position.Z - LENGTH * K / 2)) < 1e-3,
			"the snow lies down the hill from the section's start")

		expect.equal(middle.recenter(0, 5 * LENGTH), true)
		mountain.update(5 * LENGTH)
		settled(mountain)
		for _, index in mountain.indices() do
			local model = mountain.folder["Section" .. index]
			local wanted = middle.toStuds(0, terrain3d.snowSurfaceHeight(0, index * LENGTH), index * LENGTH)
			expect.truthy((model:GetPivot().Position - wanted).Magnitude < 1e-3, `section {index} after the move`)
		end
		mountain.destroy()
	end,

	["a section carries the course's edge lines and the seed's scenery, each standing on the snow"] = function()
		local mountain, middle = stood(21)
		mountain.update(0)
		settled(mountain)
		local section = mountain.folder.Section1
		local edges = 0
		for _, child in section:GetChildren() do
			if child.Name == "Edge" then
				edges += 1
				local across = (child.Position.X / K)
				expect.near(math.abs(across), course.COURSE_HALF_WIDTH, 0.01, "an edge line's place across")
			end
		end
		expect.truthy(edges >= 8, "edge lines down both sides")

		local chunk = course.createSlopeChunk(1, { seed = 21 })
		local props = {}
		for _, child in section:GetChildren() do
			if child.Name == "Pine" or child.Name == "Rock" then
				table.insert(props, child)
			end
		end
		expect.equal(#props, #chunk.scenery)
		for _, prop in chunk.scenery do
			local wanted = middle.toStuds(prop.x, terrain3d.snowSurfaceHeight(prop.x, prop.z), prop.z)
			local found = false
			for _, child in props do
				if child.Name == (if prop.kind == "rock" then "Rock" else "Pine")
					and (child:GetPivot().Position - wanted).Magnitude < 1e-2 then
					found = true
				end
			end
			expect.truthy(found, `a {prop.kind} at {prop.x}, {prop.z}`)
		end
		-- Another seed, other scenery; the snow is the same for everyone.
		local other = stood(22)
		other.update(0)
		settled(other)
		expect.truthy(#course.createSlopeChunk(1, { seed = 22 }).scenery > 0, "scenery")
		local same = true
		for index, prop in course.createSlopeChunk(1, { seed = 22 }).scenery do
			same = same and chunk.scenery[index] ~= nil and chunk.scenery[index].x == prop.x
		end
		expect.equal(same, false)
		other.destroy()
		mountain.destroy()
	end,

	["every side hit has a flag before its lip and one where it lands, beside the run"] = function()
		local mountain, middle = stood(7)
		mountain.update(60)
		settled(mountain)
		local hit = terrain3d.sideHitFeatureAt(0)
		for _, flag in { { "JumpFlag", hit.lip - 3 }, { "LandingFlag", hit.lip + 26 } } do
			local section = mountain.folder["Section" .. math.floor(flag[2] / LENGTH)]
			local across = hit.side * (course.COURSE_HALF_WIDTH + 1.2)
			local wanted = middle.toStuds(across, terrain3d.snowSurfaceHeight(across, flag[2]), flag[2])
			local found = false
			for _, child in section:GetChildren() do
				found = found or (child.Name == flag[1] and (child:GetPivot().Position - wanted).Magnitude < 1e-2)
			end
			expect.truthy(found, `{flag[1]} at {flag[2]} m`)
		end
		mountain.destroy()
	end,

	["a mesh that is handed out but may not be edited is no mesh: it is let go, and wedges are laid"] = function()
		-- A place saved to Roblox without Game Settings > Security > Allow Mesh / Image
		-- APIs, in a play test: a mesh is handed out, and everything asked of it refused.
		local letGo = 0
		local function refused()
			error("EditableMesh is not accessible. Go to the Security Tab in Experience Settings to enable this API.")
		end
		local function locked()
			return { AddVertex = refused, AddTriangle = refused, Destroy = function()
				letGo += 1
			end }
		end
		expect.equal(snow.mesh(snow.grid(2), nil, locked), nil, "no mesh")
		expect.equal(letGo, 1, "what was handed out is let go: a device holds only a few")
		local parent = Instance.new("Folder")
		local laid = snow.build(3, parent, nil, nil, locked)
		expect.equal(laid.kind, "wedges")
		expect.truthy(parent:FindFirstChild("SnowWedges"), "wedges on the hill")
		expect.equal(parent:FindFirstChild("Snow"), nil)
		expect.equal(letGo, 2)
		parent:Destroy()
	end,

	["where no mesh can be had the snow is laid in wedges instead, on the same hill"] = function()
		local mountain = stood(7, { snow = "wedges" })
		mountain.update(0)
		settled(mountain)
		local section = mountain.folder.Section0
		expect.equal(section:FindFirstChild("Snow"), nil)
		local grid = snow.grid(0, snow.COARSE)
		-- The hill's own range of heights in this section, in studs from where it is hung.
		local low, high = math.huge, -math.huge
		for _, line in grid.heights do
			for _, height in line do
				low = math.min(low, (height - grid.base) * K)
				high = math.max(high, (height - grid.base) * K)
			end
		end
		local wedges = 0
		local bottom, top = math.huge, -math.huge
		for _, child in section.SnowWedges:GetChildren() do
			expect.truthy(child:IsA("WedgePart"), "a wedge")
			wedges += 1
			bottom = math.min(bottom, child.Position.Y)
			top = math.max(top, child.Position.Y)
		end
		expect.equal(wedges, (#grid.across - 1) * grid.rows * 4)
		expect.truthy(top <= high + 0.2 and top > high - 4 * K, `the highest wedge ({top}) is at the hill's highest ({high})`)
		expect.truthy(bottom >= low - 0.2 and bottom < low + 4 * K, `and the lowest ({bottom}) at its lowest ({low})`)
		mountain.destroy()
	end,

	["destroyed, nothing of it is left and nothing more is built"] = function()
		local mountain = stood(7)
		mountain.update(0)
		mountain.destroy()
		expect.equal(mountain.folder.Parent, nil)
		expect.equal(mountain.busy(), false)
		expect.deepNear(mountain.indices(), {}, 0)
	end,
}
