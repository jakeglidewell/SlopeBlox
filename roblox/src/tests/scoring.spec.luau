local expect = require(script.Parent.expect)
local fixtures = require(script.Parent.fixtures)
local shared = script.Parent.Parent.SlopeBlox
local scoring = require(shared.game.scoring)

-- A rider leaving the first side hit (lip at 90 m, 20 m left of centre) and coming down.
local function onSnow(downhill: number, elapsed: number)
	return { grounded = true, air = 0, position = { across = -20, downhill = downhill }, boardRotation = 0,
		elapsed = elapsed }
end
local function inAir(downhill: number, elapsed: number, air: number, boardRotation: number?)
	return { grounded = false, air = air, position = { across = -20, downhill = downhill },
		boardRotation = boardRotation or 0, elapsed = elapsed }
end

local function fly(states, pose)
	local tracker = scoring.createAirScoreTracker()
	local award
	for index = 2, #states do
		local result = scoring.stepAirScore(tracker, states[index - 1], states[index], pose)
		tracker = result.tracker
		award = result.award or award
	end
	return award, tracker
end

return {
	["every recorded frame of each air scores the same"] = function()
		local count = fixtures.replay("stepAirScore", function(args)
			return scoring.stepAirScore(args[1], args[2], args[3], args[4])
		end)
		expect.truthy(count >= 100, "frames replayed")
	end,

	["a side hit landed clean scores 150 plus 15 a metre of air"] = function()
		local award = fly({ onSnow(89, 0), inAir(90, 0.05, 0.5), inAir(94, 0.3, 1), onSnow(100, 0.6) }, {})
		expect.deepNear(award, { featureId = 0, label = "SIDE HIT", points = 165 }, 0)
	end,

	["a half turn and a held grab are named in the label and paid for"] = function()
		local award = fly({ onSnow(89, 0), inAir(90, 0.05, 0.5), inAir(92, 0.15, 1, 1.6), inAir(94, 0.25, 1, 3.1),
			inAir(96, 0.35, 0.6, 3.1), onSnow(100, 0.6) }, { grab = 1 })
		expect.equal(award.label, "SIDE HIT · 180° · GRAB")
		expect.equal(award.points, 150 + 140 + 80 + 15)
	end,

	["a pop away from a side hit, a low hop and a crashed landing score nothing"] = function()
		local away = { onSnow(40, 0), inAir(41, 0.05, 1), onSnow(50, 0.6) }
		for _, state in away do
			state.position.across = 0
		end
		expect.equal(fly(away, {}), nil, "away from the hit")
		expect.equal(fly({ onSnow(89, 0), inAir(90, 0.05, 0.3), onSnow(100, 0.6) }, {}), nil, "a low hop")
		local down = onSnow(100, 0.6)
		down.crashed = true
		local award, tracker = fly({ onSnow(89, 0), inAir(90, 0.05, 1), down }, {})
		expect.equal(award, nil, "a crashed landing")
		expect.equal(tracker.active, nil)
	end,

	["a new tracker follows nothing, and results cannot be written to"] = function()
		local tracker = scoring.createAirScoreTracker()
		expect.equal(tracker.active, nil)
		local result = scoring.stepAirScore(tracker, onSnow(89, 0), inAir(90, 0.05, 0.5), {})
		expect.equal(result.tracker.active.featureId, 0)
		expect.equal(pcall(function()
			(result :: any).award = 1
		end), false, "the result")
		expect.equal(pcall(function()
			(result.tracker :: any).active = nil
		end), false, "the tracker")
	end,
}
