-- One rider as the scene holds them: an avatar and its board, shown and taken
-- away together. The player's own rider and everybody else's are made the same way.

local board = require(script.Parent.board)
local rig = require(script.Parent.rig)

local figure = {}

-- Builds the avatar `description` describes (this waits on Roblox) and stands it,
-- on a board, in `parent`. The avatar is named `name`, the board `name .. "Board"`.
function figure.create(description: HumanoidDescription, parent: Instance, name: string?)
	local rider = rig.build(description)
	rider.model.Name = name or "Rider"
	local deck = board.build(rider.foot)
	deck.Name = rider.model.Name .. "Board"
	rider.model.Parent = parent
	deck.Parent = parent

	local self = { rider = rider, model = rider.model, deck = deck, body = rig.body(rider) }
	local standing = true

	-- `frame` from the skeleton, `pose` from the animator, drawn from `originMetres`.
	-- One that was put by is back in the scene.
	function self.apply(frame, pose, originMetres)
		rig.apply(rider, frame, originMetres)
		board.apply(deck, frame, pose, originMetres)
		if not standing then
			standing = true
			rider.model.Parent = parent
			deck.Parent = parent
		end
	end

	-- Out of the scene, kept, until it is next shown a pose.
	function self.hide()
		if standing then
			standing = false
			rider.model.Parent = nil
			deck.Parent = nil
		end
	end

	function self.destroy()
		rig.destroy(rider)
		deck:Destroy()
	end

	return self
end

-- A figure if one can be had at all: as `worn()` describes it or, when that will
-- not build (or Roblox will not say what is worn), the plain avatar. With neither,
-- nil and the reason: the game goes on without, and may ask again.
-- `create` is `figure.create` unless a test gives its own.
function figure.attempt(worn: () -> HumanoidDescription, parent: Instance, name: string?,
	create: ((HumanoidDescription, Instance, string?) -> any)?): (any, string?)
	local make = create or figure.create
	local built, made = pcall(function()
		return make(worn(), parent, name)
	end)
	if built then
		return made
	end
	local plain, stood = pcall(function()
		return make(Instance.new("HumanoidDescription"), parent, name)
	end)
	if plain then
		return stood
	end
	return nil, tostring(stood)
end

return figure
