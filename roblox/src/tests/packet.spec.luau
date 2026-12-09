-- What one rider's device tells the others, ten times a second: enough of the
-- rider's state for them to pose and place the same rider, in a few hundred bytes
-- that are checked before anything is done with them.

local expect = require(script.Parent.expect)
local fixtures = require(script.Parent.fixtures)
local rides = require(script.Parent.rides)
local shared = script.Parent.Parent.SlopeBlox
local animation = require(shared.rider.animation)
local packet = require(shared.game.packet)
local row = require(shared.game.row)

local function ride(label: string)
	for _, case in fixtures.load("wholeRide").cases do
		if case.label == label then
			return case.args
		end
	end
	error("no recorded ride " .. label)
end

-- Every frame of a recorded ride: { state, input }.
local function framesOf(label: string)
	local frames = {}
	rides.play(ride(label), function(state, input)
		table.insert(frames, { state = state, input = input })
	end)
	return frames
end

local function good()
	local frame = framesOf("straight")[30]
	return packet.encode(7, "running", frame.state, frame.input), frame
end

return {
	["what goes into a packet comes back out: its number, the run's phase, the rider and the keys"] = function()
		for _, label in { "side-hit-grab", "pop-crash", "goofy", "ice-edge-catch" } do
			for index, frame in framesOf(label) do
				if index % 9 == 0 then
					local back = packet.decode(packet.encode(index, "running", frame.state, frame.input))
					expect.truthy(back, `{label} frame {index} decodes`)
					expect.equal(back.sequence, index)
					expect.equal(back.phase, "running")
					for _, name in packet.NUMBERS do
						-- (The park's tricks are not the rules' to keep: none kept is 0 sent.)
						local sent = frame.state[name] or (if name == "flip" or name == "slideTurn" then 0 else nil)
						expect.near(back.state[name], sent, 1e-6 * math.max(1, math.abs(sent)), `{label} {index}: {name}`)
					end
					for _, name in { "crashed", "switchRiding", "stance", "surface", "crashReason" } do
						expect.equal(back.state[name], frame.state[name], `{label} {index}: {name}`)
					end
					expect.equal(back.state.position.downhill, frame.state.position.downhill)
					expect.near(back.state.position.across, frame.state.position.across, 1e-5, "across")
					for _, name in { "carve", "crouch", "steer", "stretch" } do
						expect.near(back.input[name], frame.input[name], 1 / 127, name)
					end
				end
			end
		end
		for _, phase in { "idle", "running", "falling", "crashed" } do
			local frame = framesOf("straight")[3]
			expect.equal(packet.decode(packet.encode(1, phase, frame.state, frame.input)).phase, phase)
		end
	end,

	["a packet is small enough to send often"] = function()
		local encoded = good()
		expect.equal(buffer.len(encoded), packet.SIZE)
		expect.truthy(packet.SIZE <= 250, `{packet.SIZE} bytes`)
	end,

	["everything the animator and the skeleton read of a rider is in the packet"] = function()
		local carried = { position = true }
		for _, name in packet.NUMBERS do
			carried[name] = true
		end
		for _, name in { "crashed", "switchRiding", "stance", "surface", "crashReason" } do
			carried[name] = true
		end
		for _, module in { shared.rider.animation, shared.rider.skeleton } do
			local read = 0
			for name in string.gmatch(module.Source, "state%.(%a+)") do
				read += 1
				expect.truthy(carried[name], `{module.Name} reads state.{name}, which no packet carries`)
			end
			expect.truthy(read > 10, module.Name .. " was read")
		end
	end,

	["a rider posed from packets poses as the rider who sent them"] = function()
		for _, label in { "pop-spin-180", "side-hit-grab", "pop-crash", "butter-switch", "knocked-down" } do
			local own, theirs = animation.createRiderAnimator(), animation.createRiderAnimator()
			for index, frame in framesOf(label) do
				local back = packet.decode(packet.encode(index, "running", frame.state, frame.input))
				local sent = fixtures.digest(own.step(frame.state, frame.input, 1 / 60))
				local shown = fixtures.digest(theirs.step(back.state, back.input, 1 / 60))
				expect.near(shown[1], sent[1], 2e-3 * math.max(1, math.abs(sent[1])), `{label} frame {index}`)
			end
		end
	end,

	["far down the mountain a rider's place is kept to the millimetre"] = function()
		local _, frame = good()
		local state = table.clone(frame.state)
		state.position = { across = -17.25, downhill = 2500000.123456 }
		local back = packet.decode(packet.encode(1, "running", state, frame.input))
		expect.equal(back.state.position.downhill, 2500000.123456)
	end,

	["anything that is not a whole packet decodes to nothing"] = function()
		local encoded = good()
		for name, value in { text = "packet", number = 12, list = { 1, 2 }, yes = true } do
			expect.equal(packet.decode(value), nil, name)
		end
		expect.equal(packet.decode(nil), nil)
		expect.equal(packet.decode(buffer.create(2000)), nil, "too long")
		expect.equal(packet.decode(buffer.create(packet.SIZE - 1)), nil, "too short")
		expect.equal(packet.decode(buffer.create(0)), nil, "empty")
		-- A real packet with more after it is not a packet either.
		for _, extra in { 1, 1796 } do
			local padded = buffer.create(packet.SIZE + extra)
			buffer.copy(padded, 0, encoded)
			expect.equal(packet.decode(padded), nil, `a packet and {extra} more bytes`)
		end
		expect.truthy(packet.decode(encoded), "and the real one still does")
	end,

	["a packet with a number that is not one, or a place off the mountain, decodes to nothing"] = function()
		local _, frame = good()
		local function sent(changes, position)
			local state = table.clone(frame.state)
			for name, value in changes do
				state[name] = value
			end
			state.position = position or state.position
			return packet.decode(packet.encode(1, "running", state, frame.input))
		end
		expect.truthy(sent({}), "unchanged")
		expect.equal(sent({ lean = 0 / 0 }), nil, "not a number")
		expect.equal(sent({ boardYaw = math.huge }), nil, "endless")
		expect.equal(sent({ speed = 5000 }), nil, "faster than anything rides")
		expect.equal(sent({ air = -3 }), nil, "under the snow")
		expect.equal(sent({}, { across = 4000, downhill = 10 }), nil, "off the side of the world")
		expect.equal(sent({}, { across = 0, downhill = -500 }), nil, "above the top")
		expect.equal(sent({}, { across = 0, downhill = 0 / 0 }), nil, "nowhere")
		-- And bytes that name no phase or surface.
		local encoded = good()
		for offset = 4, 7 do
			local broken = buffer.create(packet.SIZE)
			buffer.copy(broken, 0, encoded)
			buffer.writeu8(broken, offset, 250)
			expect.equal(packet.decode(broken), nil, "byte " .. offset)
		end
	end,

	["riders start in a row across the top, a metre and a half apart, filled from the middle outward"] = function()
		expect.equal(row.SLOTS, 12)
		-- The first rider is beside the middle of the run, the second on its other side.
		expect.equal(row.startAcross(0), 0.75)
		expect.equal(row.startAcross(1), -0.75)
		expect.equal(row.startAcross(2), 2.25)
		expect.equal(row.startAcross(3), -2.25)
		local places = {}
		for slot = 0, row.SLOTS - 1 do
			table.insert(places, row.startAcross(slot))
		end
		table.sort(places)
		expect.equal(places[1], -8.25)
		expect.equal(places[row.SLOTS], 8.25)
		for index = 2, row.SLOTS do
			expect.equal(places[index] - places[index - 1], 1.5)
		end
		expect.equal(row.startAcross(12), row.startAcross(0), "a thirteenth rider starts where the first does")
		expect.equal(row.startAcross(nil), 0, "and one with no place given, in the middle")
	end,

	["a rider who joins takes the first place in the row that nobody has"] = function()
		expect.equal(row.lowestFree({}), 0)
		expect.equal(row.lowestFree({ 0, 1, 2 }), 3)
		expect.equal(row.lowestFree({ 2, 0, 5 }), 1, "a place somebody left is taken again")
		local full = {}
		for slot = 0, row.SLOTS - 1 do
			table.insert(full, slot)
		end
		expect.equal(row.lowestFree(full), row.SLOTS, "past the end of a full row")
		expect.equal(row.lowestFree({ 0, "1", 0 / 0, -3 }), 1, "what is not a place is not counted")
	end,
}
