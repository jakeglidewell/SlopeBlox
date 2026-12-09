-- The game's own, through a whole ride on the mountain: landing low, and a hand
-- laid on the snow as it really lies. (ride.spec holds the ride itself; these are
-- long rides, and are kept apart so that each file runs in the time Studio gives one.)

local expect = require(script.Parent.expect)
local ride = require(script.Parent.Parent.SlopeBloxClient.ride)
local rig = require(script.Parent.Parent.SlopeBloxClient.rig)
local shared = script.Parent.Parent.SlopeBlox
local THREE = require(shared.three)
local terrain3d = require(shared.mountain.terrain3d)
local ragdoll = require(shared.rider.ragdoll)

local STILL = table.freeze({ carve = 0, crouch = 0, jump = 0, press = 0, steer = 0, stretch = 0 })
local FRAME = 1 / 60

local function with(changes)
	local input = table.clone(STILL)
	for key, value in changes do
		input[key] = value
	end
	return input
end

return {
	["changing edge low, the hand that comes off the snow goes round its shoulder, not through it: the avatar's elbow does not flick"] = function()
		-- (An avatar nobody changed: short in the leg, so its shoulders ride low and a
		-- hand kept off the snow has little room under them.)
		local rider = rig.build(Instance.new("HumanoidDescription"))
		local riding = ride.create()
		riding.reset({ position = { across = 0, downhill = 700 } })
		local POINTS = ragdoll.POINTS
		local points, last = nil, nil
		local fastest, when, nearest = 0, 0, math.huge
		local seconds = 0
		local function go(input, frames: number, watched: boolean)
			for _ = 1, frames do
				local shown = riding.advance(FRAME, input, "running")
				seconds += FRAME
				points = rig.points(rider, shown.frame, points)
				local now = {}
				for side = 1, 2 do
					local shoulder, elbow, hand = POINTS.shoulders[side], POINTS.elbows[side], POINTS.hands[side]
					now[side] = Vector3.new(points.x[elbow] - points.x[shoulder], points.y[elbow] - points.y[shoulder],
						points.z[elbow] - points.z[shoulder])
					if watched then
						nearest = math.min(nearest, Vector3.new(points.x[hand] - points.x[shoulder],
							points.y[hand] - points.y[shoulder], points.z[hand] - points.z[shoulder]).Magnitude)
						local speed = (now[side] - last[side]).Magnitude / FRAME
						if speed > fastest then
							fastest, when = speed, seconds
						end
					end
				end
				last = now
			end
		end
		go(STILL, 60, false)
		go(with({ crouch = 1 }), 36, false)
		go(with({ crouch = 1, carve = 1 }), 90, false)
		go(with({ crouch = 1, carve = 1 }), 6, true)
		go(with({ crouch = 1, carve = -1 }), 60, true)
		rig.destroy(rider)
		-- (Swung round as fast as the hands change over it goes 9 m/s; flicked through, 25.)
		expect.truthy(fastest < 11, `an elbow goes {fastest} m/s about its own shoulder, {seconds - when} s from the end`)
		expect.truthy(nearest > 0.1, `a hand comes within {nearest} m of its own shoulder`)
	end,

	["riding switch, a jump with the crouch held is grabbed by the hand leading them, and by that hand alone"] = function()
		local riding = ride.create()
		riding.reset({ position = { across = 0, downhill = 300 }, switchRiding = true })
		local held, other, flown = 0, 0, 0
		local function go(input, frames: number)
			for _ = 1, frames do
				local shown = riding.advance(FRAME, input, "running")
				expect.truthy(shown.state.switchRiding or shown.state.air <= 0, "they ride switch until they land")
				if shown.state.air > 0 then
					flown += 1
					held = math.max(held, shown.frame.holds[2])
					other = math.max(other, shown.frame.holds[1])
				end
			end
		end
		go(STILL, 40)
		go(with({ crouch = 1 }), 30)
		go(with({ crouch = 1, jump = 1 }), 2)
		go(with({ crouch = 1 }), 90)
		expect.truthy(flown > 40, `they were in the air for {flown} frames`)
		expect.near(held, 1, 0.01, "the hand over the tail, which leads them, takes the board")
		expect.equal(other, 0, "the hand trailing them never does")
	end,

	["landing with the crouch held, the rider is not thrown over their knees in the frame they touch down"] = function()
		local riding = ride.create()
		riding.reset({ position = { across = 0, downhill = 300 }, air = 0.4, verticalVelocity = 7 })
		local chest, landed, fastest, when = nil, nil, 0, 0
		for frame = 1, 240 do
			local shown = riding.advance(FRAME, with({ crouch = 1 }), "running")
			if not landed and frame > 10 and shown.state.air <= 0 then
				landed = frame
			end
			local q = shown.frame.parts.chest.rotation
			if chest and shown.state.air < 0.6 and frame > 10 and (not landed or frame < landed + 20) then
				local dot = math.abs(q.x * chest.x + q.y * chest.y + q.z * chest.z + q.w * chest.w)
				local turned = math.deg(2 * math.acos(math.min(1, dot))) / FRAME
				if turned > fastest then
					fastest, when = turned, frame
				end
			end
			chest = THREE.Quaternion.new():copy(q)
			if landed and frame > landed + 30 then
				break
			end
		end
		expect.truthy(landed ~= nil, "they land")
		expect.truthy(fastest < 450, `coming down and landing (frame {landed}) the chest turns {fastest} degrees a second at the most (frame {when})`)
	end,

	-- (The mountain's snow ripples: a few centimetres under the hand and under
	-- the rider, several times a second at speed. The hand skims it.)
	["a hand laid on the snow is laid on the mountain's own snow, where the hand is"] = function()
		for _, carve in { 1, -1 } do
			local riding = ride.create()
			riding.reset({ position = { across = 0, downhill = 700 } })
			local laid, off, deepest, highest = 0, 0, 0, 0
			for frame = 1, 330 do
				local shown = riding.advance(FRAME, with({ carve = carve, crouch = 1 }), "running").frame
				for side = 1, 2 do
					if shown.holds[side] > 0.95 then
						laid += 1
						local grip = shown.grips[side]
						local snow = terrain3d.snowSurfaceHeight(shown.origin.x + grip.x, -(shown.origin.z + grip.z), "powder")
						off += math.abs(grip.y - snow)
						deepest, highest = math.max(deepest, snow - grip.y), math.max(highest, grip.y - snow)
					end
				end
			end
			expect.truthy(laid > 150, `carve {carve}: a hand is laid for {laid} frames`)
			expect.truthy(off / laid < 0.07, `carve {carve}: the hand is held {off / laid} m off the snow, frame for frame`)
			expect.truthy(deepest < 0.08 + 1e-6, `carve {carve}: {deepest} m under it at the most`)
			expect.truthy(highest < 0.2, `carve {carve}: and {highest} m over it at the most`)
		end
	end,

	["riding low with a hand on the snow, the rider is not shaken by the snow's ripples"] = function()
		for _, carve in { 1, -1 } do
			local riding = ride.create()
			riding.reset({ position = { across = 0, downhill = 700 } })
			local frames, turned, handled = 0, 0, 0
			local chest, hand
			for frame = 1, 330 do
				local shown = riding.advance(FRAME, with({ carve = carve, crouch = 1 }), "running").frame
				local side = if shown.sent[1] > shown.sent[2] then 1 else 2
				if shown.sent[side] > 0.95 and frame > 120 then
					local q = shown.parts.chest.rotation
					local from = THREE.Vector3.new():subVectors(shown.joints.hands[side], shown.parts.body.position)
					if chest then
						frames += 1
						local dot = math.abs(q.x * chest.x + q.y * chest.y + q.z * chest.z + q.w * chest.w)
						turned += math.deg(2 * math.acos(math.min(1, dot)))
						handled += from:distanceTo(hand)
					end
					chest, hand = THREE.Quaternion.new():copy(q), from
				else
					chest, hand = nil, nil
				end
			end
			expect.truthy(frames > 150, `carve {carve}: the hand is down for {frames} frames`)
			expect.truthy(turned / frames * 60 < 40, `carve {carve}: the chest turns {turned / frames * 60} degrees a second`)
			expect.truthy(handled / frames * 60 < 0.6, `carve {carve}: the hand moves {handled / frames * 60} m/s from the hips`)
		end
	end,
}
