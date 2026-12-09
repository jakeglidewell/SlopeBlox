-- A run's bookkeeping is new code for Roblox (the browser keeps it inside its DOM
-- loop), so it is held by its own tests, not by recordings.

local expect = require(script.Parent.expect)
local shared = script.Parent.Parent.SlopeBlox
local run = require(shared.game.run)
local physics = require(shared.rider.physics)

local FRAME = 1 / 60

local function riderAt(downhill: number, overrides: any?)
	local start = { speed = 16, position = { across = 0, downhill = downhill } }
	for key, value in overrides or {} do
		start[key] = value
	end
	return physics.createRiderState(start)
end

-- A running run stepped through riders at each of `places` metres downhill.
local function ridden(places: { number }, from: any?)
	local state = run.start(from or run.create())
	for _, downhill in places do
		state = run.step(state, riderAt(downhill), {}, FRAME)
	end
	return state
end

-- Off the first side hit (lip at 90 m, 20 m left of centre) and down again, clean.
local function sideHit(state)
	local function at(downhill: number, air: number, elapsed: number)
		return riderAt(downhill, { position = { across = -20, downhill = downhill }, air = air,
			grounded = air <= 0, elapsed = elapsed })
	end
	for _, rider in { at(89, 0, 0), at(90, 0.5, 0.1), at(94, 1, 0.3), at(100, 0, 0.6) } do
		state = run.step(state, rider, {}, FRAME)
	end
	return state
end

local function fallen(state)
	state = run.step(state, riderAt(state.distance, { position = { across = 24.5, downhill = state.distance } }), {}, FRAME)
	return state
end

return {
	["a new run waits at the top with nothing scored"] = function()
		expect.deepNear(run.create(), { phase = "idle", distance = 0, trickPoints = 0, score = 0, best = 0,
			bestScore = 0, finalDistance = 0, speed = 0, trickNoticeTimer = 0, fallTimer = 0, lastDownhill = 0,
			tracker = {}, parkTracker = {} }, 0)
	end,

	["a run that is not on does not move"] = function()
		local idle = run.create()
		expect.equal(run.step(idle, riderAt(50), {}, FRAME), idle)
	end,

	["distance grows by how far the rider went down the hill"] = function()
		local state = ridden({ 5, 12.5 })
		expect.equal(state.phase, "running")
		expect.near(state.distance, 12.5, 1e-12)
		expect.equal(state.speed, 16)
	end,

	["a rider who has not moved still passes at the course's speed"] = function()
		local state = ridden({ 5, 5 })
		expect.near(state.distance, 5 + 16 * FRAME, 1e-12)
	end,

	["the score is the whole metres ridden plus trick points"] = function()
		local state = sideHit(ridden({ 12.7 }))
		expect.equal(state.trickPoints, 165)
		expect.equal(state.score, math.floor(state.distance) + 165)
		expect.equal(state.score, 100 + 165)
	end,

	["a landed side hit shows its label for 1.9 seconds"] = function()
		local state = sideHit(run.start(run.create()))
		expect.equal(state.trickNotice.label, "SIDE HIT")
		expect.equal(state.trickNotice.points, 165)
		expect.equal(state.trickNoticeTimer, 1.9)
		for _ = 1, 37 do
			state = run.step(state, riderAt(100), {}, 0.05)
		end
		expect.truthy(state.trickNotice ~= nil, "still shown at 1.85 s")
		state = run.step(run.step(state, riderAt(100), {}, 0.05), riderAt(100), {}, 0.05)
		expect.equal(state.trickNotice, nil)
		expect.equal(state.trickNoticeTimer, 0)
	end,

	["leaving the course ends the run: falling at once, crashed 1.35 seconds later"] = function()
		local state = fallen(ridden({ 40 }))
		expect.equal(state.phase, "falling")
		expect.equal(state.finalDistance, 40)
		expect.equal(state.best, 40)
		for _ = 1, 26 do
			state = run.step(state, riderAt(40), {}, 0.05)
		end
		expect.equal(state.phase, "falling", "at 1.3 s")
		state = run.step(state, riderAt(40), {}, 0.05)
		expect.equal(state.phase, "crashed", "at 1.35 s")
		expect.equal(run.step(state, riderAt(90), {}, 0.05), state, "a finished run does not move")
		expect.equal(state.distance, 40)
	end,

	["the frame a rider leaves the course adds no distance"] = function()
		local state = run.step(ridden({ 40 }), riderAt(47, { position = { across = -24.5, downhill = 47 } }), {}, FRAME)
		expect.equal(state.phase, "falling")
		expect.equal(state.distance, 40)
	end,

	["a rider's own crash does not end the run: they get up and ride on"] = function()
		local state = run.step(ridden({ 30 }), riderAt(31, { crashed = true, crashTimer = 1.5 }), {}, FRAME)
		expect.equal(state.phase, "running")
		expect.near(state.distance, 31, 1e-12)
	end,

	["starting again zeroes the run and keeps both bests"] = function()
		local first = fallen(sideHit(run.start(run.create())))
		expect.equal(first.best, 100)
		expect.equal(first.bestScore, 265)
		local again = run.start(first)
		expect.deepNear(again, { phase = "running", distance = 0, trickPoints = 0, score = 0, best = 100,
			bestScore = 265, finalDistance = 0, speed = 0, trickNoticeTimer = 0, fallTimer = 0, lastDownhill = 0,
			tracker = {}, parkTracker = {} }, 0)
	end,

	["best and bestScore only rise"] = function()
		local first = fallen(sideHit(run.start(run.create())))
		local shorter = fallen(ridden({ 20 }, first))
		expect.equal(shorter.finalDistance, 20)
		expect.equal(shorter.best, 100)
		expect.equal(shorter.bestScore, 265)
		local longer = fallen(ridden({ 150.9 }, shorter))
		expect.equal(longer.best, 150, "whole metres")
		expect.equal(longer.bestScore, 265, "150 points is not a better score")
	end,

	["the best score rises during the run as the score passes it"] = function()
		local state = ridden({ 30.2 })
		expect.equal(state.bestScore, 30)
		expect.equal(state.best, 0, "the best distance is only set when the run ends")
	end,

	["a frame longer than a twentieth of a second counts as a twentieth"] = function()
		local state = run.step(ridden({ 5 }), riderAt(5), {}, 3)
		expect.near(state.distance, 5 + 16 * 0.05, 1e-12)
	end,

	["run states cannot be written to"] = function()
		local state = run.start(run.create())
		expect.equal(pcall(function()
			(state :: any).score = 9000
		end), false)
	end,
}
