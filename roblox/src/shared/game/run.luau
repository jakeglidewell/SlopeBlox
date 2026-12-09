-- A run's bookkeeping: its phase, distance, score and bests. New code for Roblox;
-- the browser keeps this inside the DOM-bound setupGameLoop in
-- src/game-loop/index.js (startRun, updateRunning, endRun, updateFalling), and the
-- arithmetic here is that code's, without the obstacles.

local js = require(script.Parent.Parent.js)
local loop = require(script.Parent.Parent.rider.loop)
local scoring = require(script.Parent.scoring)
local parkscore = require(script.Parent.parkscore)
local park = require(script.Parent.Parent.mountain.park)

local run = {}

-- Seconds between riding off the course and the result.
local FALL_SECONDS = 1.35
-- Seconds a trick's label stays up.
local NOTICE_SECONDS = 1.9
-- The longest frame the bookkeeping will count, in seconds.
local MAX_FRAME = 0.05

local function fresh(phase: string, best: number, bestScore: number)
	return table.freeze({
		phase = phase,
		distance = 0,
		trickPoints = 0,
		score = 0,
		best = best,
		bestScore = bestScore,
		finalDistance = 0,
		speed = 0,
		trickNotice = nil,
		trickNoticeTimer = 0,
		fallTimer = 0,
		lastDownhill = 0,
		tracker = scoring.createAirScoreTracker(),
		-- (Roblox only: the park's points, game/parkscore, while a park stands.)
		parkTracker = parkscore.create(),
		previousRider = nil,
	})
end

-- Waiting at the top. `phase` is "idle", "running", "falling" or "crashed".
function run.create(best: number?, bestScore: number?)
	return fresh("idle", best or 0, bestScore or 0)
end

-- Drop in: everything back to zero but the bests.
function run.start(state)
	return fresh("running", state.best, state.bestScore)
end

-- One frame. `riderState` is the rider after this frame's riding, `pose` the
-- animated pose shown for it (its grab scores). Leaving the course ends the run:
-- "falling" at once, "crashed" FALL_SECONDS later. A rider's own crash does not.
function run.step(state, riderState, pose, deltaSeconds: number)
	local delta = js.clamp(js.finiteOr(deltaSeconds, 0), 0, MAX_FRAME)
	if state.phase == "falling" then
		local falling = table.clone(state)
		falling.fallTimer = state.fallTimer - delta
		if falling.fallTimer <= 0 then
			falling.phase = "crashed"
		end
		return table.freeze(falling)
	elseif state.phase ~= "running" then
		return state
	end

	local running = table.clone(state)
	local courseSpeed = loop.courseSpeedForRider(riderState)
	local downhill = if js.isFinite(riderState.position.downhill)
		then riderState.position.downhill
		else state.lastDownhill
	local progress = math.max(0, downhill - state.lastDownhill)
	running.lastDownhill = downhill

	if loop.riderOutsideCourse(riderState) then
		running.finalDistance = state.distance
		running.best = math.max(state.best, math.floor(state.distance))
		running.bestScore = math.max(state.bestScore, state.score)
		running.phase = "falling"
		running.fallTimer = FALL_SECONDS
		return table.freeze(running)
	end

	running.speed = riderState.speed
	running.distance = state.distance + math.max(progress, courseSpeed * delta)
	running.trickNoticeTimer = math.max(0, state.trickNoticeTimer - delta)
	if running.trickNoticeTimer <= 0 then
		running.trickNotice = nil
	end

	local scored = scoring.stepAirScore(state.tracker, state.previousRider or riderState, riderState, pose)
	running.tracker = scored.tracker
	local award = scored.award
	if park.installed() then
		local parked = parkscore.step(state.parkTracker or parkscore.create(), state.previousRider or riderState,
			riderState, pose)
		running.parkTracker = parked.tracker
		if parked.award and award then
			-- (A flip off a side hit: one notice, both scores.)
			award = table.freeze({ featureId = award.featureId, label = award.label .. " · " .. parked.award.label,
				points = award.points + parked.award.points })
		elseif parked.award then
			award = parked.award
		end
	end
	running.previousRider = riderState
	if award then
		running.trickPoints = state.trickPoints + award.points
		running.trickNotice = award
		running.trickNoticeTimer = NOTICE_SECONDS
	end
	running.score = math.floor(running.distance) + running.trickPoints
	running.bestScore = math.max(state.bestScore, running.score)
	return table.freeze(running)
end

return run
