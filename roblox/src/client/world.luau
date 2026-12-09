-- The mountain round the rider: the sections of the course src/mountain/course.js
-- says are in view, each with its snow, edge lines, scenery, side-hit flags and
-- (Roblox only) the park's features,
-- built a little each frame, stood where the origin says, and taken away behind.

local Workspace = game:GetService("Workspace")

local rules = require(script.Parent.rules)
local features = require(script.Parent.features)
local scenery = require(script.Parent.scenery)
local snow = require(script.Parent.snow)
local units = require(script.Parent.units)
local course = require(rules.mountain.course)
local terrain3d = require(rules.mountain.terrain3d)

local world = {}

local K = units.STUDS_PER_METRE
local LENGTH = course.CHUNK_LENGTH
-- How far the mountain stands ahead of the rider and behind, in metres.
world.AHEAD = 246
world.BEHIND = 24
-- The sections at the top of the hill that always stand: every run starts there,
-- and a rider who has gone a long way down comes back to it in one step.
world.TOP = 2
-- After a section that could not have its snow as a mesh, how many are laid in
-- wedges before a mesh is asked for again.
world.ASK_AGAIN = 4
-- Metres of edge line to a strip.
local EDGE_STEP = 3
-- A flag before each side hit's lip and one where it lands: metres from the lip,
-- the pole's height, and how far outside the edge line it stands.
local FLAGS = {
	{ name = "JumpFlag", from = -3, height = 1.75, colour = scenery.JUMP },
	{ name = "LandingFlag", from = 26, height = 1.2, colour = scenery.LANDING },
}
local FLAG_OUTSIDE = 1.2

-- A place on the mountain in the studs of the section that starts at `start`: on
-- the hill's own snow (the park, if one stands, is drawn on it by client/features).
local function within(base: number, start: number, across: number, downhill: number): Vector3
	return Vector3.new(across * K, (terrain3d.bareSnowHeight(across, downhill) - base) * K, (start - downhill) * K)
end

local function furnish(model: Model, chunk, base: number)
	local start = chunk.index * LENGTH
	for _, stood in features.near(start, start + LENGTH) or {} do
		features.draw(stood, function(across: number, height: number, downhill: number): Vector3
			return Vector3.new(across * K, (height - base) * K, (start - downhill) * K)
		end).Parent = model
	end
	for _, side in { -1, 1 } do
		local across = side * course.COURSE_HALF_WIDTH
		for step = 0, LENGTH / EDGE_STEP - 1 do
			local near = start + step * EDGE_STEP
			scenery.edge(within(base, start, across, near), within(base, start, across, near + EDGE_STEP), model)
		end
	end
	for _, prop in chunk.scenery do
		local stood = if prop.kind == "rock" then scenery.rock(prop.size) else scenery.pine(prop.size)
		local turn = ((prop.x * 12.9898 + prop.z * 78.233) % 1) * 2 * math.pi
		stood:PivotTo(CFrame.new(within(base, start, prop.x, prop.z)) * CFrame.Angles(0, turn, 0))
		stood.Parent = model
	end
	local first = math.max(0, math.ceil((start - 26 - terrain3d.SIDE_HIT_FIRST_LIP) / terrain3d.SIDE_HIT_SPACING))
	local last = math.floor((start + LENGTH + 3 - terrain3d.SIDE_HIT_FIRST_LIP) / terrain3d.SIDE_HIT_SPACING)
	for id = first, last do
		local hit = terrain3d.sideHitFeatureAt(id)
		for _, flag in FLAGS do
			local downhill = hit.lip + flag.from
			if downhill >= start and downhill < start + LENGTH then
				local stood = scenery.flag(flag.name, hit.side, flag.height, flag.colour)
				stood:PivotTo(CFrame.new(within(base, start, hit.side * (course.COURSE_HALF_WIDTH + FLAG_OUTSIDE), downhill)))
				stood.Parent = model
			end
		end
	end
end

-- `options.parent` is where it stands (the Workspace), `options.slice` the seconds
-- of building it does in a frame and `options.rush` the seconds while the snow
-- under the rider or just ahead is missing, `options.snow = "wedges"` lays the
-- snow without a mesh. (`options.lay` and `options.warn` are `snow.build` and
-- `warn` unless a test gives its own.)
function world.create(seed: number, origin, options: { parent: Instance?, slice: number?, rush: number?, snow: string?,
	lay: any, warn: ((string) -> ())? }?)
	local given = options or {}
	local folder = Instance.new("Folder")
	folder.Name = "SlopeBloxWorld"
	folder.Parent = given.parent or Workspace

	local self = { folder = folder, slice = given.slice or 0.004, rush = given.rush or 0.012 }
	local lay = given.lay or snow.build
	local say = given.warn or warn
	local pressing = true
	local wedgesFor = 0
	local saidNoMesh = false
	local sections: { [number]: any } = {}
	local wanted: { [number]: any } = {}
	local queue: { number } = {}
	local building: number? = nil
	local working = false
	local destroyed = false
	local snowKind = given.snow

	local function place(section, index: number)
		section.model:PivotTo(CFrame.new(origin.toStuds(0, section.base, index * LENGTH)))
		section.version = origin.version
	end

	local function remove(index: number)
		local section = sections[index]
		sections[index] = nil
		section.model:Destroy()
		if section.editable then
			section.editable:Destroy()
		end
	end

	-- The seconds of building a frame is given now.
	function self.allowance(): number
		return if pressing then math.max(self.slice, self.rush) else self.slice
	end

	local function build(chunk)
		local deadline = os.clock() + self.allowance()
		local function pace()
			if os.clock() >= deadline then
				task.wait()
				deadline = os.clock() + self.allowance()
			end
		end
		local model = Instance.new("Model")
		model.Name = "Section" .. chunk.index
		model.WorldPivot = CFrame.identity
		local kind = snowKind
		if not kind and wedgesFor > 0 then
			kind = "wedges"
			wedgesFor -= 1
		end
		local laid = lay(chunk.index, model, kind, pace)
		if laid.kind == "wedges" and not kind then
			-- No mesh to be had just now. Wedges are the heaviest snow there is, so it is
			-- said, and a mesh is asked for again a few sections on.
			wedgesFor = world.ASK_AGAIN
			if not saidNoMesh then
				saidNoMesh = true
				say("SlopeBlox: the snow could not be made as a mesh, so it is laid in wedges (heavier). "
					.. "In a published place this is Game Settings > Security > Allow Mesh / Image APIs.")
			end
		end
		pace()
		furnish(model, chunk, laid.base)
		return { model = model, base = laid.base, editable = laid.editable }
	end

	local function work()
		working = true
		while not destroyed and #queue > 0 do
			local index = table.remove(queue, 1) :: number
			local chunk = wanted[index]
			if chunk and not sections[index] then
				building = index
				local built, section = pcall(build, chunk)
				building = nil
				if not built then
					warn("SlopeBlox: section " .. index .. " could not be built: " .. tostring(section))
				elseif destroyed or not wanted[index] then
					sections[index] = section
					remove(index)
				else
					place(section, index)
					section.model.Parent = folder
					sections[index] = section
				end
			end
		end
		working = false
	end

	-- Stand the mountain round this place down the hill.
	function self.update(downhill: number)
		if destroyed then
			return
		end
		wanted = {}
		for _, chunk in course.visibleSlopeChunks(0, (world.TOP - 1) * LENGTH, { seed = seed }) do
			wanted[chunk.index] = chunk
		end
		local here: number? = nil
		for _, chunk in course.visibleSlopeChunks(math.max(0, downhill - world.BEHIND), world.AHEAD + world.BEHIND, { seed = seed }) do
			wanted[chunk.index] = chunk
			-- The first of them is the one just behind the rider.
			here = here or chunk.index
		end
		-- Is there snow under the rider, and for the next moment's riding?
		pressing = false
		if here then
			for index = here, here + 2 do
				if wanted[index] and not sections[index] then
					pressing = true
				end
			end
		end
		for index, section in sections do
			if not wanted[index] then
				remove(index)
			elseif section.version ~= origin.version then
				place(section, index)
			end
		end
		table.clear(queue)
		for index in wanted do
			if not sections[index] and index ~= building then
				table.insert(queue, index)
			end
		end
		-- Nearest the rider first.
		table.sort(queue, function(a, b)
			return math.abs(a * LENGTH - downhill) < math.abs(b * LENGTH - downhill)
		end)
		if #queue > 0 and not working then
			task.spawn(work)
		end
	end

	-- The sections standing, top of the hill first.
	function self.indices(): { number }
		local indices = {}
		for index in sections do
			table.insert(indices, index)
		end
		table.sort(indices)
		return indices
	end

	function self.busy(): boolean
		return not destroyed and (working or #queue > 0)
	end

	function self.destroy()
		destroyed = true
		table.clear(queue)
		for index in table.clone(sections) do
			remove(index)
		end
		folder:Destroy()
	end

	return self
end

return world
