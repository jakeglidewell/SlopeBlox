-- (Roblox only.) Points for the park: an air off a kicker or a hip, popped off the
-- end of a rail or a box ("POP OUT"), over a ball or off a wall's face, with the
-- spin, the flips and the grab in it, scored as it is landed; a flip off anything
-- else (a side hit's own points are game/scoring's); a rail or a box slid, scored
-- as they come off it: a 50-50 along it, a boardslide across it (shared/rider/tricks);
-- and a wall's face ridden ("WALLRIDE"), scored as they leave it.

local js = require(script.Parent.Parent.js)
local park = require(script.Parent.Parent.mountain.park)

local parkscore = {}

local max, min, abs = math.max, math.min, math.abs

parkscore.POINTS = table.freeze({
	kicker = 250, hip = 200, out = 80, ball = 100, wall = 120,
	-- A wall's face ridden at least `rode` seconds.
	wallride = 150, rode = 0.4,
	-- Each half turn of spin, each whole flip, a grab held `grabbed` seconds, and
	-- so much for each metre of air at the top (no more than `airMost`).
	halfTurn = 140, flip = 300, grab = 80, grabbed = 0.12, air = 15, airMost = 100,
	-- A slide: so much, and so much a metre, and more slid across; none shorter than `least` m.
	slide = 100, metre = 15, boardslide = 60, least = 3,
})
local P = parkscore.POINTS

function parkscore.create()
	return table.freeze({})
end

local LABELS = table.freeze({ out = "POP OUT" })

-- The ball a place is at, if any.
local function ballAt(across: number, downhill: number)
	for _, stood in park.between(downhill - 3, downhill + 3) do
		if stood.kind == "ball" and abs(across - stood.across) <= park.SIZES.ball.radius
			and abs(downhill - stood.at) <= park.SIZES.ball.radius + 1 then
			return stood
		end
	end
	return nil
end

local function flipName(flips: number): string
	local name = if flips > 0 then "FRONTFLIP" else "BACKFLIP"
	local count = abs(flips)
	return if count == 1 then name elseif count == 2 then "DOUBLE " .. name else tostring(count) .. "x " .. name
end

local function onDeck(state)
	return state.grounded and not state.crashed and park.deck(state.position.across, state.position.downhill) ~= nil
		and (state.surface == "rail" or state.surface == "ice")
end

-- One frame: `previous` and `current` the rider's state, `pose` the animator's.
-- Answers the tracker for the next, and the award, if one was earned.
function parkscore.step(tracker, previous, current, pose)
	local air, slide, wall = tracker.air, tracker.slide, tracker.wall
	local award = nil
	if not previous or not current then
		return { tracker = tracker }
	end
	local across, downhill = current.position.across, current.position.downhill

	-- Airs.
	if previous.grounded and not current.grounded and not current.crashed then
		local from = previous.position
		local jump = park.jumpAt(from.across, from.downhill, 4, 4)
		air = {
			kind = if jump then jump.kind
				elseif onDeck(previous) and current.popped then "out"
				elseif ballAt(from.across, from.downhill) then "ball"
				elseif park.wallAt(from.across, from.downhill) then "wall"
				else nil,
			takeoff = js.finiteOr(current.boardRotation, 0),
			turned = 0, peak = 0, grab = 0,
			-- (A hop onto a rail is the slide's, not an air.)
			hop = current.ontoDeck ~= nil,
		}
	end
	if air and not current.grounded then
		local seconds = max(0, min(0.1, js.finiteOr(current.elapsed, 0) - js.finiteOr(previous.elapsed, 0)))
		air = {
			kind = air.kind, takeoff = air.takeoff, hop = air.hop,
			turned = max(air.turned, abs(js.finiteOr(current.boardRotation, 0) - air.takeoff)),
			peak = max(air.peak, js.finiteOr(current.air, 0)),
			grab = air.grab + (if js.finiteOr(pose and pose.grab, 0) > 0.5 then seconds else 0),
		}
	end
	if air and current.grounded and not previous.grounded then
		local flips = if current.crashed then 0 else js.finiteOr(current.landedFlips, 0)
		if not current.crashed and not air.hop and (air.kind or flips ~= 0) then
			local label, points = {}, 0
			if air.kind then
				table.insert(label, LABELS[air.kind] or string.upper(air.kind))
				points += P[air.kind] + min(P.airMost, air.peak * P.air)
				local halfTurns = math.floor((air.turned + 0.32) / math.pi)
				if halfTurns > 0 then
					table.insert(label, tostring(halfTurns * 180))
					points += halfTurns * P.halfTurn
				end
			end
			if flips ~= 0 then
				table.insert(label, flipName(flips))
				points += abs(flips) * P.flip
			end
			if air.kind and air.grab >= P.grabbed then
				table.insert(label, "GRAB")
				points += P.grab
			end
			award = { label = table.concat(label, " · "), points = js.round(points) }
		end
		air = nil
	end

	-- Slides.
	if onDeck(current) then
		local stood = park.deck(across, downhill)
		if not slide or slide.id ~= stood.id then
			slide = { id = stood.id, kind = stood.kind, metres = 0, across = 0 }
		else
			slide = {
				id = slide.id, kind = slide.kind,
				metres = slide.metres + max(0, downhill - previous.position.downhill),
				across = max(slide.across, abs(js.finiteOr(current.slideTurn, 0))),
			}
		end
	elseif slide and (current.grounded or current.crashed or not onDeck(previous)) then
		if not current.crashed and slide.metres >= P.least then
			local boarded = slide.across > 1
			local points = P.slide + slide.metres * P.metre + (if boarded then P.boardslide else 0)
			award = {
				label = (if boarded then "BOARDSLIDE" else "50-50") .. " · " .. string.upper(slide.kind),
				points = js.round(points),
			}
		end
		slide = nil
	end
	-- Wallrides.
	local onWall = current.grounded and not current.crashed and park.wallAt(across, downhill)
	if onWall then
		local seconds = max(0, min(0.1, js.finiteOr(current.elapsed, 0) - js.finiteOr(previous.elapsed, 0)))
		wall = { id = onWall.id, seconds = (if wall and wall.id == onWall.id then wall.seconds else 0) + seconds }
	elseif wall then
		if not current.crashed and wall.seconds >= P.rode and not award then
			award = { label = "WALLRIDE", points = P.wallride }
		end
		wall = nil
	end
	if current.crashed then
		air, slide, wall = nil, nil, nil
	end
	return { tracker = table.freeze({ air = air, slide = slide, wall = wall }), award = award and table.freeze(award) }
end

return parkscore
