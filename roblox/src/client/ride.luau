-- One frame of riding, as the `update` loop of src/rider/index.js runs it: the
-- frame's input stepped through the rules, then the camera, the pose and the
-- bones worked out for the picture. (The browser's `rider:pace` is left out:
-- nothing in the game sends it.)
--
-- Not the browser's: a rider who crashes is let go as a body (shared/rider/tumble),
-- which falls, slides to a stop where the rules slide them, and gets up again. And
-- the pose is brought on at the game's own pace (shared/rider/transitions) before
-- the bones are placed.

local rules = require(script.Parent.rules)
local js = require(rules.js)
local animation = require(rules.rider.animation)
local camera = require(rules.rider.camera)
local fall = require(rules.rider.fall)
local loop = require(rules.rider.loop)
local physics = require(rules.rider.physics)
local skeleton = require(rules.rider.skeleton)
local transitions = require(rules.rider.transitions)
local tricks = require(rules.rider.tricks)
local tumble = require(rules.rider.tumble)
local park = require(rules.mountain.park)
local terrain3d = require(rules.mountain.terrain3d)

local ride = {}

-- The longest frame that is ridden, in seconds.
local MAX_FRAME = 0.1
local START_SPEED = 16
local NO_STEPS = table.freeze({ count = 0, step = 0 })

function ride.create(options: { surface: string?, stance: string? }?)
	local surface = options and options.surface or "powder"
	local stance = options and options.stance or "regular"
	local environment = table.freeze({ surface = surface, surfaceHeight = terrain3d.snowSurfaceHeight })
	-- The chase camera reads the same snow the rider rides.
	local cameraTerrain = table.freeze({
		height = function(across, downhill)
			return terrain3d.snowSurfaceHeight(across, downhill, surface)
		end,
	})
	local animator = animation.createRiderAnimator()
	local eased = transitions.create()
	local bones = skeleton.create()
	local body = tumble.create({ surface = surface })
	local filmed = camera.createCameraState()
	local state = physics.createRiderState({ surface = surface, stance = stance })
	local pendingJump = 0
	-- Seconds since the rider last got to their feet after a fall.
	local sinceUp = math.huge
	-- Seconds spent waiting at the top: time still passes for a rider standing still.
	local waited = 0

	local self = {}

	function self.state()
		return state
	end

	-- Back to the top. `overrides` are given to the new state over the usual start.
	function self.reset(overrides: { [string]: any }?)
		animator.reset()
		eased.reset()
		bones = skeleton.create()
		body.reset()
		filmed = camera.createCameraState()
		pendingJump = 0
		sinceUp = math.huge
		waited = 0
		state = physics.createRiderState(js.assign({ speed = START_SPEED, stance = stance, surface = surface }, overrides))
	end

	-- Knocked down by something on the hill: `{ kind, x }`, as the course reports it.
	function self.impact(hazard)
		state = physics.crashRiderOnHazard(state, hazard)
		pendingJump = 0
	end

	-- The player's avatar as a body (rig.body): what is let go when they fall.
	function self.fit(avatar)
		body.fit(avatar)
	end

	-- `phase` is the run's: "idle" waiting at the top, "running", "falling", or
	-- "crashed" once it has ended.
	function self.advance(deltaSeconds: number, input, phase: string?)
		local delta = js.clamp(js.finiteOr(deltaSeconds, 0), 0, MAX_FRAME)
		local wasCrashed = js.truthy(state.crashed)
		-- The rider only rides while a run is on. Waiting, they stand at the top; once
		-- the run has ended they go down, slide to a stop, and stay there instead of
		-- getting up and riding away behind the result.
		local waiting = phase == "idle"
		local ended = phase == "falling" or phase == "crashed"
		local over = phase == "crashed" and (not js.truthy(state.crashed) or fall.resting(state))
		waited = if waiting then waited + delta else 0
		pendingJump = if waiting or over then 0 else math.max(pendingJump, input.jump)
		local plan = if waiting or over then NO_STEPS else loop.planPhysicsSteps(delta)
		local launched = 0
		for _ = 1, plan.count do
			launched = math.max(launched, pendingJump)
			local stepInput = table.clone(input)
			stepInput.jump = pendingJump
			-- (Through the park, if one stands: park.step is the rules' own step otherwise.)
			state = park.step(state, stepInput, plan.step, {
				surface = environment.surface,
				surfaceHeight = environment.surfaceHeight,
				lipDistance = terrain3d.sideHitLipDistance(state.position.across, state.position.downhill),
				-- A fall lasts as long as it takes, and a rider back on their feet
				-- gathers speed before the hill hurries them on.
				fall = if ended then fall.stay else fall.slide,
				slowest = fall.slowest(sinceUp, state.position.downhill),
			})
			sinceUp = if js.truthy(state.crashed) then 0 else sinceUp + plan.step
			pendingJump = 0
		end
		local frameInput = table.clone(input)
		frameInput.jump = launched
		table.freeze(frameInput)

		-- Waiting, the rider is shown standing still: the same place, no speed.
		local shown = state
		if waiting then
			local still = table.clone(state)
			still.elapsed = state.elapsed + waited
			still.speed = 0
			still.velocity = { across = 0, downhill = 0 }
			shown = physics.createRiderState(still)
		end
		filmed = camera.stepCamera(filmed, state, delta, cameraTerrain)
		-- Down, the animator and the bones are shown the rider as they will stand when
		-- they are up again: that is the pose the body gets up into, and the one it is
		-- handed back in.
		local down = js.truthy(shown.crashed)
		-- (Riding, a boardslide turns the board across the deck: shared/rider/tricks.)
		local posed = if down then fall.upright(shown, body.lies()) else tricks.shown(shown)
		local pose = animator.step(posed, if down then fall.HANDS_OFF else frameInput, delta)
		-- The rules and the snow go by the pose as the animator has it; the bones are
		-- placed from it brought on at the game's own pace.
		local shownPose = eased.step(posed, pose, delta)
		if down then
			-- (Hopping the board round and hopping off, their legs are at work.)
			shownPose = fall.sprung(shown, shownPose)
		end
		local ground, normal, plane, real = skeleton.footing(posed, pose)
		if down then
			-- (Hopping the board round and hopping off, they are off the snow.)
			ground, plane = fall.lifted(shown, ground, plane)
		end
		local stood = bones.update(posed, shownPose, ground, normal, plane, real)
		local crashedNow = not wasCrashed and js.truthy(state.crashed)
		return {
			state = shown,
			input = frameInput,
			pose = pose,
			eased = shownPose,
			camera = filmed,
			-- (Turned head over heels by a flip, if they are in one.)
			frame = body.frame(shown, tricks.flipped(stood, shown), delta),
			crashedNow = crashedNow,
			edgeCatch = crashedNow and state.crashReason == "edge-catch",
		}
	end

	return self
end

return ride
