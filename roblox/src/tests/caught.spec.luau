-- A fall as a person takes it (shared/rider/tumble, with the avatar's own body): not
-- a rag let drop, but somebody who throws their hands out, goes down onto the snow,
-- slides on it with their board held up, and stops sat up or on their knees.

local expect = require(script.Parent.expect)
local falls = require(script.Parent.falls)

local function each(judge)
	for _, case in falls.cases() do
		judge(case.name, falls.seen(case), case)
	end
end

return {
	["going down, a rider throws their hands out at the snow ahead of them"] = function()
		each(function(name: string, seen)
			expect.truthy(seen.handsAt ~= nil, name .. ": a hand reaches the snow")
			expect.truthy(seen.headAt == nil or seen.handsAt < seen.headAt,
				string.format("%s: hands down %.2f s in, the head %.2f s", name, seen.handsAt or -1, seen.headAt or -1))
			-- (Landing sideways out of a spin there is no ahead: they are down at once.)
			if name ~= "landed sideways" then
				expect.truthy(seen.lead ~= nil and seen.lead > 0.1,
					string.format("%s: the hands are %.2f m out ahead of the shoulders as they touch", name, seen.lead or 0))
			end
			expect.truthy(seen.bumped < 1.5, string.format("%s: the head comes down at %.1f m/s", name, seen.bumped))
		end)
	end,

	["they go down onto the snow, and slide on it for as long as they are going"] = function()
		each(function(name: string, seen, case)
			expect.truthy(seen.downAt ~= nil and seen.downAt < 0.9,
				string.format("%s: on the snow %.2f s in", name, seen.downAt or -1))
			if name ~= "knocked down slowly" then
				expect.truthy(seen.slid > 0.3, string.format("%s: slid for %.2f s", name, seen.slid))
			end
			if name == "landed sideways" then
				expect.truthy(seen.slid > 1.2, string.format("%s: from that speed, slid for %.2f s", name, seen.slid))
			end
		end)
	end,

	["sliding fast, they hold their board up off the snow"] = function()
		local fast = 0
		each(function(name: string, seen)
			fast = math.max(fast, seen.fast)
			if seen.fast > 0.2 then
				expect.truthy(seen.boardUp > seen.fast * 0.7,
					string.format("%s: the board is clear of the snow for %.2f s of %.2f s sliding fast", name, seen.boardUp, seen.fast))
			end
		end)
		expect.truthy(fast > 0.5, "one of these falls is a fast one")
	end,

	["they do not flail, and they do not cartwheel"] = function()
		each(function(name: string, seen)
			-- (Against the hips: an arm thrown out at the snow, 5 m/s, and what the body's own
			-- going over adds to that.)
			expect.truthy(seen.flail < 8, string.format("%s: a hand or a foot goes %.1f m/s against the hips", name, seen.flail))
			expect.truthy(seen.turns < 0.75, string.format("%s: the trunk turns over %.2f times", name, seen.turns))
			-- (Going down onto their back from upright is a quarter turn: in a quarter of a
			-- second, from the hardest landing here, and never faster.)
			expect.truthy(seen.spin < 1.1, string.format("%s: the trunk turns at %.2f turns a second", name, seen.spin))
		end)
	end,

	["they stop sat up or on their knees, their board across the hill below them: not in a heap"] = function()
		each(function(name: string, seen)
			local rest = seen.rest
			expect.truthy(rest ~= nil, name .. ": they stop")
			if not rest then
				return
			end
			expect.truthy(rest.head > 0.75, string.format("%s: the head is %.2f m up", name, rest.head))
			-- (Sat they are on the snow, and on their knees a thigh's length off it.)
			expect.truthy(rest.hips < 0.85, string.format("%s: the hips are %.2f m up", name, rest.hips))
			expect.truthy(rest.below > 0.15, string.format("%s: the board is %.2f m down the hill of the hips", name, rest.below))
			expect.truthy(rest.along < 0.5, string.format("%s: the board points %.2f of the way down the hill", name, rest.along))
			-- (All but still: nothing about them going faster than a shuffle.)
			expect.truthy(rest.settled < 0.08,
				string.format("%s: still moving (%.2f m in a fifth of a second) as they begin to get up", name, rest.settled))
		end)
	end,
}
