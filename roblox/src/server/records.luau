-- The server's own account of each run, from the packets it passes on. It keeps
-- the same books the rider's screen keeps (the run rules in shared/game/run), so
-- what it records is what the rider saw, give or take a packet. A run that
-- covers ground faster than anything rides is not kept; nor one that spins a board
-- faster than the rules can, hangs in the air, or scores one side hit twice.

local rules = require(script.Parent.rules)
local books = require(rules.game.run)
local physics = require(rules.rider.physics)

local records = {}

-- How much faster than the rules' top speed a run may seem to go, packets being
-- late and early, and how many metres of start it is given.
local LEEWAY = 1.1
local HEAD_START = 10
-- The fastest the rules turn a board in the air, in radians a second: the most
-- spin they give one (6) over the least a rider's stance resists it (0.6), and
-- what a held carve adds (0.35). And how far round a flight may already be when the
-- server first hears of it, packets being late and early.
local FASTEST_SPIN = 6 / 0.6 + 0.35
local SPIN_START = math.pi
-- Longer off the snow than this, in seconds, is not a flight. (The longest there
-- is a recording of is a second and a half.)
local LONGEST_FLIGHT = 8

function records.create()
	local runs: { [number]: any } = {}
	local self = {}

	local function result(run)
		if run.refused then
			return nil
		end
		return { distance = run.going.distance, score = run.going.score }
	end

	local function advance(run, state, now: number)
		-- A packet carries how fast the rider goes and which way; the books count by
		-- how fast they go down the hill.
		local told = table.clone(state)
		told.velocity = { across = state.speed * math.sin(state.heading), downhill = state.speed * math.cos(state.heading) }
		-- (No pose here, so a grab adds nothing: the server scores the air itself.)
		local points = run.going.trickPoints
		run.going = books.step(run.going, told, nil, now - run.at)
		run.at = now
		local fastest = physics.riderSpeedRangeAt(state.position.downhill).max * LEEWAY
		if run.going.distance > fastest * (now - run.start) + HEAD_START then
			run.refused = true
		end
		-- In the air: no longer than a flight lasts, and turned no further than a board can be.
		if state.air > 0 then
			local flight = run.flight
			if not flight then
				flight = { at = now, rotation = state.boardRotation }
				run.flight = flight
			end
			local lasted = now - flight.at
			if lasted > LONGEST_FLIGHT
				or math.abs(state.boardRotation - flight.rotation) > FASTEST_SPIN * LEEWAY * lasted + SPIN_START then
				run.refused = true
			end
		else
			run.flight = nil
		end
		-- A side hit scores once a run: nobody comes back up the hill to it.
		if run.going.trickPoints > points and run.going.trickNotice then
			local hit = run.going.trickNotice.featureId
			if run.hits[hit] then
				run.refused = true
			end
			run.hits[hit] = true
		end
	end

	-- Take in one packet from a rider. Answers the run's record when this packet
	-- ends it (the rider is no longer "running"), nil otherwise or if it is not kept.
	function self.follow(userId: number, decoded, now: number)
		local run = runs[userId]
		if decoded.phase == "running" then
			if not run then
				-- The run is counted from where the server first hears of it.
				local going = table.clone(books.start(books.create()))
				going.lastDownhill = decoded.state.position.downhill
				run = { start = now, at = now, going = going, refused = false, hits = {} }
				runs[userId] = run
			end
			advance(run, decoded.state, now)
			return nil
		end
		if not run then
			return nil
		end
		runs[userId] = nil
		return result(run)
	end

	-- End whatever run the rider is on (they left): its record, or nil.
	function self.finish(userId: number)
		local run = runs[userId]
		runs[userId] = nil
		return run and result(run)
	end

	function self.forget(userId: number)
		runs[userId] = nil
	end

	return self
end

return records
