-- Keeps one part of a frame going wrong from stopping the rest of it, and the
-- game from stopping for good.

local guard = {}

-- How many frames in a row the ride may fail before it is given up.
guard.LIMIT = 5

-- A part of the frame the game can go on without (the snow thrown, the sounds,
-- the other riders). It is run until it fails; then that is said once,
-- `options.failed` is called to clear up after it, and it is left out.
-- The function this gives passes on what it is given and answers whether the part ran.
function guard.part(name: string, run: (...any) -> (), options: { say: ((string) -> ())?, failed: (() -> ())? }?)
	local say = (options and options.say) or warn
	local out = false
	return function(...): boolean
		if out then
			return false
		end
		local fine, problem = pcall(run, ...)
		if not fine then
			out = true
			say("SlopeBlox: " .. name .. " stopped: " .. tostring(problem))
			if options and options.failed then
				pcall(options.failed)
			end
		end
		return fine
	end
end

-- The part it cannot go on without (the ride itself). When it fails, `recover`
-- puts things back to a known start and it is tried again the next frame; only
-- after `options.limit` failures in a row, or if `recover` fails too, is it given up.
function guard.core(run: (...any) -> (), recover: () -> (), options: { say: ((string) -> ())?, limit: number? }?)
	local say = (options and options.say) or warn
	local limit = (options and options.limit) or guard.LIMIT
	local failures = 0
	local given = false
	return function(...): boolean
		if given then
			return false
		end
		local fine, problem = pcall(run, ...)
		if fine then
			failures = 0
			return true
		end
		failures += 1
		if failures >= limit or not pcall(recover) then
			given = true
			say("SlopeBlox stopped: " .. tostring(problem))
		elseif failures == 1 then
			say("SlopeBlox: a frame failed, back to the top: " .. tostring(problem))
		end
		return false
	end
end

return guard
