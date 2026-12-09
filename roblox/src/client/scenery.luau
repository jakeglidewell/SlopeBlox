-- What stands on the snow beside the run, after src/mountain/world3d.js: pines and
-- rocks, the course's edge lines, and the flags by each side hit. Plain parts, in
-- studs, each model with its foot at its own pivot.

local units = require(script.Parent.units)

local scenery = {}

local K = units.STUDS_PER_METRE

local BARK = Color3.fromRGB(94, 72, 56)
local NEEDLES = { Color3.fromRGB(36, 82, 68), Color3.fromRGB(44, 96, 76), Color3.fromRGB(56, 110, 84) }
local ROCK = Color3.fromRGB(105, 123, 131)
local ROCK_SHADE = Color3.fromRGB(78, 98, 108)
local EDGE = Color3.fromRGB(121, 173, 184)
scenery.JUMP = Color3.fromRGB(217, 108, 80)
scenery.LANDING = Color3.fromRGB(61, 135, 147)

local function make(class: string, name: string, size: Vector3, at: CFrame, colour: Color3, parent: Instance, shadow: boolean?)
	local part = Instance.new(class) :: BasePart
	part.Name = name
	part.Anchored = true
	part.CanCollide = false
	part.CanQuery = false
	part.CanTouch = false
	part.CastShadow = shadow == true
	part.Material = Enum.Material.SmoothPlastic
	part.Color = colour
	part.Size = size
	part.CFrame = at
	part.Parent = parent
	return part
end

-- An upright cylinder: Roblox's lie along X.
local function post(name: string, radius: number, height: number, middle: Vector3, colour: Color3, parent: Instance, shadow: boolean?)
	return make("Part", name, Vector3.new(height, radius * 2, radius * 2),
		CFrame.new(middle) * CFrame.Angles(0, 0, math.pi / 2), colour, parent, shadow)
end

local function footed(name: string): Model
	local model = Instance.new("Model")
	model.Name = name
	model.WorldPivot = CFrame.identity
	return model
end

-- A four-sided cone: four corner wedges, their high corners together on the axis.
local function cone(radius: number, height: number, middle: Vector3, colour: Color3, parent: Instance)
	for quarter = 0, 3 do
		make("CornerWedgePart", "Needles", Vector3.new(radius, height, radius),
			CFrame.new(middle) * CFrame.Angles(0, quarter * math.pi / 2, 0) * CFrame.new(-radius / 2, 0, radius / 2),
			colour, parent, true)
	end
end

function scenery.pine(size: number): Model
	local tree = footed("Pine")
	local height = 3.9 * size * K
	post("Trunk", 0.13 * size * K, height * 0.38, Vector3.new(0, height * 0.19, 0), BARK, tree, true)
	for tier = 0, 2 do
		cone((1.15 - tier * 0.22) * size * K, (2.2 - tier * 0.15) * size * K,
			Vector3.new(0, (1.5 + tier * 0.8) * size * K, 0), NEEDLES[tier + 1], tree)
	end
	return tree
end

function scenery.rock(size: number): Model
	local rock = footed("Rock")
	local scale = size * K
	local main = make("Part", "Stone", Vector3.new(2.06, 1.17, 1.58) * 0.8 * scale,
		CFrame.new(0, 0.48 * scale, 0) * CFrame.Angles(0.18, 0.47, -0.11), ROCK, rock, true)
	main.Material = Enum.Material.Slate
	local side = make("Part", "Stone", Vector3.new(0.94, 0.62, 0.94) * 0.8 * scale,
		CFrame.new(0.52 * scale, 0.28 * scale, 0.2 * scale) * CFrame.Angles(0.3, 0.9, 0.2), ROCK_SHADE, rock, true)
	side.Material = Enum.Material.Slate
	return rock
end

-- A pole `height` metres tall with a pennant flying toward the run (`side` is -1
-- on the left of the run, 1 on the right).
function scenery.flag(name: string, side: number, height: number, colour: Color3): Model
	local flag = footed(name)
	post("Pole", 0.035 * K, height * K, Vector3.new(0, height * K / 2, 0), ROCK_SHADE, flag)
	make("Part", "Pennant", Vector3.new(0.48, 0.3, 0.03) * K,
		CFrame.new(-side * 0.24 * K, (height - 0.2) * K, 0), colour, flag)
	return flag
end

-- A strip of the course's edge line lying on the snow from one place to the next.
function scenery.edge(from: Vector3, to: Vector3, parent: Instance): BasePart
	local middle = (from + to) / 2 + Vector3.new(0, 0.03 * K, 0)
	return make("Part", "Edge", Vector3.new(0.34 * K, 0.04, (to - from).Magnitude),
		CFrame.lookAt(middle, middle + (to - from)), EDGE, parent)
end

return scenery
