-- The other riders on the mountain, as this device shows them: each a little in
-- the past, moved smoothly between the packets that arrive from them.

local expect = require(script.Parent.expect)
local client = script.Parent.Parent.SlopeBloxClient
local origin = require(client.origin)
local remote = require(client.remote)
local shared = script.Parent.Parent.SlopeBlox
local terrain3d = require(shared.mountain.terrain3d)
local packet = require(shared.game.packet)
local fall = require(shared.rider.fall)
local physics = require(shared.rider.physics)

local STILL = { carve = 0, crouch = 0, jump = 0, press = 0, steer = 0, stretch = 0 }

local function told(sequence: number, across: number, downhill: number, phase: string?)
	local state = physics.createRiderState({ speed = 20, position = { across = across, downhill = downhill } })
	return packet.decode(packet.encode(sequence, phase or "running", state, STILL))
end

-- Riders whose figures only write down what they are asked to show. `changes`
-- are put over what the riders are given (who is `known`, a figure that `fails`).
local function watching(changes: { [string]: any }?)
	local built, shown, destroyed, hidden, warned = {}, {}, {}, {}, {}
	local given = {
		origin = origin.create(),
		build = function(userId)
			table.insert(built, userId)
			return {
				apply = function(frame, pose, from)
					shown[userId] = { frame = frame, pose = pose, from = from }
				end,
				hide = function()
					table.insert(hidden, userId)
				end,
				destroy = function()
					table.insert(destroyed, userId)
				end,
			}
		end,
		warn = function(message)
			table.insert(warned, message)
		end,
	}
	for key, value in changes or {} do
		given[key] = value
	end
	local others = remote.create(given)
	return others, { built = built, shown = shown, destroyed = destroyed, hidden = hidden, warned = warned }
end

local function place(seen, userId: number)
	local frame = seen.shown[userId].frame
	return frame.origin.x, -frame.origin.z
end

-- Another rider's own game, a frame at a time: their rules stepped (a fall going by
-- `rules`), told twenty times a second unless `unheard`, and shown here.
local function theirs(others, speed: number, rules)
	local self = {
		state = physics.createRiderState({ surface = "powder", speed = speed, position = { across = 0, downhill = 400 } }),
		now = 0,
		rules = rules,
		phase = "running",
		-- The keys they hold.
		input = STILL,
	}
	local frames, sequence = 0, 0

	function self.frame(unheard: boolean?)
		local snow = { surface = "powder", surfaceHeight = terrain3d.snowSurfaceHeight, fall = self.rules }
		self.state = physics.stepRider(physics.stepRider(self.state, self.input, 1 / 120, snow), self.input, 1 / 120, snow)
		self.now += 1 / 60
		frames += 1
		if frames % 3 == 0 and not unheard then
			sequence += 1
			others.receive(41, packet.decode(packet.encode(sequence, self.phase, self.state, self.input)), self.now)
		end
		others.update(self.now, 1 / 60, self.state.position.downhill)
	end

	function self.knock()
		self.state = physics.crashRiderOnHazard(self.state, { kind = "course-edge", x = 1 })
	end

	return self
end

-- How far a shown rider's head is above the snow under it.
local function headUp(seen, userId: number): number
	local frame = seen.shown[userId].frame
	local head = frame.parts.head.position
	return head.y - terrain3d.snowSurfaceHeight(frame.origin.x + head.x, -(frame.origin.z + head.z), "powder")
end

return {
	["a rider who falls is shown as a body: down where their packets say, and up again when they are"] = function()
		local others, seen = watching()
		local their = theirs(others, 15, fall.slide)
		for _ = 1, 30 do
			their.frame()
		end
		local standing = headUp(seen, 41)
		expect.equal(type(seen.shown[41].pose.fall), "number")
		their.knock()
		-- Until they have stopped and lain there a moment.
		while not (fall.resting(their.state) and their.state.crashTimer <= fall.GET_UP + fall.TURN + fall.GO + 0.15) do
			their.frame()
			-- (The body is all of the fall: under it they are posed plainly standing,
			-- which is what they get up into, and never in the browser's fall.)
			expect.equal(seen.shown[41].pose.fall, 0)
			assert(their.now < 20, "never came to rest")
		end
		local stopped = their.state.position.downhill
		expect.truthy(headUp(seen, 41) < standing * 0.55, `down: head {headUp(seen, 41)} m up, of {standing} m riding`)
		expect.near(-seen.shown[41].frame.origin.z, stopped, 0.3, "where they stopped")
		expect.equal(seen.shown[41].frame.holds[1], 0)
		-- Then they get up, and a little later (what is shown is a little in the past) so do they here.
		while their.state.crashed do
			their.frame()
			expect.equal(seen.shown[41].pose.fall, 0)
			assert(their.now < 30, "never got up")
		end
		for _ = 1, 12 do
			their.frame()
		end
		expect.truthy(headUp(seen, 41) > standing - 0.25, `up: head {headUp(seen, 41)} m`)
		expect.equal(#seen.warned, 0)
	end,

	["a rider getting going is shown as their own device shows them: stood over the board across the hill, hopped round, and hopped off"] = function()
		local others, seen = watching()
		local their = theirs(others, 15, fall.slide)
		for _ = 1, 30 do
			their.frame()
		end
		their.knock()
		-- How high the middle of their board is shown over the snow, how nearly it
		-- points down the hill (0 across it, 1 straight down), and how far their hips
		-- are from their ankles (the two legs' mean).
		local function board(): (number, number, number)
			local frame = seen.shown[41].frame
			local at = frame.parts.board.position
			local feet, hips = frame.joints.ankles, frame.joints.hips
			local dx, dz = feet[1].x - feet[2].x, feet[1].z - feet[2].z
			return at.y - terrain3d.snowSurfaceHeight(frame.origin.x + at.x, -(frame.origin.z + at.z), "powder"),
				math.abs(dz) / math.sqrt(dx * dx + dz * dz),
				(hips[1]:distanceTo(feet[1]) + hips[2]:distanceTo(feet[2])) / 2
		end
		local hops, flying, across, highest, after = 0, false, 0, 0, 0
		local legs, long, tucked, lastUp, jump = {}, 0, 0, nil, 0
		-- (What is shown is a little in the past: it is watched a moment longer than they take.)
		while their.state.crashed or after < 12 do
			their.frame()
			assert(their.now < 30, "never got up")
			if not their.state.crashed then
				after += 1
			end
			local up, along, leg = board()
			table.insert(legs, leg)
			local rising = fall.rising(their.state)
			-- (Up over it, and not yet sunk to spring.)
			if rising and rising > 0.9 and rising < 0.97 then
				across = math.max(across, along)
			end
			if rising == 1 or not their.state.crashed then
				highest = math.max(highest, up)
				-- (Between the times they are heard from the hops go on, frame by frame.)
				jump = math.max(jump, math.abs(up - (lastUp or up)))
				if up > 0.14 and not flying then
					flying = true
					hops += 1
					long, tucked = leg, leg
					local short = leg
					for back = math.max(1, #legs - 16), #legs do
						short = math.min(short, legs[back])
					end
					expect.truthy(long - short > 0.08, `hop {hops}: their legs straighten {long - short} m to spring it`)
				elseif up < 0.08 and flying then
					flying = false
					expect.truthy(long - tucked > 0.06, `hop {hops}: the board is tucked up {long - tucked} m under them`)
				end
				if flying then
					tucked = math.min(tucked, leg)
				end
			end
			lastUp = up
		end
		expect.truthy(across < 0.5, `up over it, the board is shown lying across the hill: {across} of the way down it`)
		expect.equal(hops, 3, "the times it is shown off the snow")
		expect.truthy(highest > 0.2 and highest < 0.6, `as high as {highest} m`)
		expect.truthy(jump < 0.09, `the board is never moved {jump} m up or down in a frame`)
		local up, along = board()
		expect.truthy(along > 0.9, `and they ride off down the hill: {along}`)
		expect.truthy(up < 0.1, "on the snow")
		expect.equal(#seen.warned, 0)
	end,

	["another rider's flip is told and drawn, turning smoothly between the times they are heard from"] = function()
		local others, seen = watching()
		local heard = {}
		local function tell(sequence: number, flip: number, at: number)
			local state = table.clone(physics.createRiderState({ grounded = false, air = 3, speed = 15,
				position = { across = 0, downhill = 400 + sequence } }))
			state.flip = flip
			state.slideTurn = 0.5
			local decoded = packet.decode(packet.encode(sequence, "running", state, STILL))
			table.insert(heard, decoded.state)
			others.receive(41, decoded, at)
		end
		for sequence = 1, 10 do
			tell(sequence, (sequence - 1) * 0.4, sequence * 0.05)
		end
		expect.near(heard[3].flip, 0.8, 1e-6, "the flip is told")
		expect.near(heard[3].slideTurn, 0.5, 1e-6, "and the slide")
		local lastTilt, jump = nil, 0
		local upsideDown = false
		for frame = 0, 20 do
			local now = 0.2 + frame / 60
			others.update(now, 1 / 60, 400)
			local shown = seen.shown[41].frame
			local hips = shown.joints.hips
			local up = shown.parts.head.position.y - (hips[1].y + hips[2].y) / 2
			if up < -0.3 then
				upsideDown = true
			end
			if lastTilt then
				jump = math.max(jump, math.abs(up - lastTilt))
			end
			lastTilt = up
		end
		expect.truthy(upsideDown, "seen upside down")
		expect.truthy(jump < 0.25, `the head moves {jump} m a frame about the hips: no steps`)
	end,

	["a rider getting up goes on getting up between the times they are heard from"] = function()
		local others, seen = watching()
		local their = theirs(others, 15, fall.slide)
		for _ = 1, 30 do
			their.frame()
		end
		their.knock()
		while (fall.rising(their.state) or 0) < 0.25 do
			their.frame()
			assert(their.now < 20, "never began to get up")
		end
		-- Nothing is heard for most of a second.
		local was = headUp(seen, 41)
		for _ = 1, 48 do
			their.frame(true)
		end
		expect.truthy(headUp(seen, 41) > was + 0.6, `their head came up from {was} m to {headUp(seen, 41)} m`)
		-- And heard from again, they finish as they would have.
		local standing
		while their.state.crashed do
			their.frame()
		end
		for _ = 1, 12 do
			their.frame()
		end
		standing = headUp(seen, 41)
		expect.truthy(standing > was + 0.6, `up: head {standing} m`)
	end,

	["a rider who stays down where they are, their run over, stays down here too"] = function()
		local others, seen = watching()
		local their = theirs(others, 15, fall.slide)
		for _ = 1, 30 do
			their.frame()
		end
		local standing = headUp(seen, 41)
		-- (Off the course: that ends the run, and a rider whose run has ended stays down.)
		their.rules = fall.stay
		their.phase = "falling"
		their.knock()
		for frame = 1, 3 * 60 do
			their.phase = if frame > 81 then "crashed" else "falling"
			their.frame()
		end
		for _ = 1, 5 * 60 do
			their.frame()
			local head = headUp(seen, 41)
			expect.truthy(head < standing * 0.55, `still down: head {head} m up`)
		end
	end,

	["a fallen rider's avatar is told how thick it is, so it lies on the snow and not in it"] = function()
		local fitted = {}
		local others, seen = watching()
		-- (The figure a real game builds says how thick the avatar is; see client/figure.)
		local plain = remote.create({
			origin = origin.create(),
			build = function(userId)
				return {
					body = { radii = { torso = 0.3, arm = 0.25, leg = 0.25, head = 0.3 } },
					apply = function(frame)
						fitted[userId] = frame
					end,
					hide = function() end,
					destroy = function() end,
				}
			end,
		})
		local snow = { surface = "powder", surfaceHeight = terrain3d.snowSurfaceHeight, fall = fall.stay }
		local state = physics.crashRiderOnHazard(physics.createRiderState({ surface = "powder", speed = 12,
			position = { across = 0, downhill = 400 } }), { kind = "course-edge", x = 1 })
		local now, sequence = 0, 0
		for frames = 1, 8 * 60 do
			state = physics.stepRider(state, STILL, 1 / 60, snow)
			now += 1 / 60
			if frames % 3 == 0 then
				sequence += 1
				-- (Their run is over: they stay down.)
				local decoded = packet.decode(packet.encode(sequence, "crashed", state, STILL))
				others.receive(41, decoded, now)
				plain.receive(41, decoded, now)
			end
			others.update(now, 1 / 60, state.position.downhill)
			plain.update(now, 1 / 60, state.position.downhill)
		end
		local function trunk(frame): number
			local low = math.huge
			for _, joint in { frame.joints.hips[1], frame.joints.hips[2], frame.joints.shoulders[1], frame.joints.shoulders[2] } do
				low = math.min(low, joint.y - terrain3d.snowSurfaceHeight(frame.origin.x + joint.x, -(frame.origin.z + joint.z), "powder"))
			end
			return low
		end
		local slim, thick = trunk(seen.shown[41].frame), trunk(fitted[41])
		expect.truthy(thick > slim + 0.1, `trunk {thick} m off the snow, against {slim} m for a figure that does not say`)
	end,

	["a rider first heard of mid-run is shown where they are"] = function()
		local others, seen = watching()
		others.receive(41, told(120, -6, 400), 10)
		others.update(10.02, 1 / 60, 380)
		expect.deepNear(seen.built, { 41 }, 0)
		local across, downhill = place(seen, 41)
		expect.near(across, -6, 1e-4)
		expect.near(downhill, 400, 1e-9)
		expect.truthy(seen.shown[41].frame.parts.head.position.y ~= nil, "posed")
	end,

	["between packets a rider is shown a tenth of a second ago, part of the way from one place to the next"] = function()
		local others, seen = watching()
		others.receive(41, told(1, 0, 100), 0)
		others.receive(41, told(2, 2, 103), 0.1)
		others.update(0.15, 1 / 60, 100)
		local across, downhill = place(seen, 41)
		expect.near(downhill, 101.5, 1e-6, "half way down")
		expect.near(across, 1, 1e-4, "and half way across")
		others.update(0.2, 1 / 60, 100)
		across, downhill = place(seen, 41)
		expect.near(downhill, 103, 1e-6, "then at the newer place")
	end,

	["when packets stop a rider carries on a moment as they were going, then waits"] = function()
		local others, seen = watching()
		others.receive(41, told(1, 0, 100), 0)
		others.receive(41, told(2, 0, 103), 0.1)
		others.update(0.3, 1 / 60, 100)
		local _, downhill = place(seen, 41)
		expect.near(downhill, 106, 1e-6, "a tenth of a second past the last packet")
		others.update(2, 1 / 60, 100)
		local _, later = place(seen, 41)
		expect.truthy(later > 106 and later < 112, `held at {later} m, not carried down the hill for two seconds`)
	end,

	["at the pace riders really send, twenty packets a second, a rider moves a little every frame and never in steps"] = function()
		local others, seen = watching()
		-- 30 m/s down the hill and 4 m/s across it: 1.5 m and 0.2 m between packets.
		local sent, last = 0, nil
		local longest, shortest = 0, math.huge
		for frame = 0, 90 do
			local now = frame / 60
			while sent * 0.05 <= now + 1e-9 do
				others.receive(41, told(sent + 1, sent * 0.2, 100 + sent * 1.5), sent * 0.05)
				sent += 1
			end
			others.update(now, 1 / 60, 100)
			local across, downhill = place(seen, 41)
			-- Once there is a tenth of a second of packets behind what is shown.
			if last and now > 0.2 then
				longest = math.max(longest, downhill - last)
				shortest = math.min(shortest, downhill - last)
				expect.near(across, (downhill - 100) / 1.5 * 0.2, 1e-3, "across in step with down the hill")
			end
			last = downhill
		end
		-- A sixtieth of a second at 30 m/s is half a metre.
		expect.near(longest, 0.5, 0.02, `the longest step in a frame, {longest} m`)
		expect.near(shortest, 0.5, 0.02, `and the shortest, {shortest} m`)
		local _, final = place(seen, 41)
		expect.near(final, 100 + (90 / 60 - remote.DELAY) * 30, 0.02, "a tenth of a second behind where they are")
	end,

	["another rider gets low at the game's own pace, as the player's own rider does"] = function()
		local others, seen = watching()
		local sent = 0
		-- How high their hips ride over their board, each frame.
		local hips = {}
		for frame = 0, 120 do
			local now = frame / 60
			while sent * 0.05 <= now + 1e-9 do
				local state = physics.createRiderState({ speed = 20, position = { across = 0, downhill = 100 + sent } })
				local input = table.clone(STILL)
				-- Three quarters of a second in, they hold the crouch.
				input.crouch = if sent >= 15 then 1 else 0
				others.receive(41, packet.decode(packet.encode(sent + 1, "running", state, input)), sent * 0.05)
				sent += 1
			end
			others.update(now, 1 / 60, 100 + now * 20)
			local parts = seen.shown[41].frame.parts
			hips[frame] = parts.body.position.y - parts.board.position.y
		end
		expect.truthy(hips[30] - hips[120] > 0.12, `they get low: hips {hips[30]} m over the board, then {hips[120]}`)
		for frame = 1, 120 do
			expect.truthy(math.abs(hips[frame] - hips[frame - 1]) < 0.045,
				`frame {frame}: hips {hips[frame - 1]} m over the board, then {hips[frame]}`)
		end
	end,

	-- (Their own clock is only told twenty times a second: here time passes every
	-- frame, and the hand settles to the snow in every one of them.)
	["another rider's hand on the snow is on the mountain's own snow, and skims it as the player's own does"] = function()
		for _, carve in { 1, -1 } do
			local others, seen = watching()
			local their = theirs(others, 18, fall.slide)
			their.state = physics.createRiderState({ surface = "powder", speed = 18, position = { across = 0, downhill = 700 } })
			their.input = table.freeze({ carve = carve, crouch = 1, jump = 0, press = 0, steer = 0, stretch = 0 })
			local laid, off, deepest, moved, steps = 0, 0, 0, 0, 0
			local last
			for _ = 1, 330 do
				their.frame()
				-- (Nobody is shown before their first packets have come.)
				local frame = seen.shown[41] and seen.shown[41].frame
				local side = if frame and frame.holds[1] > frame.holds[2] then 1 else 2
				if frame and frame.holds[side] > 0.95 then
					local grip = frame.grips[side]
					local snow = terrain3d.snowSurfaceHeight(frame.origin.x + grip.x, -(frame.origin.z + grip.z), "powder")
					laid += 1
					off += math.abs(grip.y - snow)
					deepest = math.max(deepest, snow - grip.y)
					-- How high the place it is held is, from the hips.
					local from = grip.y - frame.parts.body.position.y
					if last then
						moved += math.abs(from - last)
						steps += 1
					end
					last = from
				else
					last = nil
				end
			end
			expect.truthy(laid > 150, `carve {carve}: a hand is laid for {laid} frames`)
			expect.truthy(off / laid < 0.07, `carve {carve}: held {off / laid} m off the snow, frame for frame`)
			expect.truthy(deepest < 0.08 + 1e-6, `carve {carve}: {deepest} m under it at the most`)
			expect.truthy(moved / steps * 60 < 0.6, `carve {carve}: where it is held goes up and down {moved / steps * 60} m/s from the hips`)
		end
	end,

	["a rider not heard from for three seconds is taken away, and is back with their next packet"] = function()
		local others, seen = watching()
		others.receive(41, told(1, 0, 100), 0)
		others.update(0.1, 1 / 60, 100)
		expect.deepNear(seen.built, { 41 }, 0)
		others.update(remote.SILENT - 0.1, 1 / 60, 100)
		expect.equal(#seen.destroyed, 0, "still there just under three seconds on")
		others.update(remote.SILENT + 0.1, 1 / 60, 100)
		expect.deepNear(seen.destroyed, { 41 }, 0)
		others.receive(41, told(2, 0, 130), 10)
		others.update(10.2, 1 / 60, 100)
		expect.deepNear(seen.built, { 41, 41 }, 0)
		local _, downhill = place(seen, 41)
		expect.near(downhill, 130, 1e-9)
	end,

	["a packet from somebody who is not on the server (it came after they left) is ignored"] = function()
		local here = { [41] = true }
		local others, seen = watching({ known = function(userId)
			return here[userId] == true
		end })
		others.receive(41, told(1, 0, 100), 0)
		others.receive(77, told(1, 0, 100), 0)
		others.update(0.1, 1 / 60, 100)
		expect.deepNear(seen.built, { 41 }, 0)
		-- They leave; a last packet of theirs arrives late.
		here[41] = nil
		others.remove(41)
		others.receive(41, told(2, 0, 103), 0.2)
		seen.shown[41] = nil
		others.update(0.3, 1 / 60, 100)
		expect.equal(seen.shown[41], nil, "not stood up again")
		expect.deepNear(seen.built, { 41 }, 0)
	end,

	["a figure that cannot be built is not asked for again at once, and is said once"] = function()
		local asked = 0
		local others, seen = watching({ build = function()
			asked += 1
			error("no avatar to be had")
		end })
		others.receive(41, told(1, 0, 100), 0)
		for frame = 1, 60 do
			others.receive(41, told(1 + frame, 0, 100), frame / 60)
			others.update(frame / 60, 1 / 60, 100)
		end
		expect.equal(asked, 1, "a second of frames, one try")
		others.receive(41, told(100, 0, 100), remote.RETRY + 0.2)
		others.update(remote.RETRY + 0.2, 1 / 60, 100)
		expect.equal(asked, 2, "and another once it has waited")
		expect.equal(#seen.warned, 1)
	end,

	["one rider who cannot be posed is left out, and everybody else is still drawn"] = function()
		local tried = 0
		local others, seen
		others, seen = watching({ build = function(userId)
			return {
				apply = function(frame)
					if userId == 41 then
						tried += 1
						error("a rider nobody can draw")
					end
					seen.shown[userId] = { frame = frame }
				end,
				hide = function() end,
				destroy = function()
					table.insert(seen.destroyed, userId)
				end,
			}
		end })
		for frame = 0, 30 do
			others.receive(41, told(1 + frame, -3, 100), frame / 60)
			others.receive(42, told(1 + frame, 3, 100), frame / 60)
			others.update(frame / 60, 1 / 60, 100)
		end
		expect.truthy(seen.shown[42], "the other rider is drawn")
		expect.equal(tried, 1, "the one who cannot be is tried once")
		expect.deepNear(seen.destroyed, { 41 }, 0)
		expect.equal(#seen.warned, 1)
	end,

	["a rider who starts again at the top is shown there at once, not slid back up the hill"] = function()
		local others, seen = watching()
		others.receive(41, told(1, 0, 600), 0)
		others.receive(41, told(2, 0, 603), 0.1)
		others.receive(41, told(3, -3, 0, "idle"), 0.2)
		others.update(0.25, 1 / 60, 20)
		expect.truthy(seen.shown[41], "drawn, near us at the top")
		local across, downhill = place(seen, 41)
		expect.near(downhill, 0, 1e-9)
		expect.near(across, -3, 1e-4)
	end,

	["a packet no newer than the last one from that rider is ignored"] = function()
		local others, seen = watching()
		others.receive(41, told(5, 0, 100), 0)
		others.receive(41, told(4, 0, 900), 0.05)
		others.receive(41, told(5, 0, 900), 0.06)
		others.update(1, 1 / 60, 100)
		local _, downhill = place(seen, 41)
		expect.near(downhill, 100, 1e-9)
	end,

	["what does not decode is ignored"] = function()
		local others, seen = watching()
		others.receive(41, nil, 0)
		others.update(1, 1 / 60, 0)
		expect.equal(#seen.built, 0)
	end,

	["a rider far up or down the hill is not drawn; their figure is put by, and brought out again when they are near"] = function()
		local others, seen = watching()
		others.receive(41, told(1, 0, 1000), 0)
		others.update(0.1, 1 / 60, 100)
		expect.equal(#seen.built, 0, "900 m away: no figure")
		others.receive(41, told(2, 0, 340), 1)
		others.update(1.2, 1 / 60, 100)
		expect.equal(#seen.built, 1, "240 m away: a figure")
		others.receive(41, told(3, 0, 1000), 2)
		seen.shown[41] = nil
		others.update(2.2, 1 / 60, 100)
		others.update(2.3, 1 / 60, 100)
		expect.deepNear(seen.hidden, { 41 }, 0)
		expect.equal(seen.shown[41], nil, "and not posed while it is put by")
		expect.equal(#seen.destroyed, 0, "not thrown away: every rider goes down the hill and comes back to the top")
		others.receive(41, told(4, 0, 120), 3)
		others.update(3.2, 1 / 60, 100)
		expect.equal(#seen.built, 1, "back beside us: the same figure")
		local _, downhill = place(seen, 41)
		expect.near(downhill, 120, 1e-9)
	end,

	["each rider is drawn from wherever the scene's middle is now"] = function()
		local middle = origin.create()
		local from
		local others = remote.create({
			origin = middle,
			build = function()
				return { apply = function(_, _, given)
					from = given
				end, destroy = function() end }
			end,
		})
		others.receive(41, told(1, 0, 700), 0)
		middle.recenter(0, 700)
		others.update(0.2, 1 / 60, 700)
		expect.equal(from.z, -middle.downhill)
		expect.truthy(middle.downhill > 600, "the middle followed")
	end,

	["a rider who leaves is taken away; one never heard of is nothing to take"] = function()
		local others, seen = watching()
		others.remove(77)
		others.receive(41, told(1, 0, 50), 0)
		others.update(0.1, 1 / 60, 50)
		others.remove(41)
		expect.deepNear(seen.destroyed, { 41 }, 0)
		seen.shown[41] = nil
		others.update(0.2, 1 / 60, 50)
		expect.equal(seen.shown[41], nil, "and is not drawn again")
		others.destroy()
	end,

	["a figure that takes time to build is not drawn, or built twice, while it is being made"] = function()
		local ready = Instance.new("BindableEvent")
		local builds, applied = 0, 0
		local others = remote.create({
			origin = origin.create(),
			build = function()
				builds += 1
				ready.Event:Wait()
				return { apply = function()
					applied += 1
				end, destroy = function() end }
			end,
		})
		others.receive(41, told(1, 0, 50), 0)
		others.update(0.1, 1 / 60, 50)
		others.update(0.2, 1 / 60, 50)
		expect.equal(builds, 1)
		expect.equal(applied, 0)
		ready:Fire()
		task.wait()
		others.update(0.3, 1 / 60, 50)
		expect.equal(applied, 1)
		others.destroy()
	end,
}
