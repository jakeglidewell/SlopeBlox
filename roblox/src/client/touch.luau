-- The controls on a phone's screen: a thumb stick under the left thumb (across
-- carves, up and down press the nose and tail) and four buttons under the right
-- (jump, which stretches while held; crouch; spin one way and the other). Between
-- them they give the rider the same six things the keyboard does.

local UserInputService = game:GetService("UserInputService")

local touch = {}

-- How far, in pixels, the thumb goes from the stick's middle for all the way.
touch.REACH = 56
-- The share of that within which a resting thumb counts as nothing.
local REST = 0.14

local WHITE = Color3.new(1, 1, 1)
local EDGE = 28 -- pixels between the controls and the screen's edge

local function round(item: GuiObject)
	local corner = Instance.new("UICorner")
	corner.CornerRadius = UDim.new(0.5, 0)
	corner.Parent = item
	local line = Instance.new("UIStroke")
	line.Color = WHITE
	line.Transparency = 0.45
	line.Thickness = 2
	line.ApplyStrokeMode = Enum.ApplyStrokeMode.Border
	line.Parent = item
end

local function button(name: string, glyph: string, size: number, position: UDim2, parent: Instance)
	local made = Instance.new("TextButton")
	made.Name = name
	made.AnchorPoint = Vector2.new(1, 1)
	made.Position = position
	made.Size = UDim2.fromOffset(size, size)
	made.AutoButtonColor = false
	made.BackgroundColor3 = WHITE
	made.BackgroundTransparency = 0.78
	made.Font = Enum.Font.SourceSansBold
	made.Text = glyph
	made.TextColor3 = WHITE
	made.TextSize = size * 0.5
	made.TextTransparency = 0.1
	round(made)
	made.Parent = parent
	return made
end

-- A turn, drawn: a ring with an arrowhead at its top, pointing the way it turns.
-- (No font Roblox ships can draw a curved arrow; they can all draw a triangle.)
local function turning(made: TextButton, head: string)
	local size = made.Size.X.Offset
	local ring = Instance.new("Frame")
	ring.Name = "Ring"
	ring.AnchorPoint = Vector2.new(0.5, 0.5)
	ring.Position = UDim2.fromScale(0.5, 0.54)
	ring.Size = UDim2.fromOffset(size * 0.4, size * 0.4)
	ring.BackgroundTransparency = 1
	ring.Active = false
	local corner = Instance.new("UICorner")
	corner.CornerRadius = UDim.new(0.5, 0)
	corner.Parent = ring
	local line = Instance.new("UIStroke")
	line.Color = WHITE
	line.Transparency = 0.1
	line.Thickness = math.max(2, size * 0.045)
	line.Parent = ring
	local arrow = Instance.new("TextLabel")
	arrow.Name = "Head"
	arrow.AnchorPoint = Vector2.new(0.5, 0.5)
	arrow.Position = UDim2.fromScale(0.5, 0)
	arrow.Size = UDim2.fromScale(0.8, 0.8)
	arrow.BackgroundTransparency = 1
	arrow.Active = false
	arrow.Font = Enum.Font.SourceSansBold
	arrow.Text = head
	arrow.TextColor3 = WHITE
	arrow.TextSize = size * 0.44
	arrow.TextTransparency = 0.1
	arrow.Parent = ring
	ring.Parent = made
end

-- One axis of the stick: nothing near the middle, all the way at the edge.
local function axis(pixels: number): number
	local share = math.abs(pixels) / touch.REACH
	return math.sign(pixels) * math.clamp((share - REST) / (1 - REST), 0, 1)
end

-- `input` is what `input.create` made. `options.show` puts the controls on the
-- screen or not; left out, they are there when the device has a screen to touch.
--
-- Returns `{ gui, stick = { began(offset), moved(offset), ended() }, button(name)
-- -> { began(), ended() }, destroy() }`: the same handlers the screen's own
-- touches call, `offset` being pixels from the stick's middle.
function touch.create(playerGui: Instance, input, options: { show: boolean? }?)
	local gui = Instance.new("ScreenGui")
	gui.Name = "SlopeBloxTouch"
	gui.ResetOnSpawn = false
	gui.IgnoreGuiInset = true
	gui.DisplayOrder = 5
	if options and options.show ~= nil then
		gui.Enabled = options.show
	else
		gui.Enabled = UserInputService.TouchEnabled
	end

	local base = Instance.new("Frame")
	base.Name = "Stick"
	base.Active = true
	base.AnchorPoint = Vector2.new(0, 1)
	base.Position = UDim2.new(0, EDGE, 1, -EDGE)
	base.Size = UDim2.fromOffset(touch.REACH * 2 + 48, touch.REACH * 2 + 48)
	base.BackgroundColor3 = WHITE
	base.BackgroundTransparency = 0.86
	round(base)
	base.Parent = gui

	local REST_PLACE = UDim2.fromScale(0.5, 0.5)
	local knob = Instance.new("Frame")
	knob.Name = "Knob"
	knob.AnchorPoint = Vector2.new(0.5, 0.5)
	knob.Position = REST_PLACE
	knob.Size = UDim2.fromOffset(64, 64)
	knob.BackgroundColor3 = WHITE
	knob.BackgroundTransparency = 0.5
	round(knob)
	knob.Parent = base

	local buttons = {
		Jump = button("Jump", "▲", 96, UDim2.new(1, -EDGE, 1, -EDGE), gui),
		Crouch = button("Crouch", "▼", 72, UDim2.new(1, -EDGE - 108, 1, -EDGE), gui),
		SpinLeft = button("SpinLeft", "", 64, UDim2.new(1, -EDGE - 88, 1, -EDGE - 108), gui),
		SpinRight = button("SpinRight", "", 64, UDim2.new(1, -EDGE - 8, 1, -EDGE - 108), gui),
	}
	turning(buttons.SpinLeft, "◀")
	turning(buttons.SpinRight, "▶")

	local carve, press = 0, 0
	local held: { [string]: boolean } = {}

	-- Tell the rider's input what is held now; `jump` is a fresh press of it.
	local function tell(jump: boolean?)
		input.setExternal({
			carve = carve,
			press = press,
			steer = (if held.SpinRight then 1 else 0) - (if held.SpinLeft then 1 else 0),
			crouch = if held.Crouch then 1 else 0,
			stretch = if held.Jump then 1 else 0,
			jump = if jump then 1 else 0,
		})
	end

	local self = { gui = gui, stick = {} }

	function self.stick.moved(offset: Vector2)
		carve = axis(offset.X)
		press = axis(offset.Y)
		local shown = if offset.Magnitude > touch.REACH then offset.Unit * touch.REACH else offset
		knob.Position = UDim2.new(0.5, shown.X, 0.5, shown.Y)
		tell()
	end
	self.stick.began = self.stick.moved

	function self.stick.ended()
		carve, press = 0, 0
		knob.Position = REST_PLACE
		tell()
	end

	local handlers = {}
	for name, made in buttons do
		handlers[name] = {
			began = function()
				local fresh = not held[name]
				held[name] = true
				made.BackgroundTransparency = 0.55
				tell(name == "Jump" and fresh)
			end,
			ended = function()
				held[name] = nil
				made.BackgroundTransparency = 0.78
				tell()
			end,
		}
	end

	function self.button(name: string)
		return handlers[name]
	end

	-- The screen's own touches (and a mouse, for trying it at a desk).
	local connections: { RBXScriptConnection } = {}
	local releases: { () -> () } = {}
	local function listen(control: GuiObject, to)
		local holding: InputObject? = nil
		local function offset(event: InputObject): Vector2
			return Vector2.new(event.Position.X, event.Position.Y) - (control.AbsolutePosition + control.AbsoluteSize / 2)
		end
		local function mouse(kind: Enum.UserInputType, event: InputObject): boolean
			return holding ~= nil and holding.UserInputType == Enum.UserInputType.MouseButton1 and event.UserInputType == kind
		end
		table.insert(connections, control.InputBegan:Connect(function(event)
			if not holding and (event.UserInputType == Enum.UserInputType.Touch
				or event.UserInputType == Enum.UserInputType.MouseButton1) then
				holding = event
				to.began(offset(event))
			end
		end))
		table.insert(connections, UserInputService.InputChanged:Connect(function(event)
			if to.moved and holding and (event == holding or mouse(Enum.UserInputType.MouseMovement, event)) then
				to.moved(offset(event))
			end
		end))
		table.insert(connections, UserInputService.InputEnded:Connect(function(event)
			if holding and (event == holding or mouse(Enum.UserInputType.MouseButton1, event)) then
				holding = nil
				to.ended()
			end
		end))
		table.insert(releases, function()
			if holding then
				holding = nil
				to.ended()
			end
		end)
	end
	listen(base, self.stick)
	for name, made in buttons do
		listen(made, handlers[name])
	end
	-- A finger lifted while the game was not looking is not still down.
	table.insert(connections, UserInputService.WindowFocusReleased:Connect(function()
		for _, release in releases do
			release()
		end
	end))

	function self.destroy()
		for _, connection in connections do
			connection:Disconnect()
		end
		table.clear(connections)
		table.clear(held)
		carve, press = 0, 0
		input.setExternal(nil)
		gui:Destroy()
	end

	gui.Parent = playerGui
	return self
end

return touch
