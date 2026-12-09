-- How often this device tells the others where its rider is.

local expect = require(script.Parent.expect)
local client = script.Parent.Parent.SlopeBloxClient
local shared = script.Parent.Parent.SlopeBlox
local uplink = require(client.uplink)
local packet = require(shared.game.packet)
local physics = require(shared.rider.physics)

local STILL = { carve = 0, crouch = 0, jump = 0, press = 0, steer = 0, stretch = 0 }

local function at(downhill: number)
	return physics.createRiderState({ speed = 20, position = { across = 0, downhill = downhill } })
end

-- An uplink whose packets are kept, decoded, instead of sent.
local function sending()
	local sent = {}
	local up = uplink.create(function(payload)
		table.insert(sent, packet.decode(payload))
	end)
	return up, sent
end

return {
	["riding, twenty packets a second go out, numbered one after the next"] = function()
		local up, sent = sending()
		for tick = 1, 120 do
			up.step(1 / 60, "running", at(tick), STILL)
		end
		expect.truthy(math.abs(#sent - 2 * uplink.RATE) <= 1, `{#sent} packets in two seconds`)
		expect.equal(uplink.RATE, 20)
		for index, told in sent do
			expect.equal(told.sequence, index)
			expect.equal(told.phase, "running")
		end
	end,

	["a packet says where the rider is on the frame it is sent"] = function()
		local up, sent = sending()
		for tick = 1, 30 do
			up.step(1 / 60, "running", at(tick * 0.5), STILL)
			if #sent > 0 then
				expect.equal(sent[#sent].state.position.downhill <= tick * 0.5, true)
			end
		end
		up.step(1, "running", at(400), { carve = 1, crouch = 1, jump = 0, press = 0, steer = -1, stretch = 0 })
		expect.equal(sent[#sent].state.position.downhill, 400)
		expect.equal(sent[#sent].input.carve, 1)
		expect.equal(sent[#sent].input.steer, -1)
	end,

	["waiting at the top or lying at the end, a few a second are enough"] = function()
		for _, phase in { "idle", "crashed" } do
			local up, sent = sending()
			for _ = 1, 120 do
				up.step(1 / 60, phase, at(0), STILL)
			end
			expect.truthy(math.abs(#sent - 2 * uplink.RESTING) <= 1, `{phase}: {#sent} packets in two seconds`)
			expect.truthy(uplink.RESTING < uplink.RATE / 2, "far fewer than when riding")
		end
	end,

	["going down off the course is still riding: twenty a second until the rider lies still"] = function()
		local up, sent = sending()
		for tick = 1, 60 do
			up.step(1 / 60, "falling", at(200 + tick * 0.1), STILL)
		end
		expect.truthy(math.abs(#sent - uplink.RATE) <= 1, `{#sent} packets in a second of falling`)
	end,

	["the frame a run starts or ends, a packet goes at once"] = function()
		local up, sent = sending()
		up.step(1 / 60, "idle", at(0), STILL)
		local before = #sent
		up.step(1 / 60, "running", at(0), STILL)
		expect.equal(#sent, before + 1, "dropping in")
		expect.equal(sent[#sent].phase, "running")
		up.step(1 / 60, "falling", at(1), STILL)
		expect.equal(#sent, before + 2, "going down")
		expect.equal(sent[#sent].phase, "falling")
		up.step(1 / 60, "falling", at(1.2), STILL)
		expect.equal(#sent, before + 2, "and then at its usual pace")
	end,

	["a frame that took a long time sends one packet, not the backlog"] = function()
		local up, sent = sending()
		up.step(1 / 60, "running", at(0), STILL)
		local before = #sent
		up.step(3, "running", at(60), STILL)
		expect.equal(#sent, before + 1)
		up.step(1 / 60, "running", at(60.3), STILL)
		expect.equal(#sent, before + 1)
	end,
}
