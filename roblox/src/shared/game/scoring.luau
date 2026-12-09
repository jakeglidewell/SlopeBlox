-- Port of src/game-loop/scoring.js: trick points for one flight off a side hit.

local js = require(script.Parent.Parent.js)
local terrain3d = require(script.Parent.Parent.mountain.terrain3d)

local scoring = {}

local isFinite = js.isFinite
local truthy = js.truthy
local max, min = js.max, js.min

local function finiteOr(value: any, fallback: any?): any
	if isFinite(value) then
		return value
	end
	if fallback == nil then
		return 0
	end
	return fallback
end

-- Boolean(rider?.grounded ?? rider?.air <= 0)
local function onSnow(rider: any): boolean
	if rider == nil then
		return false
	end
	if rider.grounded ~= nil then
		return truthy(rider.grounded)
	end
	return type(rider.air) == "number" and rider.air <= 0
end

function scoring.createAirScoreTracker()
	return table.freeze({ active = nil })
end

-- Track one flight from a marked lip to a completed landing.
function scoring.stepAirScore(tracker: any, previous: any, current: any, given: { [string]: any }?)
	local pose = given or {}
	local wasGrounded = onSnow(previous)
	local isGrounded = onSnow(current)
	local active = tracker and tracker.active
	local award = nil
	local position = current and current.position

	if wasGrounded and not isGrounded then
		local feature = terrain3d.sideHitFeatureNear(
			finiteOr(position and position.downhill), finiteOr(position and position.across), 6)
		active = if feature
			then {
				featureId = feature.id,
				takeoffRotation = finiteOr(current and current.boardRotation),
				peakAir = finiteOr(current and current.air),
				maxRotation = 0,
				grabTime = 0,
			}
			else nil
	end

	if active and not isGrounded then
		local delta = max(0, min(0.1,
			finiteOr(current and current.elapsed) - finiteOr(previous and previous.elapsed)))
		active = {
			featureId = active.featureId,
			takeoffRotation = active.takeoffRotation,
			peakAir = max(active.peakAir, finiteOr(current and current.air)),
			maxRotation = max(active.maxRotation,
				math.abs(finiteOr(current and current.boardRotation) - active.takeoffRotation)),
			grabTime = active.grabTime + (if finiteOr(pose.grab) > 0.5 then delta else 0),
		}
	end

	if active and not wasGrounded and isGrounded then
		if not truthy(current.crashed) and active.peakAir >= 0.45 then
			local halfTurns = math.floor((active.maxRotation + 0.32) / math.pi)
			local grabbed = active.grabTime >= 0.12
			local points = js.round(150 + halfTurns * 140
				+ (if grabbed then 80 else 0) + min(100, active.peakAir * 15))
			local label = { "SIDE HIT" }
			if truthy(halfTurns) then
				table.insert(label, tostring(halfTurns * 180) .. "°")
			end
			if grabbed then
				table.insert(label, "GRAB")
			end
			award = table.freeze({
				featureId = active.featureId,
				label = table.concat(label, " · "),
				points = points,
			})
		end
		active = nil
	end

	if current and truthy(current.crashed) then
		active = nil
	end
	if active then
		table.freeze(active)
	end
	return table.freeze({ tracker = table.freeze({ active = active }), award = award })
end

return scoring
