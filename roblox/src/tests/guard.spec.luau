-- One part of a frame going wrong is kept from stopping the rest, and the game
-- from stopping for good.

local expect = require(script.Parent.expect)
local client = script.Parent.Parent.SlopeBloxClient
local guard = require(client.guard)

return {
	["a part the game can go on without is left out once it fails, and that is said once"] = function()
		local calls, said = 0, {}
		local failing = false
		local part = guard.part("the snow", function(amount: number)
			calls += amount
			if failing then
				error("no snow today")
			end
		end, { say = function(message)
			table.insert(said, message)
		end })
		expect.equal(part(2), true)
		expect.equal(calls, 2, "what it is given is passed on")
		failing = true
		expect.equal(part(1), false)
		failing = false
		expect.equal(part(1), false)
		expect.equal(part(1), false)
		expect.equal(calls, 3, "not called again after it failed")
		expect.equal(#said, 1)
		expect.truthy(string.find(said[1], "the snow", 1, true) and string.find(said[1], "no snow today", 1, true), said[1])
	end,

	["when a part is left out, whoever asked is told, to clear up after it"] = function()
		local cleared = 0
		local part = guard.part("the others", function()
			error("gone wrong")
		end, { say = function() end, failed = function()
			cleared += 1
		end })
		part()
		part()
		expect.equal(cleared, 1)
	end,

	["when the ride itself fails it is put back to its start and carries on the next frame"] = function()
		local frames, starts, said = 0, 0, {}
		local failing = false
		local core = guard.core(function()
			if failing then
				error("the ride went wrong")
			end
			frames += 1
		end, function()
			starts += 1
		end, { say = function(message)
			table.insert(said, message)
		end })
		expect.equal(core(), true)
		failing = true
		expect.equal(core(), false)
		expect.equal(starts, 1, "put back to the start")
		failing = false
		expect.equal(core(), true)
		expect.equal(core(), true)
		expect.equal(frames, 3, "and going again")
		expect.equal(#said, 1)
	end,

	["a ride that fails frame after frame is given up; one good frame between and it is not"] = function()
		local starts, said = 0, {}
		local failing = true
		local core = guard.core(function()
			if failing then
				error("still wrong")
			end
		end, function()
			starts += 1
		end, { limit = 3, say = function(message)
			table.insert(said, message)
		end })
		core()
		core()
		failing = false
		expect.equal(core(), true, "a good frame")
		failing = true
		core()
		core()
		expect.equal(starts, 4, "put back each time so far")
		core()
		failing = false
		expect.equal(core(), false, "three in a row: given up, and not tried again")
		expect.equal(starts, 4)
		expect.truthy(string.find(said[#said], "stopped", 1, true), said[#said])
	end,

	["if putting the ride back fails too, it is given up"] = function()
		local core = guard.core(function()
			error("wrong")
		end, function()
			error("and no way back")
		end, { say = function() end })
		expect.equal(core(), false)
		local tried = 0
		local again = guard.core(function()
			tried += 1
			error("wrong")
		end, function()
			error("no way back")
		end, { say = function() end })
		again()
		again()
		expect.equal(tried, 1)
	end,
}
