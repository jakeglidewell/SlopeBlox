-- One rider, riding or fallen. New for Roblox, and not in the JavaScript.
--
-- While a rider rides, their frame is the skeleton's and this only watches it go
-- by. The moment the rules say they have crashed, the body is let go (ragdoll.luau)
-- exactly as it was, moving as it was moving, and from then the frame is the
-- body's. It is somebody's body, not a rag: going down it tucks and throws its
-- hands out at the snow; down, it slides where the rules slide the rider, on its
-- back or its front with the board held up off the snow, feet first; and as the
-- slide runs out it stops itself sat on the snow above its board, or on its knees
-- (form.luau has the shapes). When the rules have them get up (fall.luau), the body
-- pulls itself through the poses of getting up (getup.luau) and is handed back to
-- the skeleton standing.
--
-- The player's own rider and everybody else's are each given one of these.

local js = require(script.Parent.Parent.js)
local THREE = require(script.Parent.Parent.three)
local terrain3d = require(script.Parent.Parent.mountain.terrain3d)
local fall = require(script.Parent.fall)
local form = require(script.Parent.form)
local getup = require(script.Parent.getup)
local ragdoll = require(script.Parent.ragdoll)

local tumble = {}

-- Sliding, the middle of the body's weight is what the rules move. As the slide
-- slows to nothing (under `SLOWING` m/s) that point moves to the board, so that
-- where the rider stops is where their board lies: they get up over it, and it does
-- not have to be brought to them.
local BOARD_SHARE = 1
local SLOWING = 5
-- A rider this far (metres) from where they were a frame ago has started again.
local LEAP = 25
-- The share of getting up after which the body is eased onto the skeleton's frame.
local HAND_OVER = 0.82
-- Let go, the whole of them turns no faster than this (radians a second), and no
-- part of them goes faster than this against the rest (m/s).
local SPIN = 3.2
local FLAIL = 5
-- And however hard they came down, they are left going into the snow no faster
-- than this (m/s): the snow and their legs took the rest.
local LANDING = 2.5
-- How hard they hold a shape (the rate, 1/s, of the muscles that take them to it),
-- and how much of a limb's own swinging, and of the whole body's turning, is lost
-- each second while they do: they go to it and stop there.
local HOLD = 10
local FIRM = 16
local STEADY = 16
-- And how quick (m/s, the fastest an arm goes against the rest of them): thrown out
-- at the snow, a hand gets there in a quarter of a second, not at once.
local QUICK = 5
-- (Not all at once: over this long, s, from this share of it.)
local HOLD_IN = table.freeze({ over = 0.25, from = 0.45 })
-- Going down at speed (over `SLIDE_ABOVE`, m/s) they do not stay on their hands
-- and knees, or sat back on their hands: after this long (s) they are flat on the
-- snow, and slide. Slower than that they skid as they went down until they stop.
local DOWN_IN = 0.4
local SLIDE_ABOVE = 6
-- How fast the snow takes the turning out of them (a share each second).
local SETTLE = 4
-- How fast they bring their feet round (radians a second): sliding, to go feet
-- first; stopping, to have the board below them.
local SWING = table.freeze({ slide = 3, rest = 4 })
-- Slower than this (m/s) they stop themselves: sit up, or get onto their knees.
-- Over this long (s) they come to hold themselves exactly where they will get up.
local REST_BELOW = 3
local REST_IN = 0.5
-- Where they sit is where the rules stop them, and they get there as the last of
-- their speed goes, not after: what is left of the way is made up as fast as their
-- speed is lost, and no faster than this (a share each second).
local CLOSE = 30

local POINTS = ragdoll.POINTS

local JOINTS = { "hips", "knees", "ankles", "shoulders", "elbows", "hands" }
local PARTS = { "board", "body", "pelvis", "chest", "head" }

local function ease(share: number): number
	local t = js.clamp(share, 0, 1)
	return t * t * (3 - 2 * t)
end

-- A frame as the skeleton makes them, to be written over: a body's, marked `loose`
-- for whoever draws it (its joints are the body's own, not the rule rider's).
local function blank()
	local frame = { origin = THREE.Vector3.new(), joints = {}, parts = {}, holds = { 0, 0 }, loose = true }
	for _, name in JOINTS do
		frame.joints[name] = { THREE.Vector3.new(), THREE.Vector3.new() }
	end
	for _, name in PARTS do
		frame.parts[name] = { position = THREE.Vector3.new(), rotation = THREE.Quaternion.new() }
	end
	return frame
end

--[[
	`options.surface` is the snow (powder unless it says). The rest is the rider's
	avatar as a body (client/rig's `rig.body`), and may be given later with `fit`:
	`radii` how thick it is, `build` how it is put together (see ragdoll.create), and
	`shape(frame, into)` where its own joints are in a frame of the skeleton's. Without
	them the body is the rule rider's.

	  frame(state, stood, seconds)  the frame to draw: `state` is the rider as the rules
	                                have them, `stood` the skeleton's frame of them (of
	                                them standing where they are, while they are down),
	                                `seconds` the time since the last one
	  down()                        whether the body is let go just now
	  points()                      the body's points, while it is
	  fit(avatar)                   the avatar as a body, once that is known
	  reset()                       forget everything: the rider starts again
]]
function tumble.create(options: { surface: string?, radii: { [string]: number }?, build: any, shape: any }?)
	local surface = options and options.surface or "powder"
	local body = ragdoll.create({ radii = options and options.radii, build = options and options.build })
	local shape = options and options.shape or ragdoll.from
	local ground = {
		height = function(x: number, z: number): number
			return terrain3d.snowSurfaceHeight(x, -z, surface)
		end,
		normal = { x = 0, y = 1, z = 0 },
	}
	-- The last two frames the rider rode through, and the time between them.
	local seen, before = ragdoll.arrays(), ragdoll.arrays()
	local seenSeconds = 0
	local watched = 0
	local seenAt = { x = 0, z = 0 }
	local fallen = false
	-- Down: what they are doing about it ("brace" going down, "slide", "rest"
	-- stopping), for how long they have been going down and stopping, and which way
	-- up they are: on their "front" (down over the board's toe edge onto knees and
	-- hands, sliding face down, stopping on their knees) or their "back" (sat back
	-- over its heel edge, sliding on their back, stopping sat).
	local mode = "brace"
	local side = "front"
	local braceFor, restFor = 0, 0
	-- How fast they were going a frame ago, and as they began to stop themselves.
	local wasSpeed, restSpeed = 0, 0
	-- Which way the board lies as they get up.
	local lieYaw = 0
	local own = blank()
	local targets, standing = ragdoll.arrays(), ragdoll.arrays()
	local toward = { x = 0, z = 0 }
	-- The shapes this body holds.
	local shapes = nil
	local swing = { x = 0, z = 0, rate = 0 }
	local how = {}
	local self = {}

	local function letGo(state, stood)
		if watched >= 2 and seenSeconds > 0 then
			body.start(seen, before, seenSeconds, nil, seenAt)
		else
			-- Nobody saw them riding: as they would stand here.
			body.start(shape(stood, seen), nil, 0, nil, { x = stood.origin.x, z = stood.origin.z })
		end
		-- Going as the rules say they are, along the snow.
		local speed, heading = js.finiteOr(state.speed, 0), js.finiteOr(state.heading, 0)
		body.pace(speed * math.sin(heading), -speed * math.cos(heading), ground.normal)
		body.calm(SPIN, FLAIL)
		body.land(LANDING, ground.normal)
		-- People fall off a board over one of its edges: the one ahead of them, the
		-- way they are going; going along the board, the one on the side they were
		-- knocked to.
		local toeX, toeZ = body.toeward()
		local knocked = if js.finiteOr(state.crashSpin, 1) < 0 then -1 else 1
		local ahead = toeX * math.sin(heading) - toeZ * math.cos(heading)
		side = if ahead + toeX * knocked * 0.3 >= 0 then "front" else "back"
		fallen = true
		mode, braceFor, restFor = "brace", 0, 0
		wasSpeed, restSpeed = speed, 0
	end

	-- Where they will be sat or knelt (`share` 0), or are in getting up, in `targets`.
	local function posed(share: number, stood)
		local way = if side == "back" then "sit" else "kneel"
		lieYaw = getup.yaw(way, ground.normal) or lieYaw
		shape(stood, standing)
		local board = stood.parts.board.position
		return getup.targets(share, way, lieYaw, stood, ground.normal, targets, standing, body.build(), body.size(),
			ground.height(stood.origin.x + board.x, stood.origin.z + board.z))
	end

	function self.frame(state, stood, seconds: number)
		local delta = js.clamp(js.finiteOr(seconds, 0), 0, 0.1)
		local x, z = stood.origin.x, stood.origin.z
		local leapt = watched > 0 and js.hypot(x - seenAt.x, z - seenAt.z) > LEAP
		if not js.truthy(state.crashed) then
			if leapt or fallen then
				-- Back on their feet, or somewhere else: what was seen before is no use now.
				watched = 0
			end
			fallen = false
			if delta > 0 or watched == 0 then
				seen, before = before, seen
				shape(stood, seen)
				seenSeconds = delta
				watched = math.min(2, watched + 1)
			end
			seenAt.x, seenAt.z = x, z
			return stood
		end
		if leapt then
			watched = 0
		end
		local place = state.position
		ground.normal = terrain3d.snowSurfaceNormal(place.across, place.downhill, surface)
		if not fallen or leapt then
			letGo(state, stood)
		end
		seenAt.x, seenAt.z = x, z
		watched = math.max(watched, 1)

		shapes = shapes or form.shapes(body.build(), body.size())
		local rising = fall.rising(state)
		table.clear(how)
		if rising ~= nil then
			mode = "rest"
			how.targets = posed(rising, stood)
			how.rate = getup.pull(rising)
			body.step(delta, ground, how)
		else
			local speed, heading = js.finiteOr(state.speed, 0), js.finiteOr(state.heading, 0)
			local goingX, goingZ = math.sin(heading), -math.cos(heading)
			-- Down the hill, along the snow (the way they are going, where it is level).
			local downX, downZ = ground.normal.x, ground.normal.z
			local steep = js.hypot(downX, downZ)
			if steep > 0.02 then
				downX, downZ = downX / steep, downZ / steep
			else
				downX, downZ = goingX, goingZ
			end
			local feel = body.sense(ground.normal)
			-- (Rolled right over by the hill, they are the other way up.)
			if feel.trunk and side == "front" and feel.facing > 0.5 then
				side = "back"
			elseif feel.trunk and side == "back" and feel.facing < -0.5 then
				side = "front"
			end
			if mode ~= "rest" then
				braceFor += delta
			end
			if mode == "brace" and speed > SLIDE_ABOVE and (feel.trunk or braceFor > DOWN_IN) then
				mode = "slide"
			end
			if mode ~= "rest" and speed < REST_BELOW then
				mode, restFor, restSpeed = "rest", 0, speed
				lieYaw = body.lying(ground.normal).boardYaw
			end

			toward.x, toward.z = x, z
			how.toward = toward
			how.board = BOARD_SHARE * (1 - ease(speed / SLOWING))
			-- They hold themselves, the way up they are: going down onto their hands,
			-- flat on the snow while they slide, sat up or on their knees to stop.
			how.shape = if mode == "brace" then shapes.down[side]
				elseif mode == "slide" then shapes.slide[side]
				else shapes.stop[if side == "back" then "sit" else "kneel"]
			how.turn = body.along(ground.normal, if mode == "slide" then (if side == "front" then 1 else -1) else nil)
			local grip = HOLD * (HOLD_IN.from + (1 - HOLD_IN.from) * ease((braceFor + restFor) / HOLD_IN.over))
			how.hold, how.firm, how.steady, how.settle = grip, FIRM, STEADY, SETTLE
			how.quick = QUICK
			if mode == "slide" then
				-- Feet first: on their back the feet are the way they face, on their
				-- front the other way.
				swing.x, swing.z, swing.rate = goingX, goingZ, SWING.slide
				how.swing = swing
			elseif mode == "rest" then
				restFor += delta
				local settled = ease(math.max(restFor / REST_IN, if restSpeed > 0.5 then 1 - speed / restSpeed else 0))
				how.gather = if speed < 0.05 then CLOSE
					elseif wasSpeed > speed and delta > 0 then math.min(CLOSE, math.log(wasSpeed / speed) / delta)
					else 0
				-- Their feet come round below them first: they are not dragged round by
				-- where they will sit.
				local points = body.points()
				local offX = (points.x[POINTS.nose] + points.x[POINTS.tail] - points.x[POINTS.hips[1]] - points.x[POINTS.hips[2]]) / 2
				local offZ = (points.z[POINTS.nose] + points.z[POINTS.tail] - points.z[POINTS.hips[1]] - points.z[POINTS.hips[2]]) / 2
				local far = js.hypot(offX, offZ)
				local round = if far < 0.2 then 1 else js.clamp((offX * downX + offZ * downZ) / far, 0, 1)
				how.targets = posed(0, stood)
				-- (Sat with their legs out, the board lies past where they will stand on
				-- it: it is the pose that is carried with the rider now.)
				toward.x += ((targets.x[POINTS.nose] + targets.x[POINTS.tail]) / 2 - x) * settled
				toward.z += ((targets.z[POINTS.nose] + targets.z[POINTS.tail]) / 2 - z) * settled
				how.rate = getup.HELD * settled * round * round
				how.hold = grip * (1 - settled * round * round)
				swing.x, swing.z, swing.rate = downX, downZ, SWING.rest
				how.swing = swing
			end
			-- (Stopped, sat or knelt, and still: there is nothing more to work out.)
			if not (fall.resting(state) and body.quiet() and how.rate and how.rate > getup.HELD * 0.9) then
				body.step(delta, ground, how)
			end
			wasSpeed = speed
			return body.write(own, x, z)
		end
		local share = ease((rising - HAND_OVER) / (1 - HAND_OVER))
		if share > 0 then
			-- (The pose they are pulling toward ends as the skeleton stands them.)
			body.settle(targets, share)
		end
		return body.write(own, x, z)
	end

	function self.down(): boolean
		return fallen
	end

	-- The way the board lies under a rider who has stopped (as the rules count a
	-- board's turn), or nil while they have not: it is what they get up over, and
	-- the skeleton is stood over it so (fall.upright).
	function self.lies(): number?
		return if fallen and mode == "rest" then lieYaw else nil
	end

	-- What they are doing about being down ("brace" going down, "slide", "rest"
	-- stopping themselves and getting up), and which way up ("front", "back").
	function self.doing(): (string?, string?)
		if not fallen then
			return nil, nil
		end
		return mode, side
	end

	function self.points()
		return body.points()
	end

	function self.quiet(): boolean
		return body.quiet()
	end

	function self.fit(avatar)
		body.fit(avatar and avatar.radii, avatar and avatar.build or ragdoll.RULE)
		shape = avatar and avatar.shape or ragdoll.from
		shapes = nil
		-- (What was seen of them before was another shape.)
		watched = 0
	end

	function self.reset()
		watched = 0
		fallen = false
	end

	return self
end

return tumble
