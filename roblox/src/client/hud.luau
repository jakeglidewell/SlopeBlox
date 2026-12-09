-- What is written on the screen: the score, distance and speed while riding, a
-- trick's name while its notice lasts, and one button: to drop in, or to ride
-- again. A player with a keyboard is shown its keys as small marks under that
-- button; on a touch screen the buttons under the thumbs are their own marks.

local UserInputService = game:GetService("UserInputService")

local hud = {}

-- The keys, as src/rider/controls.js binds them, and a word for what each does.
local KEYS = {
	{ caps = { "A", "D" }, does = "carve" },
	{ caps = { "W", "S" }, does = "flip" },
	{ caps = { "←", "→" }, does = "spin · slide" },
	{ caps = { "↓" }, does = "crouch" },
	{ caps = { "Space" }, does = "jump" },
}

local INK = Color3.fromRGB(255, 255, 255)
local SHADE = Color3.fromRGB(24, 44, 54)

local function label(name: string, size: number, position: UDim2, parent: Instance): TextLabel
	local text = Instance.new("TextLabel")
	text.Name = name
	text.AnchorPoint = Vector2.new(0.5, 0)
	text.Position = position
	text.Size = UDim2.fromOffset(420, size + 8)
	text.BackgroundTransparency = 1
	text.Font = Enum.Font.GothamBold
	text.TextSize = size
	text.TextColor3 = INK
	text.Text = ""
	text.Visible = false
	local stroke = Instance.new("UIStroke")
	stroke.Color = SHADE
	stroke.Transparency = 0.45
	stroke.Thickness = 1.5
	stroke.Parent = text
	text.Parent = parent
	return text
end

-- The keys in a row: each a small cap, and after its caps the word.
local function marks(parent: Instance): Frame
	local row = Instance.new("Frame")
	row.Name = "Keys"
	row.AnchorPoint = Vector2.new(0.5, 1)
	row.Position = UDim2.new(0.5, 0, 1, -22)
	row.Size = UDim2.fromOffset(0, 22)
	row.AutomaticSize = Enum.AutomaticSize.X
	row.BackgroundTransparency = 1
	row.Visible = false
	local along = Instance.new("UIListLayout")
	along.FillDirection = Enum.FillDirection.Horizontal
	along.VerticalAlignment = Enum.VerticalAlignment.Center
	along.SortOrder = Enum.SortOrder.LayoutOrder
	along.Padding = UDim.new(0, 5)
	along.Parent = row
	local order = 0
	local function written(text: string, cap: boolean)
		order += 1
		local mark = Instance.new("TextLabel")
		mark.Name = if cap then "Cap" else "Does"
		mark.LayoutOrder = order
		mark.Size = UDim2.fromOffset(if cap then 22 else 0, 22)
		mark.AutomaticSize = Enum.AutomaticSize.X
		mark.BackgroundColor3 = INK
		mark.BackgroundTransparency = if cap then 0.8 else 1
		mark.Font = Enum.Font.GothamBold
		mark.TextSize = if cap then 12 else 13
		mark.TextColor3 = INK
		mark.Text = text
		local stroke = Instance.new("UIStroke")
		stroke.Color = SHADE
		stroke.Transparency = 0.45
		stroke.Thickness = 1
		stroke.Parent = mark
		if cap then
			local round = Instance.new("UICorner")
			round.CornerRadius = UDim.new(0, 5)
			round.Parent = mark
			local inside = Instance.new("UIPadding")
			inside.PaddingLeft = UDim.new(0, 6)
			inside.PaddingRight = UDim.new(0, 6)
			inside.Parent = mark
		else
			-- A gap before the next key.
			local after = Instance.new("UIPadding")
			after.PaddingRight = UDim.new(0, 12)
			after.Parent = mark
		end
		mark.Parent = row
	end
	for _, key in KEYS do
		for _, cap in key.caps do
			written(cap, true)
		end
		written(key.does, false)
	end
	row.Parent = parent
	return row
end

-- `options.keys` says whether to mark the keys (when it is not given: a device
-- with a keyboard and no touch screen).
function hud.create(playerGui: Instance, options: { keys: boolean? }?)
	local keyed = if options and options.keys ~= nil then options.keys
		else UserInputService.KeyboardEnabled and not UserInputService.TouchEnabled
	local gui = Instance.new("ScreenGui")
	gui.Name = "SlopeBloxHud"
	gui.ResetOnSpawn = false
	gui.IgnoreGuiInset = true

	local score = label("Score", 46, UDim2.new(0.5, 0, 0, 26), gui)
	local distance = label("Distance", 18, UDim2.new(0.5, 0, 0, 80), gui)
	local speed = label("Speed", 18, UDim2.new(0.5, 0, 0, 104), gui)
	local trick = label("Trick", 24, UDim2.new(0.5, 0, 0, 140), gui)
	local keys = if keyed then marks(gui) else nil
	local best = label("Best", 18, UDim2.new(0.5, 0, 0.5, 34), gui)

	local button = Instance.new("TextButton")
	button.Name = "DropIn"
	button.AnchorPoint = Vector2.new(0.5, 1)
	button.Position = UDim2.new(0.5, 0, 1, -64)
	button.Size = UDim2.fromOffset(220, 58)
	button.BackgroundColor3 = INK
	button.AutoButtonColor = true
	button.Font = Enum.Font.GothamBold
	button.TextSize = 24
	button.TextColor3 = SHADE
	button.Text = ""
	button.Visible = false
	local round = Instance.new("UICorner")
	round.CornerRadius = UDim.new(0, 14)
	round.Parent = button
	button.Parent = gui

	local self = { gui = gui }
	local asked: (() -> ())? = nil

	function self.onDropIn(told: () -> ())
		asked = told
	end

	-- What the button does.
	function self.press()
		if asked then
			asked()
		end
	end
	local pressed = button.Activated:Connect(function()
		self.press()
	end)

	-- Show a run as src/game/run keeps it.
	function self.show(state)
		local phase = state.phase
		local waiting, over = phase == "idle", phase == "crashed"
		-- Riding, the score is at the top; afterwards it is the middle of the screen.
		score.Visible = not waiting
		score.Text = tostring(math.floor(state.score))
		score.Position = if over then UDim2.new(0.5, 0, 0.5, -64) else UDim2.new(0.5, 0, 0, 26)
		distance.Visible = not waiting
		distance.Text = string.format("%d m", math.floor(if over then state.finalDistance else state.distance))
		distance.Position = if over then UDim2.new(0.5, 0, 0.5, -8) else UDim2.new(0.5, 0, 0, 80)
		-- As the browser game writes it: kilometres an hour.
		speed.Visible = phase == "running"
		speed.Text = if speed.Visible then string.format("%d km/h", math.round(state.speed * 3.6)) else ""
		local notice = if phase == "running" then state.trickNotice else nil
		trick.Visible = notice ~= nil and notice ~= false
		trick.Text = if trick.Visible then string.format("+%d  %s", notice.points, notice.label) else ""
		best.Visible = over
		best.Text = if over then string.format("best %d", math.floor(state.bestScore)) else ""
		button.Visible = waiting or over
		if keys then
			keys.Visible = waiting or over
		end
		button.Text = if waiting then "Drop in" elseif over then "Ride again" else ""
	end

	function self.destroy()
		asked = nil
		pressed:Disconnect()
		gui:Destroy()
	end

	gui.Parent = playerGui
	return self
end

return hud
