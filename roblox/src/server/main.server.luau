-- The server's part of a place where everybody rides the same mountain: it picks
-- the mountain, gives each rider a place in the row at the top, passes riders'
-- packets on to one another, and keeps its own account of each run.

local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local Workspace = game:GetService("Workspace")

local modules = script.Parent
local rules = require(modules.rules)
local records = require(modules.records)
local relay = require(modules.relay)
local row = require(rules.game.row)

-- Nobody walks here: each client stands its own rider on the snow.
Players.CharacterAutoLoads = false

-- One mountain for everyone on this server: the scenery beside the run comes from this.
ReplicatedStorage:SetAttribute("SlopeBloxSeed", Random.new():NextInteger(1, 2 ^ 30))

-- A new place's stock floor and spawn would cut through the hill.
for _, name in { "Baseplate", "SpawnLocation" } do
	local stock = Workspace:FindFirstChild(name)
	if stock then
		stock:Destroy()
	end
end

-- Riders' packets: each device to the server, the server to the other devices
-- (every packet to those riding near by, a couple a second to the rest).
local riders = Instance.new("UnreliableRemoteEvent")
riders.Name = "SlopeBloxRider"
riders.Parent = ReplicatedStorage

local passing = relay.create()
local kept = records.create()

-- Each rider's place in the row at the top, for as long as they stay.
local function seat(player: Player)
	local taken = {}
	for _, other in Players:GetPlayers() do
		local slot = other ~= player and other:GetAttribute("SlopeBloxSlot")
		if slot then
			table.insert(taken, slot)
		end
	end
	player:SetAttribute("SlopeBloxSlot", row.lowestFree(taken))
end

Players.PlayerAdded:Connect(seat)
for _, player in Players:GetPlayers() do
	seat(player)
end

Players.PlayerRemoving:Connect(function(player)
	passing.forget(player.UserId)
	kept.forget(player.UserId)
end)

-- A run the server followed to its end: what later pieces (saves, boards) build on.
local function recorded(player: Player, record)
	player:SetAttribute("SlopeBloxLast", record.score)
	if record.score > (player:GetAttribute("SlopeBloxBest") or 0) then
		player:SetAttribute("SlopeBloxBest", record.score)
	end
end

riders.OnServerEvent:Connect(function(player, payload)
	local now = os.clock()
	local out, decoded = passing.accept(player.UserId, payload, now)
	if not out then
		return
	end
	local record = kept.follow(player.UserId, decoded, now)
	if record then
		recorded(player, record)
	end
	for _, other in Players:GetPlayers() do
		if other ~= player and passing.reaches(player.UserId, other.UserId) then
			riders:FireClient(other, player.UserId, out)
		end
	end
end)
