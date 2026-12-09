-- How a fall goes, as the riding rules are told it (shared/rider/fall): the rider
-- slides until the snow has stopped them, lies a moment, gets up over their board,
-- hops it round to point down the hill, and hops off to get going.

local expect = require(script.Parent.expect)
local shared = script.Parent.Parent.SlopeBlox
local terrain3d = require(shared.mountain.terrain3d)
local animation = require(shared.rider.animation)
local fall = require(shared.rider.fall)
local physics = require(shared.rider.physics)

local STEP = 1 / 120
local STILL = table.freeze({ carve = 0, crouch = 0, jump = 0, press = 0, steer = 0, stretch = 0 })
local WHOLE = fall.LIE + fall.GET_UP + fall.TURN + fall.GO
-- Seconds from stopping to each part of what follows.
local TURNING = fall.LIE + fall.GET_UP
local GOING = TURNING + fall.TURN

-- A rider who stopped sliding `seconds` ago, as the fall's rules leave them.
local function stoppedFor(seconds: number, switch: boolean?)
	local state = { crashed = true, crashTimer = WHOLE, speed = 0, switchRiding = switch == true,
		velocity = { across = 0, downhill = 0 }, boardYaw = 0, torsoYaw = 0, boardRotation = 0, torsoRotation = 0,
		position = { across = 0, downhill = 400 } }
	local told = fall.slide(state, seconds, 0.35, "powder")
	state.crashTimer = told.crashTimer
	state.crashed = told.crashTimer > 0
	state.velocity = told.velocity
	state.speed = told.velocity.downhill
	state.boardYaw, state.torsoYaw = told.boardYaw, told.torsoYaw
	return state
end

-- A rider down and sliding at `speed` m/s, `heading` radians off straight down the hill.
local function sliding(speed: number, heading: number?, left: number?, switch: boolean?)
	local way = heading or 0
	return {
		crashed = true,
		crashTimer = left or 2,
		speed = speed,
		switchRiding = switch == true,
		velocity = { across = speed * math.sin(way), downhill = speed * math.cos(way) },
	}
end

-- The state a step of a fall leaves, from what the fall's rules say of it.
local function after(state, told)
	local speed = math.sqrt(told.velocity.across ^ 2 + told.velocity.downhill ^ 2)
	local next = sliding(speed, 0, told.crashTimer, state.switchRiding)
	next.velocity = told.velocity
	next.crashed = told.crashTimer > 0
	return next
end

-- Slide to rest under `rules`: how long it took, how far it went, and the rider stopped.
local function slid(speed: number, surface: string, rules)
	local state = sliding(speed, 0.3)
	local seconds, metres = 0, 0
	while seconds < 30 do
		local told = rules(state, STEP, 0.35, surface)
		local next = after(state, told)
		if next.speed <= 0 then
			return seconds, metres, next
		end
		expect.near(math.atan2(told.velocity.across, told.velocity.downhill), 0.3, 1e-9, "the slide keeps its line")
		expect.truthy(next.speed < state.speed, "and only slows")
		expect.equal(told.crashTimer, WHOLE, "what is left of the fall does not run down while they slide")
		expect.equal(told.boardYaw, nil, "nor is the board turned for them")
		seconds += STEP
		metres += next.speed * STEP
		state = next
	end
	error("never stopped")
end

local function riderAt(speed: number, downhill: number)
	return physics.createRiderState({ surface = "powder", speed = speed, position = { across = 0, downhill = downhill } })
end

-- A rider gone down part way round a spin: a turn and a bit behind them, the board
-- most of a radian further round than their chest.
local function downOutOfASpin()
	return physics.crashRiderOnHazard(physics.createRiderState({ surface = "powder", speed = 14,
		position = { across = 0, downhill = 400 }, boardYaw = 1, boardRotation = 1 + 2 * math.pi,
		torsoYaw = 0.18, torsoRotation = 0.18 + 2 * math.pi }), { kind = "course-edge", x = 1 })
end

local function wrapped(angle: number): number
	return math.atan2(math.sin(angle), math.cos(angle))
end

-- How far round from the rider's body the rules' two counts of turning put the board.
local function boardRound(state): number
	return wrapped(state.boardRotation - state.torsoRotation)
end

return {
	["a fallen rider slides: about ten metres in two seconds from 12 m/s, and forty in three and a half from 30"] = function()
		local seconds, metres = slid(12, "powder", fall.slide)
		expect.near(seconds, 1.97, 0.04, "seconds from 12 m/s")
		expect.near(metres, 10.29, 0.2, "metres from 12 m/s")
		seconds, metres = slid(30, "powder", fall.slide)
		expect.near(seconds, 3.47, 0.04, "seconds from 30 m/s")
		expect.near(metres, 40.34, 0.3, "metres from 30 m/s")
	end,

	["on ice the same rider slides half as far again"] = function()
		local _, powder = slid(12, "powder", fall.slide)
		local _, ice = slid(12, "ice", fall.slide)
		expect.truthy(ice > powder * 1.5, `{ice} m on ice, {powder} m on powder`)
	end,

	["stopped, a rider lies a moment, gets up, hops round and hops off: on their feet they are already going straight down the hill"] = function()
		local _, _, state = slid(12, "powder", fall.slide)
		expect.equal(fall.resting(state), true)
		local lain, rising, after_, last, speed = 0, 0, 0, -1, 0
		while state.crashed and lain + rising + after_ < 30 do
			expect.equal(fall.resting(state), true, "they have stopped sliding, whatever they do next")
			local share = fall.rising(state)
			if share == nil then
				expect.equal(rising, 0, "once they have started up they are not lying again")
				lain += STEP
			elseif share < 1 then
				expect.truthy(share > last, "getting up only goes on")
				expect.equal(after_, 0, "and once up they are up")
				last = share
				rising += STEP
			else
				after_ += STEP
			end
			local told = fall.slide(state, STEP, 0.35, "powder")
			expect.equal(told.boardYaw, 0, "the board is theirs to stand up on, pointing down the hill")
			expect.equal(told.torsoYaw, 0)
			expect.equal(told.velocity.across, 0, "they go nowhere but straight down the hill")
			if lain + rising + after_ < GOING - STEP then
				expect.equal(told.velocity.downhill, 0, "until they hop off they stay where they stopped")
			end
			expect.truthy(told.velocity.downhill >= speed, "and then they only gather speed")
			expect.truthy(told.velocity.downhill - speed < 0.3, `without a leap: {speed} to {told.velocity.downhill} m/s in a step`)
			speed = told.velocity.downhill
			state = after(state, told)
		end
		expect.near(lain, fall.LIE, 0.02, "seconds lying")
		expect.near(rising, fall.GET_UP, 0.02, "seconds getting up")
		expect.near(after_, fall.TURN + fall.GO, 0.02, "seconds hopping round and off")
		expect.truthy(lain > 0.25 and lain < 1, `a moment: {lain} s`)
		expect.truthy(rising > 1.2 and rising < 2.5, `as long as getting up takes: {rising} s`)
		expect.truthy(fall.TURN + fall.GO > 1 and fall.TURN + fall.GO < 2, `three hops: {fall.TURN + fall.GO} s`)
		expect.near(last, 1, 0.01, "all the way up")
		expect.equal(speed, fall.PUSH_OFF, "on their feet they are going as fast as the last hop left them")
		expect.truthy(fall.PUSH_OFF > 3 and fall.PUSH_OFF < 7, `a pace hops could give: {fall.PUSH_OFF} m/s`)
		expect.equal(fall.rising(state), nil, "a rider on their feet is not getting up")
		expect.equal(fall.resting(state), false)
	end,

	["up over the board they hop three times: once to bring it round, and twice down the hill"] = function()
		local flights, flying, peak, peaks = 0, false, 0, {}
		local lastLift, lastSpring, lastTurned = 0, 0, 0
		local speedAt, sunk, tucked, straight = {}, 0, 0, 0
		for tick = 0, math.floor(WHOLE / STEP) + 2 do
			local seconds = tick * STEP
			local state = stoppedFor(seconds)
			local lift, spring, turned = fall.lift(state), fall.spring(state), fall.turned(state)
			if seconds < TURNING - 0.35 then
				expect.equal(lift, 0, "lying and getting up, nothing is hopped")
				expect.equal(spring, 0)
			end
			expect.truthy(lift >= 0, "nobody is pushed into the snow")
			expect.truthy(math.abs(lift - lastLift) < 4.5 * STEP, `they go {(lift - lastLift) / STEP} m/s, {seconds} s in`)
			expect.truthy(spring >= -1 and spring <= 1, `legs {spring}`)
			-- (From sunk to straight is the fastest their legs go: a tenth of a second and more.)
			expect.truthy(math.abs(spring - lastSpring) < 30 * STEP, `their legs go {(spring - lastSpring) / STEP} a second, {seconds} s in`)
			expect.truthy(turned >= lastTurned and turned >= 0 and turned <= 1, "the board only comes round")
			if lift > 0 and not flying then
				flying, peak, tucked = true, 0, 0
				flights += 1
				speedAt[flights] = state.speed
				expect.truthy(sunk > 0.9, `hop {flights}: they sank {sunk} of the way to spring`)
				expect.truthy(spring < -0.4, `hop {flights}: and their legs are straight as the board leaves the snow ({spring})`)
				-- (And were driving until it did: the hips go up with the board, they
				-- do not stand up and then leave.)
				local before = fall.spring(stoppedFor(seconds - 0.035))
				expect.truthy(before > -0.3, `hop {flights}: a moment before it leaves their legs are still driving ({before})`)
				straight = 0
			elseif lift <= 0 and flying then
				flying = false
				peaks[flights] = peak
				sunk = 0
				expect.truthy(straight < -0.5, `hop {flights}: their legs were thrown straight ({straight})`)
				expect.truthy(tucked > 0.4, `hop {flights}: they tucked up {tucked} in the air`)
				-- (Touching down their legs are out to meet the snow, and give from
				-- that moment, not before it: the hips come down onto the board.)
				expect.truthy(spring < 0.25, `hop {flights}: and reached for the snow to land ({spring})`)
				local giving = fall.spring(stoppedFor(seconds + 0.03))
				expect.truthy(giving > spring + 0.25, `hop {flights}: their legs give as it touches ({spring} to {giving})`)
			end
			if flying then
				peak = math.max(peak, lift)
				tucked = math.max(tucked, spring)
				straight = math.min(straight, spring)
				expect.equal(state.speed, speedAt[flights], "in the air nothing pushes them on")
				if flights > 1 then
					expect.equal(turned, 1, "only the first hop turns the board")
				end
			else
				sunk = math.max(sunk, spring)
				expect.truthy(turned == 0 or turned == 1, `the board turns only in the air: {turned} on the snow`)
			end
			lastLift, lastSpring, lastTurned = lift, spring, turned
		end
		expect.equal(flights, 3)
		for hop, high in peaks do
			expect.truthy(high > 0.2 and high < 0.5, `hop {hop} is {high} m high`)
		end
		expect.truthy(sunk > 0.5, `they sank {sunk} to take the last landing`)
		expect.equal(speedAt[1], 0, "the hop that turns them goes nowhere")
		expect.truthy(speedAt[2] > 1.5, `the next is forward: {speedAt[2]} m/s`)
		expect.truthy(speedAt[3] > speedAt[2] + 1.5, `and the last faster: {speedAt[3]} m/s`)
		expect.equal(lastTurned, 1)
		expect.equal(lastLift, 0, "they end on the snow")
		expect.equal(lastSpring, 0, "standing as they ride")
	end,

	["riding, sliding or lying, nobody is hopping"] = function()
		for _, state in { { crashed = false, crashTimer = 0, speed = 14 }, sliding(12, 0, 2), sliding(12, 0, WHOLE),
			stoppedFor(fall.LIE / 2) } do
			expect.equal(fall.lift(state), 0)
			expect.equal(fall.spring(state), 0)
		end
		expect.equal(fall.turned({ crashed = false, crashTimer = 0, speed = 14 }), 1, "a rider on their feet has their board round")
		expect.equal(fall.turned(stoppedFor(fall.LIE / 2)), 0, "one lying has it across the hill yet")
	end,

	["a hopping rider is drawn on the snow lifted under them, board and all"] = function()
		local state = stoppedFor(TURNING + fall.TURN / 2)
		local lift = fall.lift(state)
		expect.truthy(lift > 0.2, "at the top of the first hop")
		local plane = { height = 3, pitch = 0.2, roll = -0.1 }
		local ground, lifted = fall.lifted(state, 3.2, plane)
		expect.near(ground, 3.2 + lift, 1e-12)
		expect.deepNear(lifted, { height = 3 + lift, pitch = 0.2, roll = -0.1 }, 1e-12)
		expect.deepNear(plane, { height = 3, pitch = 0.2, roll = -0.1 }, 0, "what it was given is left as it was")
		local same, own = fall.lifted(stoppedFor(fall.LIE / 2), 3.2, plane)
		expect.equal(same, 3.2, "nothing hopped, nothing lifted")
		expect.equal(own, plane)
		expect.equal(select(2, fall.lifted(state, 3.2, nil)), nil, "with no line for the board there is none to lift")
	end,

	["and in the pose they stand in, with their legs doing the hop: sunk to spring, thrown straight, tucked up"] = function()
		local standing = table.freeze({ crouch = 0.26, jumpStretch = 0, bodyTilt = 0.1 })
		expect.equal(fall.sprung(stoppedFor(fall.LIE / 2), standing), standing, "nothing hopped, the pose is the pose")
		local seen = { sunk = 0, straight = 0 }
		for tick = 0, math.floor((fall.TURN + fall.GO) / STEP) do
			local state = stoppedFor(TURNING - 0.3 + tick * STEP)
			local spring = fall.spring(state)
			local pose = fall.sprung(state, standing)
			expect.equal(pose.bodyTilt, 0.1, "the rest of the pose is the animator's")
			if spring > 1e-6 then
				expect.truthy(pose.crouch > 0.26 and pose.crouch <= 0.5, `sunk {spring}: crouched {pose.crouch}`)
				expect.equal(pose.jumpStretch, 0)
				seen.sunk = math.max(seen.sunk, pose.crouch)
			elseif spring < -1e-6 then
				expect.truthy(pose.crouch < 0.26 and pose.crouch >= 0, `straight {spring}: crouched {pose.crouch}`)
				expect.truthy(pose.jumpStretch > 0, "and stretched")
				seen.straight = math.max(seen.straight, pose.jumpStretch)
			end
		end
		-- (A little: it is their legs folding that takes them down, the next test.)
		expect.truthy(seen.sunk > 0.33, `sunk deepest, the pose is crouched {seen.sunk}`)
		expect.truthy(seen.straight > 0.25, `thrown straight, stretched {seen.straight}`)
		expect.equal(standing.crouch, 0.26, "what it was given is left as it was")
		-- Their arms go with it: down as they sink, up and out as they go up.
		local arms = table.freeze({ table.freeze({ x = 0.1, y = -0.3, out = 0.2 }), table.freeze({ x = -0.1, y = -0.32, out = 0.22 }) })
		local carried = table.freeze({ crouch = 0.26, arms = arms })
		local thrown = fall.sprung(stoppedFor(TURNING + fall.TURN / 2), carried).arms
		local low = fall.sprung(stoppedFor(TURNING - 0.14), carried).arms
		for side = 1, 2 do
			expect.truthy(thrown[side].y > arms[side].y + 0.1, `at the top of a hop, arm {side} is up {thrown[side].y - arms[side].y} m`)
			expect.truthy(thrown[side].out > arms[side].out + 0.05, "and out")
			expect.truthy(low[side].y < arms[side].y - 0.04, `sunk, arm {side} is {arms[side].y - low[side].y} m lower`)
		end
		expect.equal(fall.sprung(stoppedFor(TURNING + fall.TURN / 2), standing).arms, nil, "a pose that carries no arms is given none")
		-- (One who gets up crouched, as they went down, straightens only as far as a
		-- rider standing does: their legs are not thrown from a crouch to straight and back.)
		local crouched = fall.sprung(stoppedFor(TURNING), { crouch = 0.6 }).crouch
		local stood = fall.sprung(stoppedFor(TURNING), { crouch = 0.26 }).crouch
		expect.near(0.6 - crouched, 0.26 - stood, 1e-9, "how far each has straightened")
		-- (A rider already lower than the hop sinks them stays as low as they are.)
		expect.equal(fall.sprung(stoppedFor(TURNING - 0.14), { crouch = 0.9 }).crouch, 0.9)
	end,

	["and their legs fold under them as leg travel, from wherever the hill lets them stand: sunk to spring, tucked up in the air"] = function()
		-- (A crouch alone is lost on a rider pointing down the hill: the leg at the
		-- front is at its reach there, and the hips already stand lower than the pose.)
		local standing = table.freeze({ crouch = 0.26, legOffset = -0.03 })
		local sunk = fall.sprung(stoppedFor(TURNING - 0.14), standing).legOffset
		expect.truthy(sunk < -0.03 - 0.14 and sunk > -0.3, `sunk to spring, their legs are folded {sunk} m`)
		expect.near(fall.sprung(stoppedFor(TURNING), standing).legOffset, -0.03, 1e-9, "thrown straight, nothing is folded")
		local top = fall.sprung(stoppedFor(TURNING + fall.TURN / 2), standing).legOffset
		expect.truthy(top < -0.03 - 0.12 and top > -0.3, `at the top of the hop the board is tucked up {top} m`)
		-- The hops down the hill the same.
		local second = TURNING + fall.TURN + 0.2
		expect.truthy(fall.sprung(stoppedFor(second - 0.1), standing).legOffset < -0.03 - 0.14, "sunk for the second")
		expect.truthy(fall.sprung(stoppedFor(second + 0.18), standing).legOffset < -0.03 - 0.12, "tucked in the second")
		-- (A pose that says nothing of its legs has them standing.)
		expect.truthy(fall.sprung(stoppedFor(TURNING - 0.14), { crouch = 0.26 }).legOffset < -0.14)
		expect.equal(standing.legOffset, -0.03, "what it was given is left as it was")
		-- (Folded from the travel the pose already has: a rider landing on a bump
		-- with their legs soaking it folds further, not back to standing.)
		local soaking = fall.sprung(stoppedFor(TURNING - 0.14), { crouch = 0.26, legOffset = -0.2 }).legOffset
		expect.truthy(soaking < -0.2 - 0.14, `folded from where they were: {soaking} m`)
	end,

	["a rider who rides switch stands up facing the way they ride"] = function()
		local told = fall.slide(sliding(0, 0, 1, true), STEP, 0.35, "powder")
		expect.equal(told.boardYaw, math.pi)
		expect.equal(told.torsoYaw, math.pi)
	end,

	["a rider whose run is over slides to a stop the same way, and stays down"] = function()
		local seconds, metres, state = slid(12, "powder", fall.stay)
		local own, far = slid(12, "powder", fall.slide)
		expect.near(seconds, own, 1e-9)
		expect.near(metres, far, 1e-9)
		for _ = 1, 10 / STEP do
			local told = fall.stay(state, STEP, 0.35, "powder")
			expect.equal(told.crashTimer, WHOLE)
			expect.deepNear(told.velocity, { across = 0, downhill = 0 }, 0, "and goes nowhere")
			state = after(state, told)
			expect.equal(fall.rising(state), nil, "never getting up")
		end
		-- Even one who had already started to.
		expect.equal(fall.stay(sliding(0, 0, 0.5), STEP, 0.35, "powder").crashTimer, WHOLE)
	end,

	["the rider a fallen one gets up as: on their feet where they lie, stopped, square to the hill"] = function()
		local down = physics.crashRiderOnHazard(riderAt(20, 400), { kind = "course-edge", x = 1 })
		local up = fall.upright(down)
		expect.equal(up.crashed, false)
		expect.equal(up.crashReason, nil)
		expect.equal(up.speed, 0)
		expect.deepNear(up.velocity, { across = 0, downhill = 0 }, 0)
		expect.equal(up.heading, 0)
		expect.equal(up.boardYaw, 0)
		expect.equal(up.torsoYaw, 0)
		expect.deepNear(up.position, { across = down.position.across, downhill = down.position.downhill }, 0)
		expect.equal(up.surface, down.surface)
		expect.equal(down.crashed, true, "the fallen rider is left as they were")
		expect.truthy(down.speed > 0)
	end,

	["the rider a fallen one gets up as has the board square under them, however far round it was as they went down"] = function()
		local down = downOutOfASpin()
		expect.near(boardRound(down), 0.82, 1e-9, "down, the board is round from their chest")
		local up = fall.upright(down)
		expect.near(boardRound(up), 0, 1e-9, "how far the counts of turning put the board round from them, stood up")
		expect.near(animation.getRiderPose(up, fall.HANDS_OFF).boardSwing, 0, 1e-9, "and the pose they get up into")
		expect.near(boardRound(down), 0.82, 1e-9, "the fallen rider is left as they were")
	end,

	["down out of a spin, the rules turn the rider to stand up and count it, as they do for the board: nothing of the spin is left on their feet"] = function()
		local state = downOutOfASpin()
		local environment = { surface = "powder", surfaceHeight = terrain3d.snowSurfaceHeight, fall = fall.slide }
		-- The two counts of turning and the two ways they face say the same thing.
		local function agreed(rider): number
			return math.abs(wrapped(rider.boardRotation - rider.torsoRotation - (rider.boardYaw - rider.torsoYaw)))
		end
		local seconds = 0
		while state.crashed do
			state = physics.stepRider(state, STILL, STEP, environment)
			seconds += STEP
			expect.near(agreed(state), 0, 1e-9, `{seconds} s into the fall`)
			assert(seconds < 30, "never got up")
		end
		expect.equal(state.boardYaw, 0, "on their feet, square to the hill")
		expect.equal(state.torsoYaw, 0)
		expect.near(boardRound(state), 0, 1e-9, "and the board is not counted as turned under them")
		for _ = 1, 1 / STEP do
			state = physics.stepRider(state, STILL, STEP, environment)
			expect.near(agreed(state), 0, 1e-9, "riding on")
		end
		expect.near(animation.getRiderPose(state, STILL).boardSwing, 0, 0.05, "riding on, the board is not swung under them")
	end,

	["getting up, the rider is shown stood over the board as it lies, and it is the first hop that brings the two round"] = function()
		-- (Sat above their board on this hill it lies across it, nose to the left.)
		local lies = -math.pi / 2
		for _, switch in { false, true } do
			local riding = if switch then math.pi else 0
			local was = nil
			for tick = 0, math.floor(WHOLE / STEP) do
				local state = stoppedFor(tick * STEP, switch)
				local up = fall.upright(state, lies)
				local turned = fall.turned(state)
				expect.near(wrapped(up.boardYaw - (lies + wrapped(riding - lies) * turned)), 0, 1e-9,
					`{tick * STEP} s in, the board is {turned} of the way round`)
				expect.equal(up.torsoYaw, up.boardYaw, "and they are turned with it")
				-- (Stood on it as they ride it, nose first or tail first: not as a rider
				-- skidding sideways, whose stance the bones would open and close under them.)
				expect.near(wrapped(up.boardYaw - up.heading - riding), 0, 1e-9, "they face along the board as they do riding it")
				expect.near(boardRound(up), 0, 1e-9, "the counts of turning put the board square under them all the way")
				expect.equal(up.crashed, false)
				expect.equal(up.air, 0, "the hop is in the snow they are drawn on, not in the rider")
				expect.equal(up.speed, state.speed, "they are shown going as fast as they go")
				expect.deepNear(up.velocity, { across = 0, downhill = state.speed }, 0)
				if was then
					expect.truthy(math.abs(wrapped(up.boardYaw - was)) < 9 * STEP, "the board does not jump round")
				end
				was = up.boardYaw
			end
			expect.near(wrapped(was - riding), 0, 1e-9, "round to ride")
		end
		-- Nobody having said how the board lies, they are shown square to the hill as before.
		expect.equal(fall.upright(stoppedFor(fall.LIE)).boardYaw, 0)
	end,

	["back on their feet a rider gathers speed: the slowest they may go climbs to the hill's own pace"] = function()
		local pace = physics.riderSpeedRangeAt(400).min
		expect.equal(fall.slowest(0, 400), fall.PUSH_OFF)
		expect.near(fall.slowest(fall.RESTART / 2, 400), (fall.PUSH_OFF + pace) / 2, 1e-9)
		expect.truthy(fall.slowest(fall.RESTART - 0.01, 400) < pace, "never above the hill's own")
		expect.equal(fall.slowest(fall.RESTART, 400), nil, "and then they ride like anybody else")
		expect.equal(fall.slowest(math.huge, 400), nil, "as does a rider who has not fallen")
	end,

	["in the riding rules a rider knocked down slides to rest, gets up where they stopped, and rides off unhurried"] = function()
		local snow = { surface = "powder", surfaceHeight = terrain3d.snowSurfaceHeight, fall = fall.slide }
		local state = physics.crashRiderOnHazard(riderAt(22, 400), { kind = "course-edge", x = 1 })
		local seconds, stoppedAt, stopped = 0, nil, nil
		while state.crashed and seconds < 20 do
			state = physics.stepRider(state, STILL, STEP, snow)
			seconds += STEP
			if state.crashed and state.speed <= 0 then
				stoppedAt = stoppedAt or seconds
				stopped = stopped or state.position.downhill
				expect.equal(state.position.downhill, stopped, "down, they stay where they stopped")
			end
		end
		local hopped = state.position.downhill - stopped
		expect.truthy(hopped > 2 and hopped < 6, `the two hops took them {hopped} m down the hill`)
		expect.truthy(stoppedAt and stoppedAt > 0.5, "they slid for a while first")
		expect.near(seconds - stoppedAt, WHOLE, 0.02, "then lay, got up, and hopped off")
		expect.equal(state.crashed, false)
		expect.equal(state.crashReason, nil)
		expect.near(state.speed, fall.PUSH_OFF, 1e-9, "on their feet at the pace of their last hop")
		expect.near(state.heading, 0, 1e-9)
		expect.near(state.boardYaw, 0, 1e-9)

		local pace = physics.riderSpeedRangeAt(state.position.downhill).min
		local sinceUp, last = 0, state.speed
		local early
		for _ = 1, 3 / STEP do
			local riding = table.clone(snow)
			riding.slowest = fall.slowest(sinceUp, state.position.downhill)
			state = physics.stepRider(state, STILL, STEP, riding)
			sinceUp += STEP
			expect.equal(state.crashed, false, "they do not fall again")
			expect.truthy(state.speed - last < 0.25, `no leap in speed: {last} to {state.speed} m/s in a step`)
			last = state.speed
			if not early and sinceUp >= 0.4 then
				early = state.speed
			end
		end
		expect.truthy(early < pace * 0.75, `still gathering speed after 0.4 s: {early} m/s`)
		expect.truthy(state.speed >= pace - 1e-6, "and up to the hill's pace in the end")
	end,

	["left to the browser's rules, a rider just up is put at the hill's pace in one step"] = function()
		-- (What `slowest` is for: without it the same step is a leap.)
		local snow = { surface = "powder", surfaceHeight = terrain3d.snowSurfaceHeight }
		local up = riderAt(fall.PUSH_OFF, 400)
		local leapt = physics.stepRider(up, STILL, STEP, snow)
		expect.truthy(leapt.speed >= physics.riderSpeedRangeAt(400).min - 1e-6, `{leapt.speed} m/s`)
		snow.slowest = fall.slowest(0, 400)
		local eased = physics.stepRider(up, STILL, STEP, snow)
		expect.truthy(eased.speed < fall.PUSH_OFF + 0.25, `{eased.speed} m/s`)
	end,

	["getting up begins once they have stopped and lain there: not riding, not sliding, not lying"] = function()
		expect.equal(fall.rising({ crashed = false, crashTimer = 1, speed = 0 }), nil, "riding")
		-- (The riding rules knock a rider down with a time of their own: while they
		-- slide, what is left of it is not getting up. It is longer than the hops
		-- down the hill take, and that is how a slide is told from them.)
		local rules = physics.crashRiderOnHazard(riderAt(20, 400), { kind = "course-edge", x = 1 }).crashTimer
		expect.truthy(rules > fall.GO + 0.25, `the rules' own time for a fall is {rules} s, the hops off {fall.GO}`)
		expect.equal(fall.rising(sliding(12, 0, rules)), nil, "sliding, whatever the fall has left on it")
		expect.equal(fall.rising(sliding(0.01, 0, rules)), nil, "sliding, however slowly")
		expect.equal(fall.resting(sliding(0.01, 0, rules)), false)
		local after_ = fall.TURN + fall.GO
		expect.equal(fall.rising(sliding(0, 0, after_ + fall.GET_UP + fall.LIE / 2)), nil, "stopped, and lying where they stopped")
		expect.equal(fall.rising(sliding(0, 0, after_ + fall.GET_UP)), 0, "starting up")
		expect.near(fall.rising(sliding(0, 0, after_ + fall.GET_UP / 4)), 0.75, 1e-12, "three quarters of the way up")
		expect.equal(fall.rising(sliding(0, 0, after_)), 1, "up")
		expect.equal(fall.rising(sliding(0, 0, fall.GO + fall.TURN / 2)), 1, "hopping round, they are up")
		expect.equal(fall.rising(sliding(2, 0, fall.GO / 2)), 1, "and hopping off down the hill: going, but not sliding")
		expect.equal(fall.resting(sliding(2, 0, fall.GO / 2)), true)
		expect.equal(fall.rising(sliding(0, 0, 0)), 1, "up")
	end,
}
