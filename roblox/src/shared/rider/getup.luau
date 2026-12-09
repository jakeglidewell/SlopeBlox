-- Getting up. New for Roblox, and not in the JavaScript.
--
-- A rider on the snow with a board on their feet stops, and gets up, one of two
-- ways. Sat on the snow above the board, facing down the hill, they tuck up to it,
-- come up over its heel edge and stand. On their knees above it, facing up the hill
-- with the board on its toe edge behind them, they rock back over it and stand from
-- there. Either way the board lies across the hill below them and stays where it is:
-- they bring themselves to it, push up off the snow, and only when they are up over
-- it does it come down flat and turn to point down the hill.
--
-- This gives the places the body's points pull toward for any moment of that
-- (ragdoll.luau does the pulling; form.luau has the poses, for a body of any build).

local js = require(script.Parent.Parent.js)
local THREE = require(script.Parent.Parent.three)
local form = require(script.Parent.form)
local ragdoll = require(script.Parent.ragdoll)

local getup = {}

local COUNT = ragdoll.COUNT
local sin, cos, atan = math.sin, math.cos, math.atan
local clamp = js.clamp

local function ease(share: number): number
	local t = clamp(share, 0, 1)
	return t * t * (3 - 2 * t)
end

-- When, as shares of the whole, the rider is in each pose of the way up (form.ways,
-- and then standing): sat, tucked up to the board, forward over their heels, up over
-- the board low, and standing; or on hands and knees, rocked back, up over the board
-- low, and standing. From the last they settle into the skeleton's own frame.
local KEYS = table.freeze({
	sit = table.freeze({ 0, 0.28, 0.45, 0.62, 0.82 }),
	kneel = table.freeze({ 0, 0.34, 0.56, 0.82 }),
})
-- And when they let the board swing round to ride.
local SWING = table.freeze({ from = 0.56, over = 0.44 })
-- How hard the body pulls toward the pose, as a share of the way each second: from
-- holding itself sat on the snow (it sags five centimetres short of the pose under
-- its own weight) to holding the pose to a centimetre.
local PULL = table.freeze({ least = 14, most = 30, over = 0.45 })
getup.HELD = PULL.least

-- The poses of each way up for each build they have been asked of.
local WAYS = setmetatable({}, { __mode = "k" })
local function waysOf(build, radii)
	local known = WAYS[build]
	local torso, leg, arm = radii and radii.torso, radii and radii.leg, radii and radii.arm
	if not known or known.torso ~= torso or known.leg ~= leg or known.arm ~= arm then
		known = { torso = torso, leg = leg, arm = arm, ways = form.ways(build, radii), onBoard = form.onBoard(build) }
		WAYS[build] = known
	end
	return known
end

-- Which way a rider gets up from how they lie (`lying()` of the body). Stretched
-- out, the board stands on the edge under them: on its heel edge they are on
-- their back and sit up; on its toe edge they are on their front and kneel. With
-- the board flat it is whichever side of it their hips are, and over the middle
-- of it, whichever way they face.
function getup.way(lying): string
	if lying.tipped > 0.25 then
		return "sit"
	elseif lying.tipped < -0.25 then
		return "kneel"
	elseif lying.toeward > 0.15 then
		return "kneel"
	elseif lying.toeward < -0.15 then
		return "sit"
	end
	return if lying.faceUp then "sit" else "kneel"
end

-- Which way the board lies (as the rules count a board's turn) under a rider who
-- has stopped `way` on snow whose normal is `normal`: across the hill below them,
-- its toe edge down the hill of somebody sat, up the hill of somebody on their
-- knees. Nothing, where the snow is level: it lies as it fell.
function getup.yaw(way: string, normal): number?
	local long = math.sqrt(normal.x * normal.x + normal.z * normal.z)
	if long < 0.02 then
		return nil
	end
	local side = if way == "sit" then 1 else -1
	return math.atan2(side * normal.z, side * normal.x)
end

-- The share of getting up `way` at which they are up over the board, low.
function getup.crouched(way: string): number
	local keys = KEYS[way]
	return keys[#keys - 1]
end

-- How hard the body pulls toward the pose `share` of the way through getting up.
function getup.pull(share: number): number
	return PULL.least + (PULL.most - PULL.least) * ease(share / PULL.over)
end

local flat, turned, back, under = THREE.Quaternion.new(), THREE.Quaternion.new(), THREE.Quaternion.new(), THREE.Quaternion.new()
local at, point, base, stand = THREE.Vector3.new(), THREE.Vector3.new(), THREE.Vector3.new(), THREE.Vector3.new()
local upNow, upThen = THREE.Vector3.new(), THREE.Vector3.new()
local ankles, hips, shoulders, spine, hand = THREE.Vector3.new(), THREE.Vector3.new(), THREE.Vector3.new(),
	THREE.Vector3.new(), THREE.Vector3.new()
local POINTS = ragdoll.POINTS

-- A rider standing as the skeleton stands them (`standing`, their own points, on
-- the board `base` and `back` say), as a pose over the board: what the last of
-- getting up comes up into. They stand upright there, whichever way the board is
-- tipped (`ax`, `az`, `tilt`: form.tilt of which way is up on it), and so they do
-- on the board wherever else it lies.
local function upright(edge: number, standing, ax: number, az: number, tilt: number)
	local function own(a: number, b: number, into)
		return into:set((standing.x[a] + standing.x[b]) / 2, (standing.y[a] + standing.y[b]) / 2, (standing.z[a] + standing.z[b]) / 2)
			:sub(base):applyQuaternion(back)
	end
	own(POINTS.ankles[1], POINTS.ankles[2], ankles)
	own(POINTS.hips[1], POINTS.hips[2], hips)
	own(POINTS.shoulders[1], POINTS.shoulders[2], shoulders)
	form.swung(spine:subVectors(shoulders, hips), ax, az, -tilt)
	form.swung(hips:sub(ankles), ax, az, -tilt):add(ankles)
	local hands = {}
	for side = 1, 2 do
		form.swung(own(POINTS.hands[side], POINTS.hands[side], hand):sub(shoulders), ax, az, -tilt):add(hips):add(spine)
		hands[side] = { hand.x, hand.y, if side == 1 then -hand.z else hand.z }
	end
	return { edge = edge, roll = 0, hips = { hips.x, hips.y }, spine = { spine.x, spine.y }, knees = { 1, 0.2 }, hands = hands,
		stand = 1, upright = 1 }
end
local ruleStanding = ragdoll.arrays()
local shaped = ragdoll.arrays()

--[[
	Where each of the body's points should be `share` (0 to 1) of the way through
	getting up `way`, in `into` (as ragdoll.from gives them). `lieYaw` is the way the
	board points as the rider sits or kneels above it (`getup.yaw`), `stood` the
	skeleton's frame of them standing where they will stand, and `normal` the snow's
	there. `standing` is the body's own points standing so, `build` its build and
	`radii` how thick it is (the rule rider's, unless they are given), and `snow` how
	high the snow is where the board lies (where the skeleton stands it, unless given).
	At 0 they are sat or knelt, as they stopped; at 1 it is `standing` exactly.
]]
function getup.targets(share: number, way: string, lieYaw: number, stood, normal, into, standing, build, radii, snow: number?)
	build = build or ragdoll.RULE
	local own = waysOf(build, radii)
	local poses = own.ways[way]
	standing = standing or ragdoll.from(stood, ruleStanding)
	local keys = KEYS[way]
	-- The board lies on the snow across the hill, and is let swing round to ride.
	local riseX = -normal.x / math.max(0.2, normal.y)
	local riseZ = -normal.z / math.max(0.2, normal.y)
	flat:setFromEuler(atan(riseX * sin(lieYaw) - riseZ * cos(lieYaw)), -lieYaw,
		atan(riseX * cos(lieYaw) + riseZ * sin(lieYaw)), "YXZ")
	local swung = ease((share - SWING.from) / SWING.over)
	turned:copy(flat):slerp(stood.parts.board.rotation, swung)
	at:copy(stood.origin):add(stood.parts.board.position)
	base:copy(at)
	back:copy(stood.parts.board.rotation):invert()
	-- Which way is up on it, as it lies now and as it will lie under them standing.
	upNow:set(0, 1, 0):applyQuaternion(under:copy(turned):invert())
	upThen:set(0, 1, 0):applyQuaternion(back)
	local nowX, nowZ, nowTilt = form.tilt(upNow)
	local thenX, thenZ, thenTilt = form.tilt(upThen)
	local last = upright(poses.edge, standing, thenX, thenZ, thenTilt)
	-- Between two poses: slowing into each, without stopping at it.
	local pose = last
	for index = 1, #keys - 1 do
		if share < keys[index + 1] then
			local through = clamp((share - keys[index]) / (keys[index + 1] - keys[index]), 0, 1)
			pose = form.between(poses[index], poses[index + 1] or last, (through + ease(through)) / 2)
			break
		end
	end
	local up = ease((share - keys[#keys]) / (1 - keys[#keys]))
	-- Across the hill they are up on the board's edge, and let it down flat to ride.
	pose.set = (pose.stand or 0) * (1 - swung)
	shaped.x[COUNT + 1], shaped.x[COUNT + 2] = nil, nil
	form.over(build, pose, shaped, upNow)
	local onBoard = own.onBoard
	ankles:set(0, (onBoard[POINTS.ankles[1]][2] + onBoard[POINTS.ankles[2]][2]) / 2, 0)
	if snow then
		-- (The skeleton stands a rider a little in the powder; sat, they are on it.)
		at.y = math.max(at.y, snow) + (at.y - math.max(at.y, snow)) * up
	end
	for index = 1, COUNT + 2 do
		if shaped.x[index] == nil or standing.x[index] == nil then
			into.x[index], into.y[index], into.z[index] = nil, nil, nil
			continue
		end
		point:set(shaped.x[index], shaped.y[index], shaped.z[index])
		if up > 0 and not onBoard[index] then
			-- As the skeleton stands them: over their ankles, on the board wherever it
			-- has swung to.
			stand:set(standing.x[index], standing.y[index], standing.z[index]):sub(base):applyQuaternion(back):sub(ankles)
			form.swung(form.swung(stand, thenX, thenZ, -thenTilt), nowX, nowZ, nowTilt):add(ankles)
			point:lerp(stand, up)
		end
		point:applyQuaternion(turned):add(at)
		into.x[index], into.y[index], into.z[index] = point.x, point.y, point.z
	end
	return into
end

return getup
