-- One rider as the scene holds them: an avatar and a board, shown and taken away together.

local expect = require(script.Parent.expect)
local fixtures = require(script.Parent.fixtures)
local shared = script.Parent.Parent.SlopeBlox
local client = script.Parent.Parent.SlopeBloxClient
local skeleton = require(shared.rider.skeleton)
local figure = require(client.figure)
local units = require(client.units)

local K = units.STUDS_PER_METRE

local function shown(label: string)
	for _, case in fixtures.load("skeleton").cases do
		if case.label == "pose:" .. label then
			local args = case.args
			return skeleton.create().update(args[1], args[2], args[3], args[4], args[5]), args[2]
		end
	end
	error("no recorded pose " .. label)
end

return {
	["a figure is an avatar and its board, stood in the scene together"] = function()
		local scene = Instance.new("Folder")
		local made = figure.create(Instance.new("HumanoidDescription"), scene, "Rider41")
		local names = {}
		for _, child in scene:GetChildren() do
			table.insert(names, child.Name)
		end
		table.sort(names)
		expect.deepNear(names, { "Rider41", "Rider41Board" }, 0)
		expect.truthy(scene.Rider41:FindFirstChild("LeftFoot"), "an avatar")
		expect.truthy(scene.Rider41Board:FindFirstChild("Deck"), "a board")
		made.destroy()
	end,

	["shown a pose, the avatar's feet are on the board, wherever on the mountain that is"] = function()
		local scene = Instance.new("Folder")
		local made = figure.create(Instance.new("HumanoidDescription"), scene, "Rider")
		local frame, pose = shown("flat")
		for _, from in { { x = 0, y = 0, z = 0 }, { x = 0, y = frame.origin.y - 40, z = frame.origin.z + 300 } } do
			made.apply(frame, pose, from)
			local deck = scene.RiderBoard.Deck
			local feet = (scene.Rider.LeftFoot.Position + scene.Rider.RightFoot.Position) / 2
			expect.truthy((feet - deck.Position).Magnitude < 0.6 * K, `feet {(feet - deck.Position).Magnitude} studs from the deck`)
			local board = frame.parts.board.position
			local wanted = Vector3.new(frame.origin.x + board.x - from.x, frame.origin.y + board.y - from.y,
				frame.origin.z + board.z - from.z) * K
			expect.truthy((deck.Position - wanted).Magnitude < 0.5 * K,
				`and the board where the rider is: {(deck.Position - wanted).Magnitude} studs off`)
		end
		made.destroy()
	end,

	["put by, neither is in the scene; shown a pose again, both are back, the same ones"] = function()
		local scene = Instance.new("Folder")
		local made = figure.create(Instance.new("HumanoidDescription"), scene, "Rider")
		local avatar, deck = scene.Rider, scene.RiderBoard
		made.hide()
		expect.equal(#scene:GetChildren(), 0)
		local frame, pose = shown("flat")
		made.apply(frame, pose, { x = 0, y = 0, z = 0 })
		expect.equal(avatar.Parent, scene)
		expect.equal(deck.Parent, scene)
		made.destroy()
		expect.equal(#scene:GetChildren(), 0)
	end,

	["an avatar that cannot be built as it is worn is built plain instead"] = function()
		local scene = Instance.new("Folder")
		local asked = {}
		local worn = Instance.new("HumanoidDescription")
		local made, problem = figure.attempt(function()
			return worn
		end, scene, "Rider", function(description, parent, name)
			table.insert(asked, description)
			if description == worn then
				error("this avatar has no ankles")
			end
			return { parent = parent, name = name }
		end)
		expect.equal(#asked, 2, "as worn, then plain")
		expect.truthy(asked[2] ~= worn and asked[2]:IsA("HumanoidDescription"), "a plain description")
		expect.equal(made.parent, scene)
		expect.equal(made.name, "Rider")
		expect.equal(problem, nil)
	end,

	["asking what is worn may fail too, and the plain avatar still stands"] = function()
		local made = figure.attempt(function()
			error("Roblox will not say")
		end, Instance.new("Folder"), "Rider", function(description)
			return { description = description }
		end)
		expect.truthy(made and made.description:IsA("HumanoidDescription"), "built plain")
	end,

	["when no avatar can be built at all there is none, and the reason is given: the game goes on without"] = function()
		local made, problem = figure.attempt(function()
			return Instance.new("HumanoidDescription")
		end, Instance.new("Folder"), "Rider", function()
			error("the avatar service is down")
		end)
		expect.equal(made, nil)
		expect.truthy(string.find(tostring(problem), "the avatar service is down", 1, true), tostring(problem))
	end,

	["taken away, both are gone"] = function()
		local scene = Instance.new("Folder")
		local made = figure.create(Instance.new("HumanoidDescription"), scene, "Rider")
		made.destroy()
		expect.equal(#scene:GetChildren(), 0)
	end,
}
