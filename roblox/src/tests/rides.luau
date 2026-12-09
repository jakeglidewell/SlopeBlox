-- Plays a recorded ride through the Luau riding rules the way src/rider/index.js runs
-- a frame: two steps of 1/120 s, a jump reported to the first step only.

local shared = script.Parent.Parent.SlopeBlox
local physics = require(shared.rider.physics)
local terrain3d = require(shared.mountain.terrain3d)

local STEPS_PER_FRAME = 2
local STEP = 1 / 120

local rides = {}

-- `args` is a recorded ride: { start, runs of { frames, input }, { surface, knock, every } }.
-- `onFrame(state, input, frame)` is called after each frame, frames counted from 0.
-- Returns the rider's last state.
function rides.play(args, onFrame: (state: any, input: any, frame: number) -> ())
	local options = args[3]
	local state = physics.createRiderState(args[1])
	local pendingJump = 0
	local frame = 0
	for _, run in args[2] do
		for _ = 1, run.frames do
			-- Knocked down as the course edge does it: a hazard beside the rider.
			if options.knock and frame == options.knock.frame then
				state = physics.crashRiderOnHazard(state,
					{ kind = "course-edge", x = state.position.across + options.knock.x })
			end
			pendingJump = math.max(pendingJump, run.input.jump)
			local launched = 0
			for _ = 1, STEPS_PER_FRAME do
				launched = math.max(launched, pendingJump)
				local input = table.clone(run.input)
				input.jump = pendingJump
				state = physics.stepRider(state, input, STEP, {
					surface = options.surface,
					lipDistance = terrain3d.sideHitLipDistance(state.position.across, state.position.downhill),
					surfaceHeight = terrain3d.snowSurfaceHeight,
				})
				pendingJump = 0
			end
			local shown = table.clone(run.input)
			shown.jump = launched
			onFrame(state, shown, frame)
			frame += 1
		end
	end
	return state
end

return rides
