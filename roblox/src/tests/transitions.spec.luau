-- How the rider gets from one shape to the next: the game's own pace for getting
-- low, for a grab, and for a hand going down to the snow. Each starts on the frame
-- it is asked for and arrives without a snap. (Not the browser's: its animator is
-- left as it is, and this comes after it.)

local expect = require(script.Parent.expect)
local shared = script.Parent.Parent.SlopeBlox
local transitions = require(shared.rider.transitions)

local FRAME = 1 / 60
-- Riding along on the snow, and well up in the air and still going up.
local RIDING = table.freeze({ air = 0, verticalVelocity = 0 })
local FLYING = table.freeze({ air = 3, verticalVelocity = 2 })
local EARTH_GRAVITY = 9.81

local function posed(changes: { [string]: any }?)
	local pose = { crouch = 0.3, grab = 0, handDrag = 0 }
	for key, value in changes or {} do
		pose[key] = value
	end
	return table.freeze(pose)
end

-- `eased` shown `pose` for `seconds`, a frame at a time: every pose it gave.
local function played(eased, state, pose, seconds: number, frame: number?)
	local shown = {}
	for _ = 1, math.round(seconds / (frame or FRAME)) do
		table.insert(shown, eased.step(state, pose, frame or FRAME))
	end
	return shown
end

-- One of them settled in `from`, then shown `to`: `name` every frame after, as
-- the share of the way there it has gone (from where it settled to where it ends).
local function change(name: string, state, from, to, seconds: number, frame: number?): { number }
	local eased = transitions.create()
	local start = eased.step(state, from, 0)[name]
	local finish = transitions.create().step(state, to, 0)[name]
	local shares = {}
	for _, pose in played(eased, state, to, seconds, frame) do
		table.insert(shares, (pose[name] - start) / (finish - start))
	end
	return shares
end

-- The first frame (counted from 1) by which the share has reached `share`, in seconds.
local function reached(shares: { number }, share: number): number
	for index, value in shares do
		if value >= share then
			return index * FRAME
		end
	end
	return math.huge
end

local function fastest(shares: { number }): number
	local most, last = 0, 0
	for _, value in shares do
		most = math.max(most, math.abs(value - last) / FRAME)
		last = value
	end
	return most
end

-- A change that starts on the frame it is asked for and arrives without a snap.
local function eases(label: string, shares: { number }, soonest: number, latest: number)
	expect.truthy(shares[2] > 0.04, `{label}: under way two frames on ({shares[2]} of the way)`)
	expect.truthy(shares[6] > 0.25 and shares[6] < 0.7, `{label}: a tenth of a second on it is part way ({shares[6]})`)
	local there = reached(shares, 0.9)
	expect.truthy(there >= soonest and there <= latest, `{label}: nine tenths of the way after {there} s`)
	expect.truthy(fastest(shares) < 8, `{label}: never faster than 8 of itself a second ({fastest(shares)})`)
	local last = 0
	for index, value in shares do
		expect.truthy(value >= last - 1e-9, `{label}: never back the way it came (frame {index})`)
		expect.truthy(value <= 1 + 1e-9, `{label}: never past where it is going (frame {index}: {value})`)
		last = value
	end
	expect.truthy(shares[#shares] > 0.99, `{label}: there in the end ({shares[#shares]})`)
end

-- A rider let fall from `height` metres with a grab held: each frame's pose and
-- how far off the snow they were, down to the snow.
local function fallen(height: number)
	local eased = transitions.create()
	local shown = {}
	local air, rising = height, 0
	while air > 0 do
		local pose = eased.step({ air = air, verticalVelocity = rising }, posed({ grab = 1 }), FRAME)
		table.insert(shown, { pose = pose, air = air })
		rising -= EARTH_GRAVITY * FRAME
		air += rising * FRAME
	end
	return shown
end

return {
	["a pose that stands on its own is shown as it is"] = function()
		local eased = transitions.create()
		local pose = eased.step(FLYING, posed({ crouch = 0.86, grab = 1 }), FRAME)
		expect.near(pose.crouch, 0.86, 1e-12, "low")
		expect.near(pose.grab, 1, 1e-12, "the board drawn up")
		expect.near(pose.grabReach, 1, 1e-12, "the hand on it")
		expect.near(pose.grabThrow, 1, 1e-12, "the free arm thrown")
		local low = transitions.create().step(RIDING, posed({ crouch = 0.86, handDrag = 0.8 }), FRAME)
		expect.near(low.handDown, 0.8, 1e-12, "the hand down")
		expect.near(low.handLaid, 0.5, 1e-12, "half sat down to it")
		expect.near(low.grab, 0, 1e-12, "nothing grabbed")
		local laid = transitions.create().step(RIDING, posed({ crouch = 0.86, handDrag = 1 }), FRAME)
		expect.near(laid.handLaid, 1, 1e-12, "sat right down to it")
	end,

	["getting low starts on the frame it is asked for, and takes a quarter of a second"] = function()
		eases("getting low", change("crouch", RIDING, posed(), posed({ crouch = 0.86 }), 1.5), 0.18, 0.36)
	end,

	["standing up again is not held back: the animator's own pace shows through"] = function()
		local shares = change("crouch", RIDING, posed({ crouch = 0.86 }), posed(), 1)
		expect.truthy(reached(shares, 0.9) <= 0.12, `nine tenths of the way up after {reached(shares, 0.9)} s`)
		expect.truthy(fastest(shares) < 22, `and still no step ({fastest(shares)} of itself a second)`)
	end,

	-- Low on the snow the chest comes down over the knees (the animator has that
	-- go with the crouch and with how far off the snow they are, at once).
	["a pose that stands on its own is ducked over the knees as far as it is low, and only on the snow"] = function()
		expect.near(transitions.create().step(RIDING, posed({ crouch = 0.86 }), FRAME).duck, 1, 1e-12, "low on the snow")
		expect.near(transitions.create().step(RIDING, posed({ crouch = 0.73 }), FRAME).duck, 0.5, 1e-12, "half way down")
		expect.near(transitions.create().step(RIDING, posed(), FRAME).duck, 0, 1e-12, "standing")
		expect.near(transitions.create().step(FLYING, posed({ crouch = 0.86 }), FRAME).duck, 0, 1e-12, "tucked in the air")
	end,

	["landing low, the chest comes down over the knees in a moment, and not in the frame they touch down"] = function()
		local low = posed({ crouch = 0.86 })
		local eased = transitions.create()
		eased.step({ air = 0.6, verticalVelocity = -6 }, low, 0)
		-- (Falling at 7 m/s, the last quarter of a metre is two frames.)
		expect.near(eased.step({ air = 0.24, verticalVelocity = -7 }, low, FRAME).duck, 0, 0.02, "a frame off the snow")
		expect.truthy(eased.step({ air = 0.12, verticalVelocity = -7 }, low, FRAME).duck < 0.06, "half a frame off it")
		local shares = {}
		for _, pose in played(eased, RIDING, low, 1.2) do
			table.insert(shares, pose.duck)
		end
		expect.truthy(shares[1] < 0.2, `the frame they touch down: {shares[1]} of the way over`)
		expect.truthy(shares[6] > 0.3 and shares[6] < 0.85, `a tenth of a second on: {shares[6]}`)
		local there = reached(shares, 0.9)
		expect.truthy(there >= 0.13 and there <= 0.3, `nine tenths of the way over after {there} s`)
		expect.truthy(fastest(shares) < 9, `never faster than 9 of itself a second ({fastest(shares)})`)
		expect.truthy(shares[#shares] > 0.99, `right over in the end ({shares[#shares]})`)
	end,

	["taking off low, the chest comes up off the knees as gently"] = function()
		local low = posed({ crouch = 0.86 })
		local eased = transitions.create()
		eased.step(RIDING, low, 0)
		local shares = {}
		for _, pose in played(eased, FLYING, low, 1.2) do
			table.insert(shares, 1 - pose.duck)
		end
		eases("coming up", shares, 0.16, 0.36)
	end,

	-- (Folded at the waist on the snow, the chest also tips back toward the uphill
	-- shoulder; the animator has that go with the last 30 cm of air, at once.)
	["they settle onto the snow, and come off it, over a moment: `planted` says how far"] = function()
		expect.near(transitions.create().step(RIDING, posed(), FRAME).planted, 1, 1e-12, "on the snow")
		expect.near(transitions.create().step(FLYING, posed(), FRAME).planted, 0, 1e-12, "in the air")
		expect.near(transitions.create().step({ air = 0.15, verticalVelocity = 0 }, posed(), FRAME).planted, 0.5, 1e-12, "15 cm off it")
		local landing = transitions.create()
		landing.step(FLYING, posed(), 0)
		local shares = {}
		for _, pose in played(landing, RIDING, posed(), 1.2) do
			table.insert(shares, pose.planted)
		end
		eases("settling", shares, 0.13, 0.3)
		local leaving = transitions.create()
		leaving.step(RIDING, posed(), 0)
		shares = {}
		for _, pose in played(leaving, FLYING, posed(), 1.2) do
			table.insert(shares, 1 - pose.planted)
		end
		eases("coming off", shares, 0.16, 0.36)
	end,

	["getting low on the snow, the hips go down and the chest follows them over"] = function()
		local eased = transitions.create()
		eased.step(RIDING, posed(), 0)
		local last, low = 0, nil
		for index, pose in played(eased, RIDING, posed({ crouch = 0.86 }), 1.2) do
			expect.truthy(pose.duck >= last - 1e-9 and pose.duck <= 1 + 1e-9, `frame {index}: the chest goes {last} to {pose.duck}`)
			expect.truthy(pose.duck - last < 9 * FRAME, `frame {index}: the chest went {last} to {pose.duck} in one frame`)
			-- How far the hips are down, of all the way.
			local hips = (pose.crouch - 0.3) / 0.56
			expect.truthy(pose.duck <= hips + 1e-9, `frame {index}: the chest ({pose.duck}) is no further over than the hips are down ({hips})`)
			if not low and hips > 0.9 then
				low = index
				expect.truthy(pose.duck > 0.25 and pose.duck < 0.8, `with the hips nine tenths down the chest is {pose.duck} of the way over`)
			end
			last = pose.duck
		end
		expect.truthy(low ~= nil and last > 0.99, `over in the end ({last})`)
	end,

	["standing up, the chest comes up off the knees over a quarter of a second"] = function()
		local eased = transitions.create()
		eased.step(RIDING, posed({ crouch = 0.86 }), 0)
		local shares = {}
		for _, pose in played(eased, RIDING, posed(), 1.2) do
			table.insert(shares, 1 - pose.duck)
		end
		local there = reached(shares, 0.9)
		expect.truthy(there >= 0.15 and there <= 0.36, `nine tenths of the way up after {there} s`)
		expect.truthy(shares[2] > 0.04, `under way two frames on ({shares[2]})`)
		expect.truthy(fastest(shares) < 9, `never faster than 9 of itself a second ({fastest(shares)})`)
		expect.truthy(shares[#shares] > 0.99, `up in the end ({shares[#shares]})`)
	end,

	["a hand goes down to the snow, and comes up off it, at an easy pace"] = function()
		eases("down", change("handDown", RIDING, posed({ crouch = 0.86 }), posed({ crouch = 0.86, handDrag = 1 }), 1.5),
			0.2, 0.4)
		eases("up", change("handDown", RIDING, posed({ crouch = 0.86, handDrag = 1 }), posed({ crouch = 0.86 }), 1.5),
			0.16, 0.36)
	end,

	["they sit down to lay the hand there after it is on its way, and get up once it is off the snow"] = function()
		local standing, low = posed({ crouch = 0.86 }), posed({ crouch = 0.86, handDrag = 1 })
		eases("sitting down", change("handLaid", RIDING, standing, low, 2), 0.28, 0.5)
		eases("getting up", change("handLaid", RIDING, low, standing, 2), 0.24, 0.46)
		local eased = transitions.create()
		eased.step(RIDING, standing, 0)
		for index, pose in played(eased, RIDING, low, 1.5) do
			expect.truthy(pose.handLaid <= pose.handDown + 1e-9, `frame {index}, going down: the hand leads`)
		end
		for index, pose in played(eased, RIDING, standing, 1.5) do
			expect.truthy(pose.handLaid >= pose.handDown - 1e-9, `frame {index}, coming up: the hand leads`)
		end
	end,

	["a hand only sent part of the way down is not sat down to"] = function()
		local eased = transitions.create()
		eased.step(RIDING, posed({ crouch = 0.86 }), 0)
		local shown = played(eased, RIDING, posed({ crouch = 0.86, handDrag = 0.55 }), 1.5)
		expect.near(shown[#shown].handDown, 0.55, 1e-6, "the hand is as far down as it is sent")
		for index, pose in shown do
			expect.equal(pose.handLaid, 0, `frame {index}: they do not sit down to it`)
		end
	end,

	["a board that only skips leaves the hand down; in the air for real it is called up, and goes down again after landing"] = function()
		local low = posed({ crouch = 0.86, handDrag = 1 })
		local eased = transitions.create()
		eased.step(RIDING, low, 0)
		for _, pose in played(eased, { air = 0.05, verticalVelocity = 0 }, low, 0.5) do
			expect.near(pose.handDown, 1, 1e-9, "the board a hand's width off the snow")
			expect.near(pose.handLaid, 1, 1e-9, "and they stay sat down to it")
		end
		local shares = {}
		for index, pose in played(eased, { air = 0.6, verticalVelocity = 3 }, low, 1) do
			shares[index] = 1 - pose.handDown
		end
		eases("called up", shares, 0.16, 0.36)
		shares = {}
		for index, pose in played(eased, RIDING, low, 1.5) do
			shares[index] = pose.handDown
		end
		eases("down again", shares, 0.2, 0.4)
	end,

	["a grab draws the board up without a snap"] = function()
		eases("the board", change("grab", FLYING, posed(), posed({ grab = 1 }), 1.5), 0.18, 0.36)
	end,

	["a grab comes in stages: the board, then the hand onto it, and the free arm last"] = function()
		local eased = transitions.create()
		eased.step(FLYING, posed(), 0)
		local shown = played(eased, FLYING, posed({ grab = 1 }), 1.2)
		for index, pose in shown do
			expect.truthy(pose.grabReach <= pose.grab + 1e-9, `frame {index}: the hand is no further on than the board`)
			expect.truthy(pose.grabThrow <= pose.grab + 1e-9, `frame {index}: the free arm is no further on than the board`)
		end
		local early = shown[6]
		expect.truthy(early.grab > 0.3, `a tenth of a second in the board is on its way up ({early.grab})`)
		expect.truthy(early.grabReach < early.grab - 0.2, `and the hand has hardly set out ({early.grabReach})`)
		local middle = shown[12]
		expect.truthy(middle.grabThrow < middle.grab - 0.15, `the free arm trails the board ({middle.grabThrow} to {middle.grab})`)
		local last = shown[#shown]
		expect.truthy(last.grab > 0.99 and last.grabReach > 0.99 and last.grabThrow > 0.98,
			`all of it is there in the end ({last.grab}, {last.grabReach}, {last.grabThrow})`)
	end,

	["let go, the hand leaves the board before the board goes back, and the free arm comes down last"] = function()
		local eased = transitions.create()
		eased.step(FLYING, posed({ grab = 1 }), 0)
		local shown = played(eased, FLYING, posed(), 1.2)
		local handOff, boardBack
		for index, pose in shown do
			if not handOff and pose.grabReach < 0.02 then
				handOff = index
			end
			if not boardBack and pose.grab < 0.05 then
				boardBack = index
			end
			expect.truthy(pose.grabThrow >= pose.grab - 1e-9, `frame {index}: the free arm is no further back than the board`)
		end
		expect.truthy(handOff and boardBack and handOff < boardBack - 3,
			`the hand is off at frame {handOff}, the board back at frame {boardBack}`)
		expect.truthy(shown[handOff].grab > 0.2, `the board is still up when the hand lets go ({shown[handOff].grab})`)
		local shares = {}
		for index, pose in shown do
			shares[index] = 1 - pose.grab
		end
		eases("the board going back", shares, 0.18, 0.4)
		expect.truthy(shown[#shown].grabThrow < 0.02, "and the arm is down in the end")
	end,

	["a grab held all the way down is let go in time to land, however far the fall"] = function()
		for _, height in { 0.7, 1.5, 4, 9 } do
			local shown = fallen(height)
			local last = shown[1].pose.grab
			for index, at in shown do
				expect.truthy(last - at.pose.grab < 8 * FRAME,
					`from {height} m, frame {index}: let go without a snap ({last} to {at.pose.grab})`)
				last = at.pose.grab
				if at.air <= 0.12 then
					expect.truthy(at.pose.grab < 0.06, `from {height} m: {at.air} m up, {at.pose.grab} of the grab is left`)
				end
			end
			expect.truthy(shown[#shown].pose.grab < 0.03, `from {height} m: on the snow none of it is ({shown[#shown].pose.grab})`)
		end
	end,

	["snow that comes up sooner than it looked hurries the letting go: there is no landing on a board still in the hand"] = function()
		local eased = transitions.create()
		played(eased, FLYING, posed({ grab = 1 }), 1)
		-- A rise in the hill, and a tenth of a second of air is all that is left.
		local air, rising = 0.3, -2.5
		local pose, frames = nil, 0
		while air > 0 do
			pose = eased.step({ air = air, verticalVelocity = rising }, posed({ grab = 1 }), FRAME)
			frames += 1
			rising -= EARTH_GRAVITY * FRAME
			air += rising * FRAME
		end
		expect.truthy(frames >= 5 and frames <= 7, `a tenth of a second: {frames} frames`)
		expect.truthy(pose.grab < 0.2, `touching down, {pose.grab} of the grab is left`)
	end,

	["from high enough the grab is held until the snow is near"] = function()
		local shown = fallen(4)
		local held = 0
		for _, at in shown do
			if at.pose.grab > 0.99 then
				held += 1
			end
		end
		-- (A fall of 4 m takes 0.9 s.)
		expect.truthy(held * FRAME > 0.45, `held for {held * FRAME} s of the fall`)
	end,

	["with too little air left, a grab is not gone for"] = function()
		local eased = transitions.create()
		local state = { air = 0.25, verticalVelocity = -2 }
		eased.step(state, posed(), 0)
		local pose = eased.step(state, posed({ grab = 1 }), FRAME)
		for _ = 1, 3 do
			pose = eased.step(state, posed({ grab = 1 }), FRAME)
		end
		expect.truthy(pose.grab < 0.01, `the board stays under them ({pose.grab})`)
	end,

	["the pace is the same whatever the frame rate"] = function()
		local slow = change("crouch", RIDING, posed(), posed({ crouch = 0.86 }), 0.3, 1 / 30)
		local quick = change("crouch", RIDING, posed(), posed({ crouch = 0.86 }), 0.3, 1 / 120)
		expect.near(slow[#slow], quick[#quick], 1e-9, "after 0.3 s at 30 and at 120 frames a second")
		local grabbed = change("grab", FLYING, posed(), posed({ grab = 1 }), 0.2, 1 / 20)
		local smooth = change("grab", FLYING, posed(), posed({ grab = 1 }), 0.2, 1 / 100)
		expect.near(grabbed[#grabbed], smooth[#smooth], 1e-9, "a grab after 0.2 s at 20 and at 100 frames a second")
	end,

	["a frame of no time moves nothing"] = function()
		local eased = transitions.create()
		eased.step(RIDING, posed(), FRAME)
		local before = eased.step(RIDING, posed({ crouch = 0.86, handDrag = 1 }), FRAME)
		local after = eased.step(RIDING, posed({ crouch = 0.86, handDrag = 1 }), 0)
		expect.equal(after.crouch, before.crouch, "low")
		expect.equal(after.handDown, before.handDown, "the hand")
		expect.equal(after.handLaid, before.handLaid, "sitting down to it")
		local backwards = eased.step(RIDING, posed({ crouch = 0.86, handDrag = 1 }), -1)
		expect.equal(backwards.crouch, before.crouch, "time running backwards")
	end,

	["the rest of the pose is passed on as it is, in a pose of its own"] = function()
		local arms = table.freeze({ table.freeze({ x = 0.1, y = -0.4, out = 0.2 }), table.freeze({ x = 0, y = -0.5, out = 0.3 }) })
		local given = posed({ arms = arms, bodyTilt = 0.31, fallKind = "front", boardYaw = 1.2, handDrag = 0.4 })
		local pose = transitions.create().step(RIDING, given, FRAME)
		expect.truthy(pose ~= given, "a pose of its own")
		expect.truthy(table.isfrozen(pose), "that nothing can change")
		expect.equal(pose.arms, arms, "the arms")
		expect.equal(pose.bodyTilt, 0.31, "the lean")
		expect.equal(pose.fallKind, "front", "the fall")
		expect.equal(pose.boardYaw, 1.2, "the board's heading")
		expect.equal(pose.handDrag, 0.4, "how far the animator sends the hand")
	end,

	["numbers that are not numbers are taken as nothing"] = function()
		local eased = transitions.create()
		local pose = eased.step({ air = 0 / 0 }, table.freeze({ crouch = 0 / 0, grab = "x", handDrag = math.huge }), FRAME)
		for _, name in { "crouch", "grab", "grabReach", "grabThrow", "handDown", "handLaid" } do
			expect.truthy(pose[name] == pose[name] and pose[name] >= 0 and pose[name] <= 1, `{name} is {pose[name]}`)
		end
		pose = eased.step(nil, nil, FRAME)
		expect.equal(pose.grab, 0, "no state and no pose: nothing grabbed")
	end,

	["starting again forgets what the rider was doing"] = function()
		local eased = transitions.create()
		played(eased, FLYING, posed({ crouch = 0.86, grab = 1 }), 1)
		eased.reset()
		local pose = eased.step(RIDING, posed(), FRAME)
		expect.near(pose.crouch, 0.3, 1e-12, "standing")
		expect.equal(pose.grab, 0, "nothing grabbed")
		expect.equal(pose.grabThrow, 0, "no arm thrown")
	end,

	["each rider's changes are their own"] = function()
		local one, other = transitions.create(), transitions.create()
		one.step(RIDING, posed(), 0)
		other.step(RIDING, posed(), 0)
		played(one, RIDING, posed({ crouch = 0.86 }), 0.5)
		expect.near(other.step(RIDING, posed(), FRAME).crouch, 0.3, 1e-12, "the other rider is still standing")
	end,
}
