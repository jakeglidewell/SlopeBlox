-- What the server passes on from one rider to the rest: packets, and only packets,
-- no faster than a rider sends them, and never one older than the last.

local rules = require(script.Parent.rules)
local packet = require(rules.game.packet)

local relay = {}

-- The most packets a second that are passed on from one rider.
relay.MOST_A_SECOND = 30
-- How many may arrive bunched together and still all pass.
local BUNCH = 2
-- Riders within this many metres of each other down the hill hear every packet.
-- (A device draws the riders within 250 m of its own: client/remote's REACH.)
relay.NEAR = 300
-- And those further apart, this many a second: enough to know where everybody is.
relay.FAR_A_SECOND = 2

-- `options.decode` opens a packet (the packet rules' own, unless a test counts them).
function relay.create(options: { decode: ((payload: any) -> any)? }?)
	local riders: { [number]: any } = {}
	local decode = (options and options.decode) or packet.decode
	local self = {}

	-- The payload to pass on and what it says, or nil to drop it.
	function self.accept(userId: number, payload: any, now: number)
		-- What is plainly not a packet costs nothing to turn away.
		if typeof(payload) ~= "buffer" or buffer.len(payload) ~= packet.SIZE then
			return nil
		end
		local rider = riders[userId]
		if not rider then
			rider = { sequence = -1, allowance = 1, at = now, farAt = -math.huge, toFar = false }
			riders[userId] = rider
		end
		rider.allowance = math.min(BUNCH, rider.allowance + math.max(0, now - rider.at) * relay.MOST_A_SECOND)
		rider.at = now
		-- A flood is not opened: every packet read is counted against its sender.
		if rider.allowance < 1 then
			return nil
		end
		rider.allowance -= 1
		local decoded = decode(payload)
		if not decoded or decoded.sequence <= rider.sequence then
			return nil
		end
		rider.sequence = decoded.sequence
		rider.downhill = decoded.state.position.downhill
		rider.toFar = now - rider.farAt >= 1 / relay.FAR_A_SECOND - 1e-6
		if rider.toFar then
			rider.farAt = now
		end
		return payload, decoded
	end

	-- Whether the packet just accepted from one rider is passed on to another: always
	-- to one near them on the hill (or who has not yet said where they are), now and
	-- then to one far away, who does not draw them.
	function self.reaches(from: number, to: number): boolean
		local sender, other = riders[from], riders[to]
		if not sender then
			return false
		end
		if sender.toFar or not other or not other.downhill or not sender.downhill then
			return true
		end
		return math.abs(sender.downhill - other.downhill) <= relay.NEAR
	end

	-- A rider who has left: one who comes back starts their count again.
	function self.forget(userId: number)
		riders[userId] = nil
	end

	return self
end

return relay
