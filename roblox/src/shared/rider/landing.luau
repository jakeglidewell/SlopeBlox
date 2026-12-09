-- Port of src/rider/landing.js.
--
-- How a touchdown turns out. This is the knob that decides how forgiving the
-- game is: where a clean landing ends and where a crash begins.

local landing = {}

-- Board angle off the travel line, in radians, under which a landing is clean.
landing.CLEAN_LANDING_ANGLE = math.pi / 9
-- Board angle off the travel line past which a hard enough landing catches an edge.
landing.CRASH_LANDING_ANGLE = math.pi * 7 / 18
-- Touchdown speeds, in m/s: softer than the first a crooked board is let off,
-- softer than the second even a sideways board only stumbles.
landing.SOFT_TOUCH = 1.2
local EDGE_CATCH = 3.3
-- Seconds a sketchy landing leaves the rider stumbling.
landing.STUMBLE_TIME = 0.45

-- misalign: how far off line the board is judged to be (radians, 0 to pi / 2).
-- impact:   how fast the rider met the hill, square to the slope (m/s).
-- meter:    the impact meter after this landing; 100 is a ragdoll.
--
-- Returns "clean" (ride away), "sketchy" (a stumble that is ridden out) or "crash".
function landing.landingVerdict(touch: { misalign: number, impact: number, meter: number }): string
	if touch.meter >= 100 then
		return "crash"
	end
	if touch.misalign > landing.CRASH_LANDING_ANGLE and touch.impact > EDGE_CATCH then
		return "crash"
	end
	if touch.misalign >= landing.CLEAN_LANDING_ANGLE and touch.impact > landing.SOFT_TOUCH then
		return "sketchy"
	end
	return "clean"
end

return landing
