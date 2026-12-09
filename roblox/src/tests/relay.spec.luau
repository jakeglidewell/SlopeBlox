-- The server passes each rider's packets on to the others, and only what is
-- a packet; it keeps its own count of how far each run really went.

local expect = require(script.Parent.expect)
local fixtures = require(script.Parent.fixtures)
local rides = require(script.Parent.rides)
local shared = script.Parent.Parent.SlopeBlox
local server = script.Parent.Parent.SlopeBloxServer
local packet = require(shared.game.packet)
local physics = require(shared.rider.physics)
local terrain3d = require(shared.mountain.terrain3d)
local run = require(shared.game.run)
local records = require(server.records)
local relay = require(server.relay)
local remote = require(script.Parent.Parent.SlopeBloxClient.remote)

local STILL = { carve = 0, crouch = 0, jump = 0, press = 0, steer = 0, stretch = 0 }

-- A rider's state at a place down the hill, riding or not.
local function at(downhill: number, changes: { [string]: any }?)
	local given = { speed = 20, position = { across = 0, downhill = downhill } }
	for key, value in changes or {} do
		given[key] = value
	end
	return physics.createRiderState(given)
end

local function sent(sequence: number, downhill: number, phase: string?)
	return packet.encode(sequence, phase or "running", at(downhill), STILL)
end

-- Every frame of a recorded ride: the rider's state and what was held.
local function ridden(label: string)
	local frames = {}
	for _, case in fixtures.load("wholeRide").cases do
		if case.label == label then
			rides.play(case.args, function(state, input)
				table.insert(frames, { state = state, input = input })
			end)
		end
	end
	expect.truthy(#frames > 30, label .. " was recorded")
	return frames
end

-- The frame at which a ride first leaves the snow off a side hit and scores for it.
local function takeoff(frames): number
	for index = 2, #frames do
		if frames[index].state.air > 0.3 and frames[index - 1].state.air > 0 then
			local first = index
			while frames[first - 1].state.air > 0 do
				first -= 1
			end
			return first
		end
	end
	error("the ride never flew")
end

return {
	["a good packet is passed on as it came"] = function()
		local passing = relay.create()
		local payload = sent(1, 10)
		local out, decoded = passing.accept(41, payload, 0)
		expect.equal(out, payload)
		expect.equal(decoded.sequence, 1)
		expect.equal(decoded.state.position.downhill, 10)
	end,

	["what is not a packet is dropped, and the next good one still passes"] = function()
		local passing = relay.create()
		expect.equal(passing.accept(41, buffer.create(2000), 0), nil)
		expect.equal(passing.accept(41, "packet", 0.1), nil)
		expect.equal(passing.accept(41, nil, 0.2), nil)
		-- (The rules would never make this state: it is written over afterwards.)
		local wrong = table.clone(at(5))
		wrong.lean = 0 / 0
		local broken = packet.encode(1, "running", wrong, STILL)
		expect.equal(passing.accept(41, broken, 0.3), nil)
		expect.truthy(passing.accept(41, sent(2, 12), 0.4), "the next good one")
	end,

	["a packet no newer than the last from that rider is dropped"] = function()
		local passing = relay.create()
		expect.truthy(passing.accept(41, sent(5, 10), 0))
		expect.equal(passing.accept(41, sent(5, 11), 0.1), nil, "the same number again")
		expect.equal(passing.accept(41, sent(4, 11), 0.2), nil, "an older one")
		expect.truthy(passing.accept(41, sent(6, 12), 0.3), "a newer one")
		expect.truthy(passing.accept(42, sent(1, 3), 0.3), "another rider counts for themselves")
		-- A rider who left and came back starts their count again.
		passing.forget(41)
		expect.truthy(passing.accept(41, sent(1, 0), 5))
	end,

	["a flood from one rider is thinned to what a rider sends, and nobody else is held up"] = function()
		local passing = relay.create()
		local through = 0
		for index = 1, 600 do
			if passing.accept(41, sent(index, index * 0.01), index / 600) then
				through += 1
			end
		end
		expect.truthy(through <= relay.MOST_A_SECOND + 1, `{through} of 600 in a second got through`)
		expect.truthy(through >= relay.MOST_A_SECOND - 1, "but a rider's own pace does")
		expect.truthy(passing.accept(42, sent(1, 0), 0.5), "another rider meanwhile")
		expect.truthy(passing.accept(41, sent(601, 7), 2.5), "and the first again, once they slow down")
	end,

	["a flood is not even opened: the server reads no more of one rider's packets than a rider sends"] = function()
		local opened = 0
		local passing = relay.create({ decode = function(payload)
			opened += 1
			return packet.decode(payload)
		end })
		-- The size of a packet, and nothing a rider could be.
		for index = 1, 600 do
			expect.equal(passing.accept(41, buffer.create(packet.SIZE), index / 600), nil)
		end
		expect.truthy(opened >= 1 and opened <= relay.MOST_A_SECOND + 2, `{opened} of 600 in a second were opened`)
		-- What is plainly not a packet is never opened.
		local before = opened
		passing.accept(41, "packet", 5)
		passing.accept(41, buffer.create(2000), 5.1)
		passing.accept(41, nil, 5.2)
		expect.equal(opened, before)
		expect.truthy(passing.accept(41, sent(1, 0), 9), "and a real packet passes afterwards")
		expect.truthy(passing.accept(42, sent(1, 0), 0.5), "nobody else was held up")
	end,

	["a rider far down the hill from another hears of them twice a second; one near them, or not yet heard from, every time"] = function()
		local passing = relay.create()
		expect.truthy(relay.NEAR >= remote.REACH + 30, "riders are told at the full pace before they are near enough to be drawn")
		-- 41 rides from 1000 m. 42 is 100 m below them, 43 is at the top, 44 has sent nothing yet.
		passing.accept(42, sent(1, 1100), 0)
		passing.accept(43, sent(1, 0, "idle"), 0)
		local near, far, unheard = 0, 0, 0
		for tick = 1, 40 do
			expect.truthy(passing.accept(41, sent(tick, 1000 + tick), tick * 0.05))
			near += if passing.reaches(41, 42) then 1 else 0
			far += if passing.reaches(41, 43) then 1 else 0
			unheard += if passing.reaches(41, 44) then 1 else 0
		end
		expect.equal(near, 40, "two seconds of packets, all of them to the rider near by")
		expect.equal(unheard, 40, "and to the one who has not said where they are")
		expect.truthy(far >= 4 and far <= 5, `{far} of 40 to the rider a kilometre away`)
		-- And the other way: the rider at the top is far from 41 too.
		expect.truthy(passing.accept(43, sent(2, 0, "idle"), 2.1))
		expect.truthy(passing.reaches(43, 41), "the first one in a while goes to everybody")
		expect.truthy(passing.accept(43, sent(3, 0, "idle"), 2.15))
		expect.equal(passing.reaches(43, 41), false, "the next does not")
		-- When they come near, they hear everything again.
		expect.truthy(passing.accept(43, sent(4, 900), 2.2))
		expect.truthy(passing.reaches(43, 41))
		expect.truthy(passing.accept(41, sent(41, 1041), 2.25))
		expect.truthy(passing.reaches(41, 43))
	end,

	["a board spun faster in the air than the rules can spin one is not recorded"] = function()
		local frames = ridden("side-hit-grab")
		local from = takeoff(frames)
		local kept = records.create()
		for index, frame in frames do
			local state = frame.state
			if index >= from and state.air > 0 then
				-- Forty half turns a second.
				state = table.clone(state)
				state.boardRotation += (index - from) / 60 * 40 * math.pi
			end
			kept.follow(41, packet.decode(packet.encode(index, "running", state, frame.input)), index / 60)
		end
		expect.equal(kept.finish(41), nil)
	end,

	["a board turning as fast as the rules can turn one is recorded: the server's limit is the rules' own, not a guess below it"] = function()
		-- High over the snow with all the spin the rules give a board, tucked small, a
		-- carve held: the rules themselves turn it, and those are the packets sent.
		local held = { carve = 1, crouch = 1, jump = 0, press = 0, steer = 1, stretch = 0 }
		local state = physics.createRiderState({ speed = 20, position = { across = 0, downhill = 300 }, air = 8,
			angularMomentum = 6, spinVelocity = 6 })
		local flight = {}
		for step = 1, 150 do
			state = physics.stepRider(state, held, 1 / 120, {
				surface = "powder",
				lipDistance = terrain3d.sideHitLipDistance(state.position.across, state.position.downhill),
				surfaceHeight = terrain3d.snowSurfaceHeight,
			})
			if step % 6 == 0 and state.air > 0 then
				table.insert(flight, state)
			end
		end
		local lasted = (#flight - 1) / 20
		local turned = math.abs(flight[#flight].boardRotation - flight[1].boardRotation)
		expect.truthy(lasted >= 1 and turned / lasted > 9, `the rules' fastest: {turned} radians in {lasted} s`)
		local kept = records.create()
		kept.follow(41, packet.decode(sent(1, 299)), 0)
		for index, flying in flight do
			kept.follow(41, packet.decode(packet.encode(1 + index, "running", flying, held)), index / 20)
		end
		expect.truthy(kept.finish(41), "and it is kept")
	end,

	["a flight that lasts longer than any flight is not recorded"] = function()
		local frames = ridden("side-hit-grab")
		local from = takeoff(frames)
		local kept = records.create()
		for index = 1, from + 4 do
			kept.follow(41, packet.decode(packet.encode(index, "running", frames[index].state, frames[index].input)), index / 60)
		end
		-- And then they say they never came down, going on down the hill at a rider's pace.
		local hung = frames[from + 4].state
		for tick = 1, 240 do
			local state = table.clone(hung)
			state.position = { across = hung.position.across, downhill = hung.position.downhill + tick * 0.05 * 20 }
			kept.follow(41, packet.decode(packet.encode(1000 + tick, "running", state, STILL)), (from + 4) / 60 + tick * 0.05)
		end
		expect.equal(kept.finish(41), nil)
	end,

	["one side hit scores once: leaving the snow beside it again and again is not recorded"] = function()
		local frames = ridden("side-hit-grab")
		local from = takeoff(frames)
		local landed = from
		while frames[landed].state.air > 0 do
			landed += 1
		end
		-- The honest ride scores its side hit.
		local honest = records.create()
		for index, frame in frames do
			honest.follow(41, packet.decode(packet.encode(index, "running", frame.state, frame.input)), index / 60)
		end
		local record = honest.finish(41)
		expect.truthy(record and record.score > math.floor(record.distance) + 100, "the real one is kept, with its points")
		-- The same flight, said three times over.
		local kept = records.create()
		local sequence, now = 0, 0
		local function tell(index: number)
			sequence += 1
			now += 1 / 60
			kept.follow(41, packet.decode(packet.encode(sequence, "running", frames[index].state, frames[index].input)), now)
		end
		for index = 1, landed + 2 do
			tell(index)
		end
		for _ = 1, 2 do
			for index = from - 2, landed + 2 do
				tell(index)
			end
		end
		expect.equal(kept.finish(41), nil)
	end,

	["a run ridden at a rider's pace is recorded: how far, and what it scored"] = function()
		local kept = records.create()
		kept.follow(41, packet.decode(sent(1, 0, "idle")), 0)
		for tick = 0, 100 do
			expect.equal(kept.follow(41, packet.decode(sent(2 + tick, tick * 3)), 1 + tick * 0.1), nil)
		end
		local record = kept.follow(41, packet.decode(sent(200, 301, "falling")), 11.2)
		expect.truthy(record, "the run ends when the rider leaves the course")
		expect.near(record.distance, 300, 1.5, "metres")
		expect.truthy(record.score >= math.floor(record.distance), "at least a point a metre")
		expect.equal(kept.finish(41), nil, "and it is only handed over once")
	end,

	["a run that covers ground faster than anything rides is not recorded"] = function()
		local kept = records.create()
		kept.follow(41, packet.decode(sent(1, 0)), 0)
		kept.follow(41, packet.decode(sent(2, 100)), 1)
		expect.equal(kept.follow(41, packet.decode(sent(3, 101, "crashed")), 1.1), nil)
		-- Their next run is judged on its own.
		kept.follow(41, packet.decode(sent(4, 0, "idle")), 5)
		kept.follow(41, packet.decode(sent(5, 0)), 6)
		kept.follow(41, packet.decode(sent(6, 30)), 7)
		local record = kept.follow(41, packet.decode(sent(7, 31, "crashed")), 7.1)
		expect.truthy(record, "an honest run after it")
		expect.near(record.distance, 31, 1, "metres")
	end,

	["the server's account of a run is the screen's own: the same distance and, grabs aside, the same score"] = function()
		-- (Among them the hardest spins and the longest flights there are recordings of.)
		for _, label in { "straight", "side-hit-grab", "pop-crash", "butter-switch", "ice-edge-catch", "pop-spin-180",
			"pop-sketchy", "air-flick", "lip-pop", "late-pop", "tap-hop" } do
			local frames = ridden(label)
			local kept = records.create()
			-- The screen's bookkeeping, begun where this ride begins.
			local screen = table.clone(run.start(run.create()))
			screen.lastDownhill = frames[1].state.position.downhill
			for index, frame in frames do
				local told = packet.decode(packet.encode(index, "running", frame.state, frame.input))
				expect.equal(kept.follow(41, told, index / 60), nil)
				screen = run.step(screen, frame.state, nil, if index == 1 then 0 else 1 / 60)
			end
			local record = kept.finish(41)
			expect.truthy(record, label .. " is kept")
			expect.near(record.distance, screen.distance, 0.05, label .. ": metres")
			expect.near(record.score, screen.score, 1, label .. ": score")
			if label == "side-hit-grab" then
				expect.truthy(record.score > math.floor(record.distance) + 10, `the side hit scored: {record.score} for {record.distance} m`)
			end
		end
	end,

	["a rider dawdling down the run is counted at the course's pace, as the screen counts them"] = function()
		local kept = records.create()
		local screen = run.start(run.create())
		-- Ten seconds, a packet every twentieth of one, at 2 m/s.
		for tick = 0, 200 do
			local state = physics.createRiderState({ speed = 2, position = { across = 0, downhill = tick * 0.1 } })
			kept.follow(41, packet.decode(packet.encode(tick + 1, "running", state, STILL)), tick * 0.05)
			screen = run.step(screen, state, nil, if tick == 0 then 0 else 0.05)
		end
		local record = kept.finish(41)
		expect.truthy(record.distance > 100, `{record.distance} m: more than the 20 m of hill they covered`)
		expect.near(record.distance, screen.distance, 0.05, "metres")
	end,

	["a rider carving across the hill is counted by how fast they go down it, not how fast they go"] = function()
		local kept = records.create()
		local screen = run.start(run.create())
		for tick = 0, 200 do
			-- Ten seconds at 30 m/s, 60 degrees across: 15 m/s down the hill.
			local state = physics.createRiderState({ speed = 30, heading = math.pi / 3,
				position = { across = 0, downhill = tick * 0.75 } })
			kept.follow(41, packet.decode(packet.encode(tick + 1, "running", state, STILL)), tick * 0.05)
			screen = run.step(screen, state, nil, if tick == 0 then 0 else 0.05)
		end
		local record = kept.finish(41)
		expect.near(record.distance, screen.distance, 0.05, "metres")
		expect.truthy(record.distance < 200, `{record.distance} m, not the 300 m their speed would cover`)
	end,

	["nothing is kept of someone who never rode, or who has left"] = function()
		local kept = records.create()
		expect.equal(kept.finish(99), nil)
		kept.follow(41, packet.decode(sent(1, 0, "idle")), 0)
		expect.equal(kept.finish(41), nil, "waiting at the top is not a run")
		kept.follow(41, packet.decode(sent(2, 0)), 1)
		kept.follow(41, packet.decode(sent(3, 20)), 2)
		kept.forget(41)
		expect.equal(kept.finish(41), nil)
	end,
}
