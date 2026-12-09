-- One frame of riding, as src/rider/index.js runs it: the keys in, the rules
-- stepped, the camera and the pose worked out, the bones placed.

local expect = require(script.Parent.expect)
local fixtures = require(script.Parent.fixtures)
local ride = require(script.Parent.Parent.SlopeBloxClient.ride)
local shared = script.Parent.Parent.SlopeBlox
local terrain3d = require(shared.mountain.terrain3d)
local fall = require(shared.rider.fall)
local physics = require(shared.rider.physics)

local STILL = table.freeze({ carve = 0, crouch = 0, jump = 0, press = 0, steer = 0, stretch = 0 })
local FRAME = 1 / 60

local function with(changes)
	local input = table.clone(STILL)
	for key, value in changes do
		input[key] = value
	end
	return input
end

-- A recorded ride, driven a frame at a time through `ride` the way the game drives it.
local function replayed(label: string)
	for _, case in fixtures.load("wholeRide").cases do
		if case.label == label then
			local start, runs, options = case.args[1], case.args[2], case.args[3]
			local riding = ride.create({ surface = options.surface })
			riding.reset(start)
			local trace = {}
			local frame = 0
			local wentDown = 0
			local last
			for _, run in runs do
				for _ = 1, run.frames do
					if options.knock and frame == options.knock.frame then
						riding.impact({ kind = "course-edge", x = riding.state().position.across + options.knock.x })
					end
					last = riding.advance(FRAME, run.input, "running")
					table.insert(trace, fixtures.stateDigest(last.state))
					wentDown += if last.crashedNow then 1 else 0
					frame += 1
				end
			end
			return { trace = trace, final = last.state }, case.expect, fixtures.load("wholeRide").tolerance, wentDown
		end
	end
	error("no recorded ride " .. label)
end

-- How far the head is above the snow under it, in a frame.
local function headUp(frame): number
	local head = frame.parts.head.position
	return head.y - terrain3d.snowSurfaceHeight(frame.origin.x + head.x, -(frame.origin.z + head.z), "powder")
end

-- A rider a moment into a run, part way down the hill, and how high their head rides.
local function underWay()
	local riding = ride.create()
	riding.reset({ position = { across = 0, downhill = 300 } })
	local shown
	for _ = 1, 30 do
		shown = riding.advance(FRAME, STILL, "running")
	end
	return riding, headUp(shown.frame)
end

return {
	-- (A ride with a fall in it no longer goes as the browser's does: there the rider
	-- is on their feet two seconds later whatever happened. The browser's own fall is
	-- still held to the JavaScript where it is ported, in physics.spec.)
	["a recorded ride, driven frame by frame, goes exactly as it does in the JavaScript"] = function()
		for _, label in { "straight", "pop-spin-180", "side-hit-grab", "groomed", "goofy" } do
			local actual, expected, tolerance = replayed(label)
			expect.deepNear(actual, expected, tolerance, label)
		end
	end,

	["a frame longer than a tenth of a second is ridden as a tenth"] = function()
		local long, tenth = ride.create(), ride.create()
		long.reset()
		tenth.reset()
		local far = long.advance(30, STILL, "running").state
		local near = tenth.advance(0.1, STILL, "running").state
		expect.truthy(near.position.downhill > 1, "a tenth of a second is ridden")
		expect.deepNear(fixtures.stateDigest(far), fixtures.stateDigest(near), 1e-12, "the same place")
	end,

	["a frame of no time, or of time running backwards, moves nothing"] = function()
		local riding = ride.create()
		riding.reset()
		local before = riding.state()
		expect.equal(riding.advance(0, STILL, "running").state, before)
		expect.equal(riding.advance(-1, STILL, "running").state, before)
	end,

	["waiting at the top the rider stands still, and time still passes for how they stand"] = function()
		local riding = ride.create()
		riding.reset()
		local first = riding.advance(0.05, with({ jump = 1, carve = 1 }), "idle")
		local later = riding.advance(0.05, STILL, "idle")
		expect.equal(riding.state().position.downhill, 0)
		expect.equal(first.state.speed, 0)
		expect.equal(first.state.velocity.downhill, 0)
		expect.near(later.state.elapsed - first.state.elapsed, 0.05, 1e-12, "the wait is shown passing")
		-- And the jump pressed while waiting is not saved up for the drop in.
		local dropped = riding.advance(FRAME, STILL, "running")
		expect.equal(dropped.input.jump, 0)
		expect.truthy(dropped.state.position.downhill > 0, "then they ride")
		expect.truthy(dropped.state.elapsed < 0.05, "from their own clock, not the wait's")
	end,

	["a jump is given to the rules once and shown in that frame's input"] = function()
		local riding = ride.create()
		riding.reset()
		riding.advance(FRAME, STILL, "running")
		expect.equal(riding.advance(FRAME, with({ jump = 1 }), "running").input.jump, 1)
		expect.equal(riding.advance(FRAME, STILL, "running").input.jump, 0)
	end,

	["once the run is over a rider on their feet stops, and one going down slides to a stop and stays down"] = function()
		local riding = ride.create()
		riding.reset()
		riding.advance(0.1, STILL, "running")
		local stopped = riding.state()
		expect.equal(riding.advance(0.1, STILL, "crashed").state, stopped)

		riding.impact({ kind = "course-edge", x = stopped.position.across + 1 })
		expect.equal(riding.state().crashed, true)
		local seconds = 0
		while seconds < 20 and not fall.resting(riding.state()) do
			riding.advance(FRAME, STILL, "crashed")
			seconds += FRAME
		end
		local down = riding.state()
		expect.equal(down.crashed, true)
		expect.truthy(seconds > 0.3 and down.position.downhill > stopped.position.downhill + 1, "they slid to a stop")
		-- And there they stay, however long the result is up.
		local shown
		for _ = 1, 6 / FRAME do
			shown = riding.advance(FRAME, STILL, "crashed")
			expect.equal(shown.state, down)
		end
		expect.truthy(headUp(shown.frame) < 1.3, `lying where they stopped: head {headUp(shown.frame)} m up`)
	end,

	["a rider knocked off the course as the run ends goes down and does not get up"] = function()
		-- The run is "falling" for a moment before it is over; neither lets them up,
		-- however long either goes on.
		for _, falling in { 1.35, math.huge } do
			local riding, standing = underWay()
			riding.impact({ kind = "course-edge", x = 1 })
			local shown
			for frame = 1, 8 / FRAME do
				shown = riding.advance(FRAME, STILL, if frame * FRAME < falling then "falling" else "crashed")
				expect.equal(shown.state.crashed, true)
				expect.equal(fall.rising(shown.state), nil, "never getting up")
			end
			expect.truthy(headUp(shown.frame) < standing * 0.5, `down: head {headUp(shown.frame)} m up`)
		end
	end,

	["a rider put somewhere to start again falls as one who was never anywhere else, whatever they were doing before"] = function()
		-- Where a rider put at `downhill` is, joint by joint, in each frame of being
		-- knocked down a frame later.
		local function knocked(riding, downhill: number)
			riding.reset({ position = { across = 0, downhill = downhill } })
			riding.advance(FRAME, STILL, "running")
			riding.impact({ kind = "course-edge", x = 1 })
			local frames = {}
			for index = 1, 6 do
				local frame = riding.advance(FRAME, STILL, "running").frame
				local now = {}
				for _, name in { "hips", "knees", "ankles", "shoulders", "elbows", "hands" } do
					for side = 1, 2 do
						local joint = frame.joints[name][side]
						table.insert(now, { joint.x, joint.y, joint.z })
					end
				end
				frames[index] = now
			end
			return frames
		end
		-- Tucked and turning hard, then put ten metres on to start again.
		local riding = ride.create()
		riding.reset({ position = { across = 0, downhill = 300 } })
		for _ = 1, 40 do
			riding.advance(FRAME, with({ crouch = 1, steer = 1, carve = 1 }), "running")
		end
		local on = riding.state().position.downhill + 10
		-- (Their let-go is capped, so what they were doing before could only fling
		-- them so far: it is told from a rider who did nothing before, not by a limit.)
		expect.deepNear(knocked(riding, on), knocked(ride.create(), on), 1e-9, "as one who did nothing before")
	end,

	["a rider who falls in a run is a body until they are up: down on the snow, then on their feet and riding"] = function()
		local riding, standing = underWay()
		riding.impact({ kind = "course-edge", x = 1 })
		local seconds, lowest, shown = 0, math.huge, nil
		local crouched = 0
		while riding.state().crashed do
			shown = riding.advance(FRAME, with({ crouch = 1, steer = 1 }), "running")
			seconds += FRAME
			lowest = math.min(lowest, headUp(shown.frame))
			expect.near(shown.frame.origin.z, -shown.state.position.downhill, 1e-9, "drawn where the rules have them")
			if (fall.rising(shown.state) or 0) > 0.6 then
				crouched = math.max(crouched, shown.pose.crouch)
			end
			assert(seconds < 20, "never got up")
		end
		expect.truthy(seconds > fall.LIE + fall.GET_UP + fall.TURN + fall.GO + 0.3,
			`a slide, a moment lying, getting up, and hopping off: {seconds} s`)
		expect.truthy(lowest < standing * 0.45, `they were down: head as low as {lowest} m, of {standing} m riding`)
		-- (Hopped off a few metres down the hill, at a pace the powder still lets them sink at.)
		expect.truthy(headUp(shown.frame) > standing * 0.8, `and are up: head at {headUp(shown.frame)} m`)
		expect.equal(shown.crashedNow, false)

		-- Down, the keys they hold do nothing: what they get up into is the stand of
		-- a rider holding none.
		local plain = underWay()
		plain.impact({ kind = "course-edge", x = 1 })
		local stand = 0
		while plain.state().crashed do
			local quiet = plain.advance(FRAME, STILL, "running")
			if (fall.rising(quiet.state) or 0) > 0.6 then
				stand = math.max(stand, quiet.pose.crouch)
			end
		end
		expect.near(crouched, stand, 0.02, "how far the stand they got up into is crouched")
	end,

	["a rider who goes down out of a spin gets up square and rides on square: the spin is not left in their hips and arms"] = function()
		local riding = ride.create()
		riding.reset({ position = { across = 0, downhill = 300 } })
		local function go(input, frames: number)
			local shown
			for _ = 1, frames do
				shown = riding.advance(FRAME, input, "running")
			end
			return shown
		end
		-- Wind up, pop, and hold the spin nearly all the way down: they land across the board.
		go(STILL, 30)
		go(with({ crouch = 1 }), 30)
		go(with({ crouch = 1, steer = 1 }), 12)
		go(with({ jump = 1, steer = 1 }), 1)
		go(with({ steer = 1 }), 70)
		local spinning, shown = 0, nil
		for _ = 1, 60 do
			spinning = math.abs(riding.state().spinVelocity)
			shown = riding.advance(FRAME, STILL, "running")
			if shown.crashedNow then
				break
			end
		end
		expect.equal(shown.crashedNow, true, "they came down across the board and fell")
		expect.truthy(spinning > 3, `still spinning as they did: {spinning} radians a second`)
		expect.truthy(math.abs(shown.pose.boardSwing) > 0.5, `and wound up: the board {shown.pose.boardSwing} radians round under them`)

		-- Down, what they will get up into is a rider standing square, soon enough.
		local seconds = 0
		while riding.state().crashed do
			shown = riding.advance(FRAME, STILL, "running")
			seconds += FRAME
			if seconds > 1.5 then
				expect.near(shown.pose.boardSwing, 0, 0.05, `the stand they will get up into, {seconds} s down: the board swung under them`)
				expect.near(shown.pose.hipTwist, 0, 0.05, `{seconds} s down: their hips turned after it`)
			end
			assert(seconds < 20, "never got up")
		end
		-- And on their feet they ride as anyone does.
		for frame = 1, 60 do
			shown = riding.advance(FRAME, STILL, "running")
			local state = riding.state()
			expect.equal(state.crashed, false, "no second fall")
			expect.near(shown.pose.boardSwing, 0, 0.05, `frame {frame} on their feet: the board swung under them`)
			expect.near(shown.pose.hipTwist, 0, 0.05, `frame {frame} on their feet: their hips turned after it`)
			expect.near(shown.pose.armLag, 0, 0.05, `frame {frame} on their feet: their arms left behind it`)
		end
	end,

	["up again, a rider hops off and gathers speed: no leap to the hill's pace, and no second fall"] = function()
		local riding = underWay()
		riding.impact({ kind = "course-edge", x = 1 })
		local seconds = 0
		while riding.state().crashed do
			riding.advance(FRAME, STILL, "running")
			seconds += FRAME
			assert(seconds < 20, "never got up")
		end
		local up = riding.state()
		expect.near(up.speed, fall.PUSH_OFF, 0.2, "riding again at the pace their hops left them")
		local pace = physics.riderSpeedRangeAt(up.position.downhill).min
		local last, early = up.speed, nil
		for frame = 1, 3 / FRAME do
			local shown = riding.advance(FRAME, STILL, "running")
			expect.equal(shown.state.crashed, false, "they stay up")
			-- (The rules bring them on 0.16 m/s a frame; over a ripple, three frames' worth in one.)
			expect.truthy(shown.state.speed - last < 0.8, `no leap: {last} to {shown.state.speed} m/s in a frame`)
			last = shown.state.speed
			if frame == 24 then
				early = last
			end
		end
		expect.truthy(early < pace * 0.75, `still gathering speed after 0.4 s: {early} m/s`)
		expect.truthy(last >= pace - 1e-6, "and riding at the hill's pace in the end")
	end,

	["starting again puts a fallen rider back on their feet at the top"] = function()
		local riding, standing = underWay()
		riding.impact({ kind = "course-edge", x = 1 })
		for _ = 1, 60 do
			riding.advance(FRAME, STILL, "running")
		end
		riding.reset()
		local shown = riding.advance(FRAME, STILL, "idle")
		expect.equal(shown.state.crashed, false)
		expect.near(shown.frame.origin.z, 0, 1e-9)
		expect.truthy(headUp(shown.frame) > standing - 0.4, "standing")
		-- And a fall after that owes nothing to the one before.
		riding.advance(FRAME, STILL, "running")
		riding.impact({ kind = "course-edge", x = 1 })
		shown = riding.advance(FRAME, STILL, "running")
		local hips = shown.frame.parts.body.position
		expect.truthy(math.sqrt(hips.x ^ 2 + hips.z ^ 2) < 1.5, "the body is let go at the top")
	end,

	["the frame says when the rider has just gone down"] = function()
		local riding = ride.create()
		riding.reset()
		expect.equal(riding.advance(FRAME, STILL, "running").crashedNow, false)
		riding.impact({ kind = "course-edge", x = 1 })
		expect.equal(riding.advance(FRAME, STILL, "running").crashedNow, false) -- knocked down between frames
		-- (By the end of that ride the rider is back up: only the frame they fell in says so.)
		local _, _, _, wentDown = replayed("pop-crash")
		expect.equal(wentDown, 1, "frames that said the rider went down, in a ride with one crash")
		local _, _, _, never = replayed("straight")
		expect.equal(never, 0, "and none in a ride with no crash")
	end,

	["the rider gets low at the game's own pace: under way at once, and not there a tenth of a second later"] = function()
		local riding = ride.create()
		riding.reset({ position = { across = 0, downhill = 300 } })
		local standing
		for _ = 1, 30 do
			standing = riding.advance(FRAME, STILL, "running").eased.crouch
		end
		local crouches = {}
		for frame = 1, 60 do
			crouches[frame] = riding.advance(FRAME, with({ crouch = 1 }), "running").eased.crouch
		end
		local low = crouches[60]
		expect.truthy(low - standing > 0.3, `they do get low: {standing} to {low}`)
		local share = function(frame: number): number
			return (crouches[frame] - standing) / (low - standing)
		end
		expect.truthy(share(3) > 0.03, `three frames on they are under way ({share(3)} of the way)`)
		expect.truthy(share(6) < 0.7, `a tenth of a second on they are not there yet ({share(6)})`)
		expect.truthy(share(24) > 0.9, `and in under half a second they are ({share(24)})`)
		for frame = 2, 60 do
			expect.truthy(math.abs(crouches[frame] - crouches[frame - 1]) < 0.06,
				`frame {frame}: {crouches[frame - 1]} to {crouches[frame]} in one frame`)
		end
	end,

	["a grab is the game's own too: the board first, the hand after, and let go before the snow"] = function()
		local riding = ride.create()
		riding.reset({ position = { across = 0, downhill = 300 }, air = 0.4, verticalVelocity = 7 })
		local shown
		local reach, most, last = {}, 0, nil
		for frame = 1, 240 do
			shown = riding.advance(FRAME, with({ crouch = 1 }), "running")
			if shown.state.air <= 0 then
				break
			end
			local pose = shown.eased
			-- The rules score a grab by the pose as the animator has it, which is
			-- left as it was: it says nothing of stages.
			expect.equal(shown.pose.grabReach, nil, "the animator's own pose")
			if frame == 4 then
				expect.truthy(shown.pose.grab > 0.7 and pose.grab < 0.6,
					`four frames in the rules have it grabbed ({shown.pose.grab}) and the board is on its way ({pose.grab})`)
			end
			-- (They start in the air with the crouch held: the first frame is as it is.)
			last = last or pose.grab
			expect.truthy(pose.grabReach ~= nil and pose.grabThrow ~= nil, "the pose says how far the hand and the free arm have got")
			expect.truthy(pose.grabReach <= pose.grab + 1e-9, `frame {frame}: the hand is no further on than the board`)
			expect.truthy(math.abs(pose.grab - last) < 8 * FRAME, `frame {frame}: the grab went {last} to {pose.grab} in one frame`)
			last, most = pose.grab, math.max(most, pose.grab)
			reach[frame] = shown.frame.holds[1]
		end
		expect.truthy(most > 0.97, `the board is drawn all the way up ({most})`)
		expect.truthy(reach[3] < 0.1, `three frames in the hand has not got to it ({reach[3]})`)
		expect.truthy(last < 0.06, `and it is let go before the snow: {last} of it is left on landing`)
	end,

	["starting again, the rider is standing as they start: nothing is still on its way from the last run"] = function()
		local riding = ride.create()
		riding.reset({ position = { across = 0, downhill = 300 } })
		local first = riding.advance(FRAME, STILL, "running").eased.crouch
		for _ = 1, 40 do
			riding.advance(FRAME, with({ crouch = 1 }), "running")
		end
		riding.reset({ position = { across = 0, downhill = 300 } })
		expect.near(riding.advance(FRAME, STILL, "running").eased.crouch, first, 1e-9, "the first frame of the new run")
	end,

	["each frame carries what the picture needs: the pose, the camera and the bones, at the rider's place"] = function()
		local riding = ride.create()
		riding.reset({ position = { across = 3, downhill = 0 } })
		local shown = riding.advance(FRAME, STILL, "running")
		expect.equal(shown.state.position.across > 2.9 and shown.state.position.across < 3.1, true)
		expect.truthy(type(shown.pose.crouch) == "number", "a pose")
		expect.truthy(shown.camera.rig and shown.camera.rig.position, "a camera with a place to stand")
		expect.near(shown.frame.origin.x, shown.state.position.across, 1e-9, "bones at the rider's place across")
		expect.near(shown.frame.origin.z, -shown.state.position.downhill, 1e-9, "and down the hill")
		expect.truthy(shown.frame.parts.head.position.y > shown.frame.parts.board.position.y + 1, "standing up")
	end,

	["starting again puts the rider back at the top with a fresh camera"] = function()
		local riding = ride.create()
		riding.reset()
		for _ = 1, 30 do
			riding.advance(FRAME, STILL, "running")
		end
		riding.reset()
		expect.equal(riding.state().position.downhill, 0)
		expect.equal(riding.state().speed, 16)
		local shown = riding.advance(FRAME, STILL, "idle")
		expect.truthy(math.abs(shown.camera.position.downhill) < 30, "the camera is back at the top")
	end,
}
