-- How often this device tells the others where its rider is: often while riding,
-- seldom while standing at the top or lying at the end, and at once when a run
-- starts or ends.

local rules = require(script.Parent.rules)
local packet = require(rules.game.packet)

local uplink = {}

-- Packets a second while a run is on, and while it is not.
uplink.RATE = 20
uplink.RESTING = 4

local RIDING = { running = true, falling = true }

-- `send(payload)` is given each packet as it is due.
function uplink.create(send: (buffer) -> ())
	local sequence = 0
	local since = math.huge
	local last: string? = nil
	local self = {}

	-- Once a frame: the run's phase, the rider's state and the frame's input.
	function self.step(deltaSeconds: number, phase: string, state, input)
		since += deltaSeconds
		local every = 1 / (if RIDING[phase] then uplink.RATE else uplink.RESTING)
		if phase == last and since + 1e-9 < every then
			return
		end
		-- What is left over counts toward the next one, so the pace is exact; a
		-- long gap is one packet late, not several to catch up.
		since = if phase ~= last or since >= 2 * every then 0 else since - every
		last = phase
		sequence += 1
		send(packet.encode(sequence, phase, state, input))
	end

	return self
end

return uplink
