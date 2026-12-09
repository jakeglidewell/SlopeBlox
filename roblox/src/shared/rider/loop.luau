-- The frame loop's helpers, ported from src/rider/index.js (planPhysicsSteps,
-- setRiderSpeed) and src/game-loop/index.js (courseSpeedForRider, riderOutsideCourse).

local js = require(script.Parent.Parent.js)
local course = require(script.Parent.Parent.mountain.course)
local physics = require(script.Parent.physics)

local loop = {}

local PHYSICS_STEP = 1 / 120
local clamp = js.clamp
local isFinite = js.isFinite
local max = js.max

-- Split one frame into equal physics steps of at most 1/120 s that add up to the
-- frame's own duration, so the rider moves as far as the picture says it did.
function loop.planPhysicsSteps(deltaSeconds: any)
	if not (type(deltaSeconds) == "number" and deltaSeconds > 0) then
		return table.freeze({ count = 0, step = 0 })
	end
	local count = math.ceil(deltaSeconds / PHYSICS_STEP - 1e-6)
	return table.freeze({ count = count, step = deltaSeconds / count })
end

function loop.setRiderSpeed(state, targetSpeed: any)
	if not isFinite(targetSpeed) or targetSpeed <= 0 or js.truthy(state.crashed) then
		return state
	end
	local limits = physics.riderSpeedRangeAt(state.position.downhill)
	local adjustedSpeed = clamp(targetSpeed, limits.min, limits.max)
	local currentSpeed = js.hypot(state.velocity.across, state.velocity.downhill)
	local ratio = adjustedSpeed / max(currentSpeed, 0.001)
	-- The hill passes under the rider at the new pace; the body keeps whatever
	-- it was doing on its legs.
	local riding = js.truthy(state.grounded) and isFinite(state.hillRate)
	local paced = table.clone(state)
	paced.hillRate = if riding then state.hillRate * ratio else nil
	paced.worldVerticalVelocity = if riding
		then state.worldVerticalVelocity + state.hillRate * (ratio - 1)
		else state.worldVerticalVelocity
	paced.velocity = {
		across = state.velocity.across * ratio,
		downhill = state.velocity.downhill * ratio,
	}
	return physics.createRiderState(paced)
end

-- How fast the course passes: the rider's speed down the hill, never under the
-- hill's slowest pace unless they are down.
function loop.courseSpeedForRider(riderState: any): number
	local velocity = riderState and riderState.velocity
	local position = riderState and riderState.position
	local downhillSpeed = if isFinite(velocity and velocity.downhill)
		then velocity.downhill
		else js.orDefault(js.number(riderState and riderState.speed), 0)

	if riderState and js.truthy(riderState.crashed) then
		return max(0, downhillSpeed)
	end
	return max(physics.riderSpeedRangeAt(position and position.downhill).min, downhillSpeed)
end

function loop.riderOutsideCourse(riderState: any): boolean
	local position = riderState and riderState.position
	return math.abs(js.orNil(position and position.across, 0)) > course.COURSE_HALF_WIDTH
end

return loop
