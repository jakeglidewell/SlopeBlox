-- The keys, read as src/rider/controls.js reads them, with what the touch controls
-- send added in as src/rider/index.js adds `rider:input`.
--
--   steer  Left / Right        carve  A / D          crouch  Down
--   press  W (nose) / S (tail) stretch  Up (held)    jump    Up or Space (once a press)

local UserInputService = game:GetService("UserInputService")

local input = {}

local Key = Enum.KeyCode
local CONTROL = {
	[Key.Down] = true, [Key.Left] = true, [Key.Right] = true, [Key.Up] = true,
	[Key.A] = true, [Key.D] = true, [Key.S] = true, [Key.W] = true, [Key.Space] = true,
}
local JUMP = { [Key.Up] = true, [Key.Space] = true }
local NOTHING = table.freeze({ carve = 0, crouch = 0, press = 0, steer = 0, stretch = 0 })

local function amount(value: any): number
	local number = tonumber(value)
	return if number and number == number then number else 0
end

-- `options.listen = false` leaves the keyboard unwatched: the keys are then
-- pressed by calling `keyDown` and `keyUp`.
function input.create(options: { listen: boolean? }?)
	local pressed: { [Enum.KeyCode]: boolean } = {}
	local queuedJump = false
	local external = NOTHING
	local queuedExternalJump = false
	local connections: { RBXScriptConnection } = {}

	local self = {}

	function self.keyDown(key: Enum.KeyCode)
		if not CONTROL[key] then
			return
		end
		if JUMP[key] and not pressed[key] then
			queuedJump = true
		end
		pressed[key] = true
	end

	function self.keyUp(key: Enum.KeyCode)
		pressed[key] = nil
	end

	-- The window lost: every key is let go, a jump not yet read is forgotten.
	function self.blur()
		queuedJump = false
		table.clear(pressed)
	end

	-- What the touch controls hold: each is added to the keys. A jump is one press.
	function self.setExternal(values: { [string]: any }?)
		local given = values or {}
		if amount(given.jump) > 0 then
			queuedExternalJump = true
		end
		external = table.freeze({
			carve = math.clamp(amount(given.carve), -1, 1),
			crouch = math.clamp(amount(given.crouch), 0, 1),
			press = math.clamp(amount(given.press), -1, 1),
			steer = math.clamp(amount(given.steer), -1, 1),
			stretch = math.clamp(amount(given.stretch), 0, 1),
		})
	end

	local function held(key: Enum.KeyCode): number
		return if pressed[key] then 1 else 0
	end

	-- This frame's input. Reading it takes the jump.
	function self.read()
		local jump = if queuedJump or queuedExternalJump then 1 else 0
		queuedJump = false
		queuedExternalJump = false
		return table.freeze({
			carve = math.clamp(held(Key.D) - held(Key.A) + external.carve, -1, 1),
			crouch = math.max(held(Key.Down), external.crouch),
			jump = jump,
			press = math.clamp(held(Key.S) - held(Key.W) + external.press, -1, 1),
			steer = math.clamp(held(Key.Right) - held(Key.Left) + external.steer, -1, 1),
			stretch = math.max(held(Key.Up), external.stretch),
		})
	end

	function self.destroy()
		for _, connection in connections do
			connection:Disconnect()
		end
		table.clear(connections)
		self.blur()
		external = NOTHING
		queuedExternalJump = false
	end

	if not options or options.listen ~= false then
		table.insert(connections, UserInputService.InputBegan:Connect(function(event, typing)
			-- A key that went to a text box or a menu is not the rider's.
			if not typing and event.UserInputType == Enum.UserInputType.Keyboard then
				self.keyDown(event.KeyCode)
			end
		end))
		table.insert(connections, UserInputService.InputEnded:Connect(function(event)
			if event.UserInputType == Enum.UserInputType.Keyboard then
				self.keyUp(event.KeyCode)
			end
		end))
		table.insert(connections, UserInputService.WindowFocusReleased:Connect(self.blur))
	end

	return self
end

return input
