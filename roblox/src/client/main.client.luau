-- The game on one player's screen: their own avatar riding the mountain, and
-- everybody else's riding it beside them.

local Lighting = game:GetService("Lighting")
local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local RunService = game:GetService("RunService")
local SoundService = game:GetService("SoundService")
local StarterGui = game:GetService("StarterGui")
local Workspace = game:GetService("Workspace")

local modules = script.Parent
local rules = require(modules.rules)
local effects = require(modules.effects)
local figure = require(modules.figure)
local guard = require(modules.guard)
local hud = require(modules.hud)
local input = require(modules.input)
local origin = require(modules.origin)
local remote = require(modules.remote)
local ride = require(modules.ride)
local sounds = require(modules.sounds)
local touch = require(modules.touch)
local units = require(modules.units)
local uplink = require(modules.uplink)
local world = require(modules.world)
local packet = require(rules.game.packet)
local row = require(rules.game.row)
local run = require(rules.game.run)
local park = require(rules.mountain.park)

local K = units.STUDS_PER_METRE
local player = Players.LocalPlayer

-- Roblox's own reset would stand a stock character up: there is none here.
task.spawn(function()
	for _ = 1, 40 do
		if pcall(StarterGui.SetCore, StarterGui, "ResetButtonCallback", false) then
			return
		end
		task.wait(0.5)
	end
end)

-- The browser game's sky: pale, with the far hill fading into it.
Lighting.ClockTime = 10.5
Lighting.FogColor = Color3.fromRGB(180, 206, 217)
Lighting.FogStart = 220 * K
Lighting.FogEnd = 480 * K

local seed = ReplicatedStorage:GetAttribute("SlopeBloxSeed")
for _ = 1, 50 do
	if seed then
		break
	end
	task.wait(0.1)
	seed = ReplicatedStorage:GetAttribute("SlopeBloxSeed")
end

-- The park stands on the hill before anything is built or ridden on it: the same
-- for every rider, worked out by each device from the distance down the hill.
park.install()

local middle = origin.create()
local mountain = world.create(seed or 1, middle, { slice = 0.02 })
mountain.update(0)

-- What a player's avatar wears, or the plain one if Roblox will not say.
local function wornBy(userId: number): HumanoidDescription
	local description
	if not pcall(function()
		description = Players:GetHumanoidDescriptionFromUserIdAsync(userId)
	end) or not description then
		description = Instance.new("HumanoidDescription")
	end
	return description
end

-- The player's own rider: as they are dressed, or plain. If Roblox will build
-- neither just now the game goes on without one, and asks again until it has.
local function ownFigure()
	return figure.attempt(function()
		return wornBy(player.UserId)
	end, Workspace, "SlopeBloxRider")
end
local own, noFigure = ownFigure()
if not own then
	warn("SlopeBlox: no avatar could be built yet: " .. tostring(noFigure))
	task.spawn(function()
		while not own do
			task.wait(5)
			own = ownFigure()
		end
	end)
end

-- Everybody else: their packets come by the server, and each is drawn from them.
local others = remote.create({
	origin = middle,
	build = function(userId)
		local made, problem = figure.attempt(function()
			return wornBy(userId)
		end, Workspace, "SlopeBloxOther" .. userId)
		return made or error(problem)
	end,
	-- A packet may still be on its way from somebody who has just left.
	known = function(userId)
		return Players:GetPlayerByUserId(userId) ~= nil
	end,
})
local line = ReplicatedStorage:WaitForChild("SlopeBloxRider", 10)
local up
if line then
	line.OnClientEvent:Connect(function(userId, payload)
		if type(userId) == "number" and userId ~= player.UserId then
			others.receive(userId, packet.decode(payload), os.clock())
		end
	end)
	Players.PlayerRemoving:Connect(function(gone)
		others.remove(gone.UserId)
	end)
	up = uplink.create(function(payload)
		line:FireServer(payload)
	end)
end

local keys = input.create()
local riding = ride.create()
local screen = hud.create(player:WaitForChild("PlayerGui"))
touch.create(player.PlayerGui, keys)
-- What the player's own board does to the snow, and what their run sounds like.
local thrown = effects.create(middle, Workspace)
local heard = sounds.create(SoundService)
local going = run.create()

-- Back to this rider's own place in the row across the top.
local function toTheTop()
	riding.reset({ position = { across = row.startAcross(player:GetAttribute("SlopeBloxSlot")), downhill = 0 } })
end
toTheTop()
player:GetAttributeChangedSignal("SlopeBloxSlot"):Connect(function()
	if going.phase == "idle" then
		toTheTop()
	end
end)

screen.onDropIn(function()
	if going.phase == "idle" or going.phase == "crashed" then
		going = run.start(going)
		toTheTop()
	end
end)

local camera = Workspace.CurrentCamera

-- What a frame can go on without: each is left out if it fails, and the rest carries on.
local snowing = guard.part("the snow", function(shown, deltaSeconds: number)
	thrown.update(shown.state, shown.pose, shown.frame, deltaSeconds, going.phase)
end)
local sounding = guard.part("the sound", function(shown)
	heard.update(shown.state, going.phase, shown.input)
end)
local telling = guard.part("the line to the other riders", function(shown, deltaSeconds: number)
	if up then
		up.step(deltaSeconds, going.phase, shown.state, shown.input)
	end
end)
local showingOthers = guard.part("the other riders", function(deltaSeconds: number, downhill: number)
	others.update(os.clock(), deltaSeconds, downhill)
end, { failed = others.destroy })

-- Whether the rules have been told how thick the player's avatar is.
local fitted = false

local function frame(deltaSeconds: number)
	if own and not fitted then
		fitted = true
		riding.fit(own.body)
	end
	local shown = riding.advance(deltaSeconds, keys.read(), going.phase)
	local before = going.phase
	going = run.step(going, shown.state, shown.pose, deltaSeconds)
	if before == "running" and going.phase == "falling" then
		-- Off the side of the mountain: they go down as the course's edge takes them.
		riding.impact({ kind = "course-edge", x = shown.state.position.across })
	end

	local place = shown.state.position
	middle.recenter(place.across, place.downhill)
	mountain.update(place.downhill)
	if own then
		own.apply(shown.frame, shown.pose, middle.metres())
	end
	snowing(shown, deltaSeconds)
	sounding(shown)
	telling(shown, deltaSeconds)
	showingOthers(deltaSeconds, place.downhill)

	local chase = shown.camera.rig
	if chase then
		camera.CameraType = Enum.CameraType.Scriptable
		camera.CFrame = CFrame.lookAt(
			middle.toStuds(chase.position.x, chase.position.y, -chase.position.z),
			middle.toStuds(chase.target.x, chase.target.y, -chase.target.z)
		) * CFrame.Angles(0, 0, math.clamp(shown.camera.roll or 0, -0.085, 0.085))
		camera.FieldOfView = math.clamp(shown.camera.fov or 60, 58, 74)
	end
	screen.show(going)
end

-- The ride itself: if a frame of it fails the rider is put back at the top, waiting,
-- with their bests, and it carries on from there.
RunService:BindToRenderStep("SlopeBlox", Enum.RenderPriority.Camera.Value, guard.core(frame, function()
	going = run.create(going.best, going.bestScore)
	toTheTop()
end))

-- Once the top of the hill stands, the rest is built a little each frame.
task.spawn(function()
	while mountain.busy() do
		task.wait()
	end
	mountain.slice = 0.003
end)
