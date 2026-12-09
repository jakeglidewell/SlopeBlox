-- How a fall goes. New for Roblox, and not in the JavaScript.
--
-- The browser's rider goes down, slides, and is back on their feet two seconds
-- later whatever happened (stepCrashedRider in src/rider/physics.js). Here the
-- rider is let go as a body (ragdoll.luau), so a fall takes as long as it takes:
-- they slide until the snow has stopped them, lie there a moment, and get going
-- again as somebody on a board does. They push themselves up over it where it
-- lies across the hill, hop it round to point down the hill, and hop forward
-- twice to get moving; then the hill takes them.
--
-- The riding rules take these as `environment.fall` (`fall.slide`) and
-- `environment.slowest` (`fall.slowest`). A rider's `crashTimer` counts what is
-- left of the fall: held at the whole of it while they slide, then down through
-- the moment they lie still, the time they take to get up, and the hops. Until it
-- is 0 they are down as the rules count it, and the board is not theirs to steer.
--
-- The hops are not the rules' jumps (those are an ollie at speed, a metre high).
-- The rules only move the rider down the hill; how high they are off the snow is
-- worked out here from the same clock, for whoever draws them (`fall.upright`,
-- `fall.lifted`, `fall.sprung`), so every device shows the same hops.

local js = require(script.Parent.Parent.js)
local physics = require(script.Parent.physics)

local fall = {}

-- Seconds a rider lies where they stopped, and takes getting up over their board:
-- from sat or knelt above it to stood on it, across the hill still.
fall.LIE = 0.45
fall.GET_UP = 2.05
-- Seconds in the air bringing the board round to point down the hill,
fall.TURN = 0.42
-- and from landing that to riding: two hops forward, and their feet under them.
fall.GO = 1.35
-- Seconds from riding again to riding at the hill's slowest pace.
fall.RESTART = 1.1
-- What the snow takes off a sliding body's speed each second: so many m/s, and
-- this share of its speed besides. (From 12 m/s that is a slide of about 10 m in
-- two seconds; from 30 m/s, 40 m in three and a half. Somebody who has fallen at
-- speed slides: stopped any quicker, they are flung down and lie where they hit.)
local STOPPING = table.freeze({ ice = 1.6, powder = 4 })
local STOPPING_ELSE = 3
local DRAG = 0.4
-- The hops, in seconds from the moment they begin to get up: when the board
-- leaves the snow (`off`) and for how long (`flight`), how high it goes (`high`,
-- metres), from when they sink to spring (`wind` seconds before), for how long
-- their legs drive it off the snow (`drive`), and how fast the push leaves them
-- going down the hill (`pace`, m/s).
local HOPS = table.freeze({
	table.freeze({ off = fall.GET_UP, flight = fall.TURN, high = 0.34, wind = 0.3, drive = 0.14, pace = 0 }),
	table.freeze({ off = fall.GET_UP + fall.TURN + 0.2, flight = 0.36, high = 0.28, wind = 0.2, drive = 0.1, pace = 2.2 }),
	table.freeze({ off = fall.GET_UP + fall.TURN + 0.74, flight = 0.36, high = 0.28, wind = 0.18, drive = 0.1, pace = 4.4 }),
})
-- What their legs do about each hop, as a share of a deep crouch (below 0,
-- stretched out straight): sunk to spring just before the board leaves the snow,
-- straight as it does, tucked up under them at the top, reaching for the snow, and
-- sunk again to take the landing. Between two hops the landing of the one is the
-- spring of the next.
local LEGS = table.freeze({
	-- (Sunk a hop's `drive` before the board leaves, and straight at the moment it
	-- does: what throws them up is their legs, and the two are one movement. Out
	-- to meet the snow as the board touches, and giving from then: the hips come
	-- down onto the board, they do not sit down to it on the way.)
	sunk = 1,
	straight = -0.7,
	tucked = 0.9,
	reaching = 0.1,
	landed = table.freeze({ at = 0.08, share = 0.75 }),
})
-- What that is in the pose. Sunk all the way their legs are folded under them by
-- `FOLD` metres of leg travel (the pose's `legOffset`: the skeleton takes it from
-- wherever the rider really stands, which pointing down the hill is lower than the
-- pose says, the leg at the front being at its reach; a crouch alone is lost there)
-- and the pose's `crouch` goes to `CROUCH`; at the other end the legs are thrown
-- straight (the pose's `jumpStretch`).
local FOLD = 0.19
local CROUCH = 0.36
local STRETCH = 0.5
-- (Straightening, the pose's crouch comes up by as much as this, and no further
-- than to `TALL`: a rider who gets up crouched is not thrown straight and back.)
local REACH = 0.18
local TALL = 0.05
-- And what their arms do with it, in metres from where the pose carries each hand:
-- let down and back as they sink, and floated up and out as they go up (all the
-- way by `high` metres off the snow), to come down again as they do.
local ARMS = table.freeze({ up = 0.22, out = 0.14, high = 0.28, down = 0.08, back = 0.08 })
-- How far through its flight the board is round.
local ROUND_BY = 0.86
-- How fast a rider who has just got going is moving, in m/s: as the last hop left them.
fall.PUSH_OFF = HOPS[#HOPS].pace
-- Seconds from stopping to riding again.
local UP = fall.GET_UP + fall.TURN + fall.GO

local truthy = js.truthy
local finiteOr = js.finiteOr

local function normalizeAngle(angle: number): number
	return math.atan2(math.sin(angle), math.cos(angle))
end

local function ease(share: number): number
	local t = js.clamp(share, 0, 1)
	return t * t * (3 - 2 * t)
end

-- How fast a rider is going down the hill `since` seconds after they began to get
-- up: nothing until they have the board round, then what each push gives them,
-- gathered as they spring.
local function paceAt(since: number): number
	local pace = 0
	for _, hop in HOPS do
		pace += (hop.pace - pace) * ease((since - (hop.off - hop.wind)) / hop.wind)
	end
	return pace
end

-- How high off the snow a rider is `since` seconds after they began to get up:
-- thrown up by each hop, as a thing thrown is.
local function liftAt(since: number): number
	local lift = 0
	for _, hop in HOPS do
		local through = (since - hop.off) / hop.flight
		if through > 0 and through < 1 then
			lift += hop.high * 4 * through * (1 - through)
		end
	end
	return lift
end

-- What their legs are doing then (see LEGS): the moments of every hop in order,
-- and from each to the next without a jerk.
-- (`how` is the way they come to each: eased at both ends, or `drive`, slow off
-- the mark and still going as they get there, or `give`, at once and easing out.)
local SPRING = {}
do
	local function moment(at: number, share: number, how: string?)
		table.insert(SPRING, table.freeze({ at = at, share = share, how = how }))
	end
	moment(HOPS[1].off - HOPS[1].wind, 0)
	for index, hop in HOPS do
		moment(hop.off - hop.drive, LEGS.sunk, if index > 1 then "give" else nil)
		moment(hop.off, LEGS.straight, "drive")
		moment(hop.off + hop.flight / 2, LEGS.tucked)
		moment(hop.off + hop.flight, LEGS.reaching)
		if index == #HOPS then
			moment(hop.off + hop.flight + LEGS.landed.at, LEGS.landed.share, "give")
		end
	end
	moment(UP, 0)
	table.freeze(SPRING)
end
local function springAt(since: number): number
	for index = 1, #SPRING - 1 do
		local from, to = SPRING[index], SPRING[index + 1]
		if since >= from.at and since < to.at then
			local through = (since - from.at) / (to.at - from.at)
			local gone = if to.how == "drive" then through ^ 1.5
				elseif to.how == "give" then 1 - (1 - through) ^ 1.5
				else ease(through)
			return from.share + (to.share - from.share) * gone
		end
	end
	return 0
end

-- Which way a board points to ride straight down the hill.
local function ridingYaw(state): number
	return if truthy(state.switchRiding) then math.pi else 0
end

-- What a rider is asking of the board while they are down: nothing.
fall.HANDS_OFF = table.freeze({ carve = 0, crouch = 0, jump = 0, press = 0, steer = 0, stretch = 0 })

-- Seconds since a fallen rider began to get up, or nil while they have not: still
-- riding, still sliding, or lying where they stopped.
local function since(state): number?
	if not truthy(state.crashed) then
		return nil
	end
	local left = finiteOr(state.crashTimer, math.huge)
	-- (Still sliding, whatever their fall has left on it: the riding rules crash a
	-- rider with a time of their own, and this file's begins once they have stopped.
	-- Going with less left than the hops down the hill take, they are hopping.)
	if left > UP or (finiteOr(state.speed, 0) > 0 and left > fall.GO) then
		return nil
	end
	return UP - left
end

local function step(state, delta: number, surface: string?, staying: boolean)
	local across, downhill = finiteOr(state.velocity.across, 0), finiteOr(state.velocity.downhill, 0)
	local speed = js.hypot(across, downhill)
	local whole = fall.LIE + UP
	local left = finiteOr(state.crashTimer, 0)
	-- (Hopping off, they are going again: that is not a slide for the snow to stop.)
	if speed > 0 and left > fall.GO then
		local slower = math.max(0, speed - ((STOPPING[surface] or STOPPING_ELSE) + DRAG * speed) * delta)
		if slower > 0 then
			return {
				velocity = { across = across * slower / speed, downhill = downhill * slower / speed },
				crashTimer = whole,
			}
		end
	end
	left = if staying then whole else math.max(0, math.min(left, whole) - delta)
	return {
		-- Straight down the hill, as fast as their hops have them going.
		velocity = { across = 0, downhill = paceAt(UP - left) },
		crashTimer = left,
		boardYaw = ridingYaw(state),
		torsoYaw = ridingYaw(state),
	}
end

-- One step of a fall, for the riding rules: the rider's velocity after it, what is
-- left of the fall, and (once they have stopped) the way they will stand up
-- facing. `crashTimer` 0 is the step they are on their feet.
function fall.slide(state, delta: number, _slopeGrade: number?, surface: string?)
	return step(state, delta, surface, false)
end

-- The same, for a rider whose run is over: they slide to a stop and stay down.
function fall.stay(state, delta: number, _slopeGrade: number?, surface: string?)
	return step(state, delta, surface, true)
end

-- Whether a fallen rider has stopped sliding: they lie where they stopped, or are
-- getting up, or are hopping off.
function fall.resting(state): boolean
	return truthy(state.crashed)
		and (finiteOr(state.speed, 0) <= 0 or finiteOr(state.crashTimer, math.huge) <= fall.GO)
end

-- How far through getting up over their board a rider is, 0 to 1 (and 1 while
-- they hop it round and hop off), or nil while they are not: still riding, still
-- sliding, or lying where they stopped.
function fall.rising(state): number?
	local seconds = since(state)
	return if seconds then js.clamp(seconds / fall.GET_UP, 0, 1) else nil
end

-- How high off the snow a rider is in the hops that get them going, in metres.
function fall.lift(state): number
	local seconds = since(state)
	return if seconds then liftAt(seconds) else 0
end

-- What their legs are doing about it: 1 sunk into a deep crouch to spring or to
-- land, 0 standing as they ride, below 0 thrown out straight.
function fall.spring(state): number
	local seconds = since(state)
	return if seconds then springAt(seconds) else 0
end

-- How far round from where it lay across the hill a rider's board has been
-- brought to ride, 0 to 1: it comes round in the air of the first hop.
function fall.turned(state): number
	if not truthy(state.crashed) then
		return 1
	end
	local seconds = since(state)
	if not seconds then
		return 0
	end
	local hop = HOPS[1]
	return ease((seconds - hop.off) / (hop.flight * ROUND_BY))
end

-- The snow a rider is drawn on, hopping: `ground` under them and the line their
-- board lies along (`plane`, as planing.luau gives it), lifted by how high they are.
function fall.lifted(state, ground: number, plane)
	local lift = fall.lift(state)
	if lift == 0 then
		return ground, plane
	end
	return ground + lift,
		if plane then { height = plane.height + lift, pitch = plane.pitch, roll = plane.roll } else nil
end

-- The pose a rider is drawn in, hopping: `pose` (the animator's, of them standing
-- on their board) with their legs doing what a hop asks of them.
function fall.sprung(state, pose)
	local spring = fall.spring(state)
	if spring == 0 and fall.lift(state) == 0 then
		return pose
	end
	local sprung = table.clone(pose)
	local crouch = finiteOr(pose.crouch, 0.3)
	if spring > 0 then
		sprung.crouch = crouch + (math.max(crouch, CROUCH) - crouch) * spring
		sprung.legOffset = finiteOr(pose.legOffset, 0) - FOLD * spring
	else
		sprung.crouch = crouch + math.min(REACH, math.max(0, crouch - TALL)) * spring
		sprung.jumpStretch = math.max(finiteOr(pose.jumpStretch, 0), -spring * STRETCH)
	end
	if pose.arms then
		local sunk, thrown = math.max(0, spring), js.clamp(fall.lift(state) / ARMS.high, 0, 1)
		local arms = {}
		for side, arm in pose.arms do
			arms[side] = {
				x = finiteOr(arm.x, 0) - ARMS.back * sunk,
				y = finiteOr(arm.y, 0) + ARMS.up * thrown - ARMS.down * sunk,
				out = finiteOr(arm.out, 0) + ARMS.out * thrown,
			}
		end
		sprung.arms = arms
	end
	return sprung
end

-- A fallen rider as they are on their feet again: stood where they are over their
-- board. `lies` is the way the board lies as they get up over it (as the rules
-- count a board's turn; tumble.luau knows): they are stood over it so, and come
-- round to ride with `fall.turned`. Nobody saying, they are stood square to the
-- hill. The pose they get up into is worked out from this, and it is what is drawn
-- of them hopping (on snow lifted by `fall.lifted`, in a pose `fall.sprung`).
function fall.upright(state, lies: number?)
	local up = table.clone(state)
	local riding = ridingYaw(state)
	-- How far round from riding they are shown: the short way back to how the
	-- board lies, less what the hop has brought it.
	local off = if lies and truthy(state.crashed)
		then -normalizeAngle(riding - lies) * (1 - fall.turned(state))
		else 0
	local yaw = normalizeAngle(riding + off)
	-- (Sliding, they are shown stopped where they are; hopping off, going as they go.)
	local pace = if truthy(state.crashed) and not fall.resting(state) then 0 else finiteOr(state.speed, 0)
	up.crashed = false
	up.crashReason = nil
	up.crashTimer = 0
	up.crashSpeed = 0
	up.crashSpin = 0
	up.crashAngularVelocity = 0
	up.speed = pace
	up.velocity = { across = 0, downhill = pace }
	-- (Facing along the board as they do riding it, wherever it points: the bones
	-- stand a rider by which way they go, and one stood across their own way is
	-- stood as a rider skidding.)
	up.heading = normalizeAngle(off)
	-- (Turned to face that way, and the turning counted, as the riding rules will
	-- when they stop: the pose's board is swung under the rider by the two counts.)
	-- (What the hop turns them, it turns the two alike.)
	up.boardRotation = finiteOr(state.boardRotation, 0) + normalizeAngle(riding - finiteOr(state.boardYaw, 0)) + off
	up.torsoRotation = finiteOr(state.torsoRotation, 0) + normalizeAngle(riding - finiteOr(state.torsoYaw, 0)) + off
	up.boardYaw = yaw
	up.torsoYaw = yaw
	up.slipAngle = 0
	up.skid = 0
	up.edge = 0
	up.lean = 0
	up.air = 0
	return up
end

-- The slowest a rider may go `sinceUp` seconds after they are riding again, in
-- m/s, or nil once they are riding like anybody else: the hill's own slowest pace
-- at `downhill`, come up to steadily from the pace their hops left them at.
function fall.slowest(sinceUp: number, downhill: number): number?
	if not (sinceUp < fall.RESTART) then
		return nil
	end
	local pace = physics.riderSpeedRangeAt(downhill).min
	return fall.PUSH_OFF + (pace - fall.PUSH_OFF) * js.clamp(sinceUp / fall.RESTART, 0, 1)
end

return fall
