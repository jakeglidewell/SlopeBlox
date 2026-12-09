-- Getting up as a person does it (shared/rider/getup, with the avatar's own body):
-- the board stays put (drawn in under them, if they sat with their legs out), they get
-- their weight over it, and only then stand. Not floated back into place. Then they
-- hop it round to point down the hill, and hop off (shared/rider/fall).

local expect = require(script.Parent.expect)
local falls = require(script.Parent.falls)

-- The falls a rider gets up from, with how they lay and each frame of getting up.
local function each(judge)
	for _, case in falls.cases() do
		local seen = falls.seen(case)
		if case.phase == "running" then
			expect.truthy(seen.rose ~= nil and seen.rest ~= nil and #seen.up > 30 and #seen.off > 30, case.name .. ": they get up")
			if seen.rest and #seen.up > 30 and #seen.off > 30 then
				judge(case.name, seen.rest, seen.up, seen.off)
			end
		end
	end
end

-- Hips this near the snow (m, their middle) are sat on it.
local SAT = 0.4

-- The difference between two turns, the short way round.
local function turned(a: number, b: number): number
	return math.abs((a - b + math.pi) % (2 * math.pi) - math.pi)
end

return {
	["getting up, the board is drawn in under them and stays there: it is not carried off, and they are not carried to it"] = function()
		each(function(name: string, rest, up)
			-- Until they are over it, it only comes toward them (sat with their legs
			-- out, they draw it in); from then on it stays where it is.
			local nearest = math.huge
			local over = nil
			for _, now in up do
				local far = math.sqrt((now.board.x - rest.board.x) ^ 2 + (now.board.z - rest.board.z) ^ 2)
				if not over then
					expect.truthy(far < 0.4, string.format("%s: %.2f of the way up the board is %.2f m from where it lay", name, now.rising, far))
					expect.truthy(now.weight < nearest + 0.06,
						string.format("%s: %.2f of the way up the board is %.2f m from their hips, after %.2f m", name, now.rising, now.weight, nearest))
					nearest = math.min(nearest, now.weight)
					if now.weight < 0.3 then
						over = now.board
					end
				else
					local moved = math.sqrt((now.board.x - over.x) ^ 2 + (now.board.z - over.z) ^ 2)
					-- (Let down off its edge and turned under them, it stays within its own width.)
					expect.truthy(moved < 0.15, string.format("%s: %.2f of the way up, over the board, it has moved %.2f m", name, now.rising, moved))
				end
			end
			expect.truthy(over ~= nil, name .. ": they get over it")
		end)
	end,

	["they get their weight over the board before they stand, and do not glide onto it"] = function()
		each(function(name: string, rest, up)
			local standing = up[#up].hips
			local high = rest.hips + (standing - rest.hips) * 0.6
			for _, now in up do
				if now.hips > high then
					expect.truthy(now.weight < 0.3, string.format("%s: %.2f of the way up the hips are at %.2f m and %.2f m off the board",
						name, now.rising, now.hips, now.weight))
					break
				end
			end
		end)
	end,

	["they are not left held up by nothing: off the snow with their weight not yet over the board only for the moment of a push"] = function()
		each(function(name: string, _rest, up)
			local loose, last = 0, nil
			-- (As near over it as they are once they stand, if that is not so near: the
			-- skeleton stands a rider who is crouching and turning as it stands them.)
			local over = math.max(0.25, up[#up].centre + 0.1)
			for _, now in up do
				-- Sat on the snow, or on a hand or a knee, or the middle of their weight
				-- within the board's own width of its middle.
				local held = now.hips < SAT or now.hands < 0.08 or now.knees < 0.08 or now.centre < over
				if held then
					loose, last = 0, nil
				else
					loose += falls.FRAME
					local told = string.format("%s: %.2f of the way up, %.2f s off the snow: hips %.2f m up, their weight %.2f m off the board",
						name, now.rising, loose, now.hips, now.centre)
					expect.truthy(loose < 0.45, told)
					-- And coming over the board all the while.
					expect.truthy(last == nil or now.centre < last + 0.005, told .. ", from " .. tostring(last))
					last = now.centre
				end
			end
		end)
	end,

	["getting up, the board lies as it lay: it comes round only in the air of the hop that turns it, and then points down the hill"] = function()
		each(function(name: string, rest, up, off)
			for _, now in up do
				expect.truthy(turned(now.yaw, rest.yaw) < 0.2,
					string.format("%s: %.2f of the way up the board has turned %.2f", name, now.rising, turned(now.yaw, rest.yaw)))
			end
			local turning = false
			for _, now in off do
				if now.turned <= 0 then
					expect.truthy(turned(now.yaw, rest.yaw) < 0.2,
						string.format("%s: sunk to spring, the board has turned %.2f already", name, turned(now.yaw, rest.yaw)))
				elseif now.turned > 0.1 and now.turned < 1 then
					turning = true
					-- (Its lowest corner, over the snow.)
					expect.truthy(now.low > 0.02, string.format("%s: %.2f of the way round the board is %.2f m off the snow", name, now.turned, now.low))
				elseif now.turned >= 1 then
					expect.truthy(turned(now.yaw, 0) < 0.15 or turned(now.yaw, math.pi) < 0.15,
						string.format("%s: round, the board points %.2f", name, now.yaw))
				end
			end
			expect.truthy(turning, name .. ": it came round")
		end)
	end,

	["they hop three times as the rules have them: off the snow and back onto it each time, and further down the hill"] = function()
		each(function(name: string, _rest, _up, off)
			local hops, flying, highest, fastest = 0, false, 0, 0
			local sank, long, tucked = 0, 0, 0
			for index, now in off do
				-- (Over how fast they are going down the hill.)
				fastest = math.max(fastest, now.speed - now.pace)
				if now.lift > 0 and not flying then
					flying, highest = true, 0
					hops += 1
					-- Their legs do it, in every hop: folded to spring and out straight
					-- as the board leaves, then the board tucked up under them.
					long, tucked = now.legs, now.legs
					local short = long
					for back = math.max(1, index - 14), index - 1 do
						short = math.min(short, off[back].legs)
					end
					expect.truthy(long - short > 0.1,
						string.format("%s: hop %d, their legs straighten %.2f m to spring it", name, hops, long - short))
					-- (Into the first they come up off the snow already low: it is from the
					-- landing of each hop that they sink to spring the next.)
					if hops > 1 then
						expect.truthy(sank > 0.08, string.format("%s: hop %d, their hips sank %.2f m to spring", name, hops, sank))
					end
				elseif now.lift <= 0 and flying then
					flying = false
					expect.truthy(long - tucked > 0.08,
						string.format("%s: hop %d, the board is tucked up %.2f m under them", name, hops, long - tucked))
					expect.truthy(highest > 0.12, string.format("%s: hop %d, the board went %.2f m off the snow", name, hops, highest))
					sank = 0
				end
				if flying then
					tucked = math.min(tucked, now.legs)
					highest = math.max(highest, now.low)
				else
					-- (On the snow the board is on it, or in the powder: not held up over it.)
					expect.truthy(now.low < 0.08, string.format("%s: on the snow the board is %.2f m over it", name, now.low))
					local before = off[math.max(1, index - 12)]
					sank = math.max(sank, before.hips - now.hips)
				end
				expect.truthy(now.hips > 0.55, string.format("%s: hopping, the hips are %.2f m up", name, now.hips))
			end
			expect.equal(hops, 3, name .. ": hops")
			-- (The head and hands of a rider straightening to spring are the fastest
			-- things in it: 7.3 m/s for one who gets up crouched, less for the rest.
			-- Thrown straight from a crouch and back it was 19; with the stance
			-- opening and closing as the board came round, 11.)
			expect.truthy(fastest < 8, string.format("%s: a joint goes %.1f m/s faster than they do", name, fastest))
			local first, last = off[1], off[#off]
			local gone = first.board.z - last.board.z
			expect.truthy(gone > 2 and gone < 6, string.format("%s: they end %.2f m down the hill of where they got up", name, gone))
			expect.truthy(math.abs(last.board.x - first.board.x) < 0.5, name .. ": straight down it")
			expect.truthy(last.weight < 0.3, string.format("%s: and over their board: %.2f m off it", name, last.weight))
		end)
	end,

	["nothing whips or drops on the way up"] = function()
		each(function(name: string, _rest, up)
			local fastest, highest = 0, -math.huge
			-- (However they ride away: crouched, if that is how.)
			local standing = up[#up].hips
			for _, now in up do
				fastest = math.max(fastest, now.speed)
				-- (The head dips as they lean out over the board; the hips only come up.)
				expect.truthy(now.hips > math.min(highest, standing) - 0.08,
					string.format("%s: %.2f of the way up the hips have dropped from %.2f to %.2f m", name, now.rising, highest, now.hips))
				highest = math.max(highest, now.hips)
			end
			-- (A hand brought briskly from the snow to a knee is the fastest thing in it:
			-- 3.5 to 4.5 m/s in these falls, by how they happen to lie.)
			expect.truthy(fastest < 5, string.format("%s: a joint goes %.1f m/s", name, fastest))
		end)
	end,
}
