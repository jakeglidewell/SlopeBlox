-- The other riders on the mountain, as this device shows them. Each is posed here
-- by the same animator and skeleton as the player's own rider, from the state
-- their packets carry, and placed a tenth of a second in the past: packets come
-- twenty a second, so there are nearly always two to move smoothly between.

local rules = require(script.Parent.rules)
local animation = require(rules.rider.animation)
local fall = require(rules.rider.fall)
local tricks = require(rules.rider.tricks)
local skeleton = require(rules.rider.skeleton)
local transitions = require(rules.rider.transitions)
local tumble = require(rules.rider.tumble)

local remote = {}

-- How far in the past riders are shown, in seconds.
remote.DELAY = 0.1
-- How far up or down the hill from the player a rider is still drawn, in metres.
remote.REACH = 250
-- How long a rider may say nothing before they are taken away, in seconds. (One
-- waiting at the top still sends four packets a second.)
remote.SILENT = 3
-- How long before a figure that could not be built is asked for again, in seconds.
remote.RETRY = 5
-- How long past their last packet a rider carries on as they were going.
local COAST = 0.2
-- Two packets further apart than this are not ridden between: the rider started again.
local LEAP = 25
-- The packets kept from each rider: enough to reach back past the delay.
local KEPT = 8

local function mix(from: number, to: number, share: number): number
	return from + (to - from) * share
end

-- `deps.origin` is the scene's middle; `deps.build(userId)` makes a rider's figure,
-- `{ apply(frame, pose, originMetres), hide(), destroy() }`, and may take its time.
-- `deps.known(userId)` says whether that player is on the server (everyone, if it
-- is not given); `deps.warn` is told what goes wrong, once for each rider.
function remote.create(deps: { origin: any, build: (userId: number) -> any, known: ((userId: number) -> boolean)?,
	warn: ((message: string) -> ())? })
	local riders: { [number]: any } = {}
	local say = deps.warn or warn
	local self = {}

	-- Out of the scene, to be brought back by the next pose it is shown.
	local function putBy(rider)
		rider.wanted = false
		rider.left = nil
		if rider.figure and not rider.hidden then
			rider.hidden = true
			rider.figure.hide()
		end
	end

	local function unbuild(rider)
		rider.wanted = false
		if rider.figure then
			local figure = rider.figure
			rider.figure = nil
			figure.destroy()
		end
	end

	-- A packet from a rider, decoded (nil is ignored), and when it came.
	function self.receive(userId: number, decoded, now: number)
		if not decoded or (deps.known and not deps.known(userId)) then
			return
		end
		local rider = riders[userId]
		if not rider then
			rider = { sequence = -math.huge, animator = animation.createRiderAnimator(), eased = transitions.create(),
				bones = skeleton.create(), body = tumble.create(), packets = {}, heard = now, wanted = false,
				building = false, hidden = false, retryAt = -math.huge }
			riders[userId] = rider
		end
		if decoded.sequence <= rider.sequence then
			return
		end
		rider.sequence = decoded.sequence
		rider.heard = now
		local packets = rider.packets
		local last = packets[#packets]
		if last then
			local place, was = decoded.state.position, last.told.state.position
			if math.abs(place.downhill - was.downhill) > LEAP or math.abs(place.across - was.across) > LEAP then
				table.clear(packets)
			end
		end
		table.insert(packets, { told = decoded, at = now })
		if #packets > KEPT then
			table.remove(packets, 1)
		end
	end

	-- Where a rider is shown at `now`: across, down the hill and off the snow, and
	-- the packet they are posed from.
	-- (A flip between two packets: told 0 once they are down, it is brought to the
	-- whole turn they landed on, not turned back.)
	local function flipBetween(from, to, share: number): number
		local before = from.flip or 0
		local after = if (to.flip or 0) == 0 and before ~= 0
			then math.round(before / (2 * math.pi)) * 2 * math.pi
			else to.flip or 0
		return mix(before, after, math.clamp(share, 0, 1))
	end

	local function shownAt(rider, now: number): (number, number, number, any, number, number)
		local packets = rider.packets
		local when = now - remote.DELAY
		local newest = packets[#packets]
		local older = packets[#packets - 1]
		if not older or when <= packets[1].at then
			local first = if older then packets[1] else newest
			return first.told.state.position.across, first.told.state.position.downhill, first.told.state.air, first.told,
				first.told.state.flip or 0, first.told.state.slideTurn or 0
		end
		if when >= newest.at then
			-- Nothing newer has come: on as they were going, for a moment.
			local from, to = older.told.state, newest.told.state
			local span = newest.at - older.at
			local share = if span > 0 then 1 + math.min(when - newest.at, COAST) / span else 1
			return mix(from.position.across, to.position.across, share),
				mix(from.position.downhill, to.position.downhill, share), to.air, newest.told,
				to.flip or 0, to.slideTurn or 0
		end
		-- Between the two packets either side of that moment.
		local index = #packets - 1
		while packets[index].at > when do
			index -= 1
		end
		local before, after = packets[index], packets[index + 1]
		local from, to = before.told.state, after.told.state
		local share = (when - before.at) / (after.at - before.at)
		return mix(from.position.across, to.position.across, share),
			mix(from.position.downhill, to.position.downhill, share),
			math.max(0, mix(from.air, to.air, share)), after.told,
			flipBetween(from, to, share), mix(from.slideTurn or 0, to.slideTurn or 0, share)
	end

	local function build(userId: number, rider, now: number)
		rider.building = true
		task.spawn(function()
			local built, figure = pcall(deps.build, userId)
			rider.building = false
			if not built then
				rider.retryAt = now + remote.RETRY
				if not rider.warned then
					rider.warned = true
					say("SlopeBlox: rider " .. userId .. " could not be built: " .. tostring(figure))
				end
			elseif riders[userId] == rider and not rider.figure and not rider.broken then
				rider.figure = figure
				rider.hidden = false
				rider.body.fit(figure.body)
				if not rider.wanted then
					putBy(rider)
				end
			else
				figure.destroy()
			end
		end)
	end

	local function pose(rider, across: number, along: number, air: number, told, deltaSeconds: number, now: number,
		flip: number?, slideTurn: number?)
		local state = table.clone(told.state)
		state.position = { across = across, downhill = along }
		state.air = air
		state.flip = flip or 0
		state.slideTurn = slideTurn or 0
		-- A rider who is down is a body let go, as the player's own is (client/ride):
		-- worked out here from where they are said to be, so each device sees its own
		-- tumble, ending where and when theirs does.
		local down = state.crashed == true
		local riding = if down then state else tricks.shown(state)
		if down then
			local left = state.crashTimer
			-- What is left of a fall is told twenty times a second. Lying where they
			-- stopped in a run still going it only runs down, so once it has been told
			-- it is counted here: they get up smoothly, and go on getting up if they are
			-- not heard from for a moment. (A rider whose run is over stays down, as told.)
			if rider.left and fall.resting(state) and told.phase == "running" then
				left = math.max(0, rider.left - deltaSeconds)
			end
			rider.left = left
			state.crashTimer = left
			riding = fall.upright(state, rider.body.lies())
		else
			rider.left = nil
		end
		local posed = rider.animator.step(riding, if down then fall.HANDS_OFF else told.input, deltaSeconds)
		local ground, normal, plane, real = skeleton.footing(riding, posed)
		if down then
			-- (Hopping the board round and hopping off, they are off the snow.)
			ground, plane = fall.lifted(state, ground, plane)
		end
		-- The bones go by time passing here: a rider's own clock is only told twenty
		-- times a second, and what settles in the bones (a hand to the snow, the head
		-- to where it looks) settles every frame.
		local timed = table.clone(riding)
		timed.elapsed = now
		-- (Brought on at the game's own pace, as the player's own rider is.)
		local eased = rider.eased.step(riding, posed, deltaSeconds)
		if down then
			eased = fall.sprung(state, eased)
		end
		local stood = rider.bones.update(timed, eased, ground, normal, plane, real)
		rider.figure.apply(rider.body.frame(state, tricks.flipped(stood, state), deltaSeconds), posed, deps.origin.metres())
		rider.hidden = false
	end

	-- Draw every rider near `downhill` (the player's own place) as they are at `now`.
	function self.update(now: number, deltaSeconds: number, downhill: number)
		for userId, rider in riders do
			if now - rider.heard > remote.SILENT then
				-- Their device has gone quiet (in a pocket, or off the network).
				self.remove(userId)
			elseif not rider.broken then
				local across, along, air, told, flip, slideTurn = shownAt(rider, now)
				if math.abs(along - downhill) > remote.REACH then
					putBy(rider)
				else
					rider.wanted = true
					if not rider.figure and not rider.building and now >= rider.retryAt then
						build(userId, rider, now)
					end
					if rider.figure then
						-- One rider who cannot be drawn is no reason to stop drawing the rest.
						local drawn, problem = pcall(pose, rider, across, along, air, told, deltaSeconds, now, flip, slideTurn)
						if not drawn then
							rider.broken = true
							say("SlopeBlox: rider " .. userId .. " could not be shown: " .. tostring(problem))
							pcall(unbuild, rider)
						end
					end
				end
			end
		end
	end

	-- A rider who has left. One never heard of is nothing to take away.
	function self.remove(userId: number)
		local rider = riders[userId]
		if rider then
			riders[userId] = nil
			unbuild(rider)
		end
	end

	function self.destroy()
		for userId in table.clone(riders) do
			self.remove(userId)
		end
	end

	return self
end

return remote
