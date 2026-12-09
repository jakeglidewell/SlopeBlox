-- What the board does to the snow, as the scene shows it: a spray off the edge
-- that is scraping, a burst when it lands, and the trench it leaves behind. How
-- much, which way and how wide all come from the rules in shared/mountain/
-- snoweffects; Roblox's particle emitters throw the puffs.
--
-- The trench is ribbons of the scene's own (Beams, end to end), not Roblox's
-- Trail: a Trail cannot be moved once drawn, and the whole scene is moved whenever
-- its middle is. A ribbon has no thickness and may be wider at one end than the
-- other, so where two meet nothing shows. The drawn snow is flat pieces that
-- crease where they meet, and a crease pokes through anything flat laid across
-- it: so where the board swept wide the trench is several ribbons side by side,
-- each no wider than a cell of that snow, and a step that crosses a row of it is
-- cut in two there.

local rules = require(script.Parent.rules)
local snow = require(script.Parent.snow)
local units = require(script.Parent.units)
local course = require(rules.mountain.course)
local snoweffects = require(rules.mountain.snoweffects)
local THREE = require(rules.three)

local effects = {}

local K = units.STUDS_PER_METRE
local BOARD = snoweffects.BOARD

-- The most puffs a second one board throws.
effects.MOST = 200
-- The trench: metres between its points, metres of it kept, metres it lies over the snow.
effects.SPACING = 0.6
effects.REACH = 70
effects.LIFT = 0.03
-- (That lift is all that keeps the ribbons clear of the snow. A Beam's ZOffset
-- slides it along the line of sight instead, and down a hill that falls away from
-- the eye that sinks it into the snow: measured in play.)
-- The widest a ribbon is laid, in metres: a cell of the drawn snow across the run.
local LANE = snow.FINE.run
-- And the most ribbons side by side (a board's length across is four).
local MOST_LANES = 6
-- The drawn snow creases across the hill this often, in metres.
local ROW = course.CHUNK_LENGTH / snow.FINE.rows
-- The trench softens up the hill in this many steps.
local BANDS = 8

-- A soft round puff that ships with Roblox.
local PUFF = "rbxasset://textures/particles/smoke_main.dds"
-- Fine snow in still air, as src/mountain/snow-effects.js has it: how quickly it is
-- stopped (per second) and how much of gravity it feels.
local GRAVITY = 9.81
local FINE_DRAG = 2.5
local FINE_WEIGHT = 0.5
-- The shaded floor of the trench (TRAIL_TONES.floor in src/mountain/world3d.js), how
-- strongly it shows in powder, and how it softens: by how shallow the snow keeps
-- it, and up the hill until it is gone (updateTrail in the same file).
local FLOOR = Color3.new(0.3, 0.47, 0.59)
local FLOOR_ALPHA = 0.6
local SHALLOWEST = 0.35
local SOFTENING = 1.6
-- A puff is the blue of snow in shadow, the underside of the browser's (its lit top
-- is white, and white on white snow cannot be seen), and thicker than the
-- browser's 0.42: Roblox's own puff is a wisp, and at that strength showed nothing.
local PUFF_COLOUR = Color3.new(0.78, 0.86, 0.93)
local PUFF_THICKEST = 0.2
-- What comes up when a board lands (updateSpray in src/mountain/world3d.js).
local LANDING_PUFFS = 70

local function unseen(name: string, parent: Instance): Part
	local part = Instance.new("Part")
	part.Name = name
	part.Anchored = true
	part.CanCollide = false
	part.CanQuery = false
	part.CanTouch = false
	part.CastShadow = false
	part.Transparency = 1
	part.Size = Vector3.new(0.2, 0.2, 0.2)
	part.Parent = parent
	return part
end

local function emitter(name: string, parent: Instance): ParticleEmitter
	local made = Instance.new("ParticleEmitter")
	made.Name = name
	made.Texture = PUFF
	made.Color = ColorSequence.new(PUFF_COLOUR)
	made.LightEmission = 0
	made.LightInfluence = 0
	-- Fine snow thins out as it hangs.
	made.Transparency = NumberSequence.new({
		NumberSequenceKeypoint.new(0, 1), NumberSequenceKeypoint.new(0.08, PUFF_THICKEST), NumberSequenceKeypoint.new(1, 1),
	})
	made.EmissionDirection = Enum.NormalId.Front
	made.Acceleration = Vector3.new(0, -GRAVITY * FINE_WEIGHT * K, 0)
	-- Roblox's drag halves the speed every 1 / Drag seconds; the browser's is e-fold.
	made.Drag = FINE_DRAG / math.log(2)
	made.Rotation = NumberRange.new(0, 360)
	made.RotSpeed = NumberRange.new(-40, 40)
	made.Rate = 0
	made.Parent = parent
	return made
end

-- Puffs swell to a little over three times their size as they hang.
local function swelling(size: number): NumberSequence
	return NumberSequence.new({ NumberSequenceKeypoint.new(0, size * 0.8), NumberSequenceKeypoint.new(1, size * 2.6) })
end

-- What an emitter throws for `spray` (from `snoweffects.skidSpray`): how many
-- puffs a second, and the middle of the way they go, in m/s (x across, y up, z up
-- the hill). The browser draws each puff's throw at random; these are the middles
-- of its ranges. Nil when nothing is thrown.
function effects.thrown(spray)
	local total = spray.rate + spray.tailRate
	if total <= 0 then
		return nil
	end
	-- The share coming off the tail of a clean carve, not scraped off the edge.
	local tail = spray.tailRate / total
	local scrapedToe = spray.way * spray.throwSpeed * 0.95
	local scrapedNose = spray.along * spray.carry
	local scrapedUp = spray.lift + 0.2
	local carvedToe = -spray.edge * 2.4 * (0.5 + math.abs(spray.along) / 25)
	local carvedNose = spray.along * 0.5
	local carvedUp = spray.lift * 0.95
	local toe = scrapedToe + (carvedToe - scrapedToe) * tail
	local nose = scrapedNose + (carvedNose - scrapedNose) * tail
	return {
		rate = math.min(total, effects.MOST),
		tail = tail,
		velocity = Vector3.new(
			spray.toe[1] * toe + spray.nose[1] * nose,
			scrapedUp + (carvedUp - scrapedUp) * tail,
			-(spray.toe[2] * toe + spray.nose[2] * nose)
		),
	}
end

-- What comes out from under a board that has just landed: how many puffs, how
-- fast (m/s), how long they hang and how big they are. None for a rider who is down.
function effects.landing(state, pose)
	local settled = table.clone(state)
	settled.air = 0
	local spray = snoweffects.skidSpray(settled, pose)
	local hard = math.clamp((tonumber(state.landingImpact) or 0) / 6, 0.25, 1)
	-- (The rules throw nothing, of no size, for a rider who is down.)
	local count = if spray.size <= 0 then 0 else LANDING_PUFFS * hard * spray.size / 0.34
	return {
		count = math.round(count),
		speed = math.sqrt(((2.2 + hard * 3) * 0.95) ^ 2 + (1.6 + hard * 2.6 + 0.2) ^ 2),
		life = spray.life,
		size = spray.size,
	}
end

-- `origin` is the scene's middle; everything is made in `parent`.
-- Returns `{ folder, thrown, update(state, pose, frame, deltaSeconds, phase), destroy() }`;
-- `thrown` counts the puffs burst out by landings so far.
function effects.create(origin, parent: Instance)
	local folder = Instance.new("Folder")
	folder.Name = "SlopeBloxSnow"

	local sprayPart = unseen("Spray", folder)
	local skid = emitter("Skid", sprayPart)
	skid.SpreadAngle = Vector2.new(16, 16)
	local landingPart = unseen("Landing", folder)
	local burst = emitter("Burst", landingPart)
	burst.SpreadAngle = Vector2.new(58, 58)

	-- The ribbons hang between ends, and the ends are held by a part nobody sees.
	local trench = unseen("Trench", folder)

	local trail = snoweffects.createSnowTrail({ reach = effects.REACH, spacing = effects.SPACING })
	-- A ribbon and its two ends, each end standing from one place on the snow to
	-- another across the trench (kept in metres, to stand it again when the scene moves).
	-- `near` and `far` are how far along its step it begins and ends, 0 to 1.
	type Lane = { ribbon: Beam, from: Attachment, to: Attachment, places: { { number } }, near: number, far: number }
	-- What is laid at each point of the trail: the ribbons that come to it from the
	-- point before, side by side. `way` is the way the trench runs into it, on the map.
	type Step = { from: any, lanes: { Lane }, wayAcross: number, wayDownhill: number, shown: number }
	local laid: { [any]: Step } = {}
	local spareEnds: { Attachment } = {}
	local spareRibbons: { Beam } = {}
	local stepped = 0
	local version = origin.version
	local wasInAir = false
	local sized = -1

	local self = { folder = folder, thrown = 0 }

	-- Places on the snow across the trench at a point, one side of what the board
	-- swept to the other, cutting it into `lanes`. The trench runs `way` there.
	local function crossing(point, wayAcross: number, wayDownhill: number, lanes: number): { { number } }
		local places = table.create(lanes + 1)
		for index = 0, lanes do
			local reach = (index / lanes * 2 - 1) * point.halfWidth
			local across, downhill = point.across + reach * wayDownhill, point.downhill - reach * wayAcross
			places[index + 1] = { across, snow.drawnHeight(across, downhill) + effects.LIFT, downhill }
		end
		return places
	end

	-- Stand an end from one place to the next; answers how wide. `along` is roughly
	-- the way the trench runs, to tell which side of the ribbon is up.
	local function stand(at: Attachment, left: { number }, right: { number }, along: Vector3): number
		local here = origin.toStuds(left[1], left[2], left[3])
		local there = origin.toStuds(right[1], right[2], right[3])
		-- A ribbon is spread along its ends' up, and faces along their back.
		local across = (here - there).Unit
		local up = along:Cross(across).Unit
		at.WorldCFrame = CFrame.fromMatrix((here + there) / 2, across:Cross(up), across, up)
		return (here - there).Magnitude
	end

	local function place(step: Step)
		local along = Vector3.new(step.wayAcross, 0, -step.wayDownhill)
		for _, lane in step.lanes do
			lane.ribbon.Width0 = stand(lane.from, lane.places[1], lane.places[2], along)
			lane.ribbon.Width1 = stand(lane.to, lane.places[3], lane.places[4], along)
		end
	end

	local function join(from, to)
		local length = math.sqrt((to.across - from.across) ^ 2 + (to.downhill - from.downhill) ^ 2)
		local wayAcross, wayDownhill = 0, 1
		if length > 1e-6 then
			wayAcross, wayDownhill = (to.across - from.across) / length, (to.downhill - from.downhill) / length
		end
		-- The trench leaves a point the way it came to it, so that this step starts on
		-- the edge the last one ended on. (The first point of a stretch has no way it came.)
		local before = laid[from]
		local fromAcross = if before then before.wayAcross else wayAcross
		local fromDownhill = if before then before.wayDownhill else wayDownhill
		local lanes = math.clamp(math.ceil(2 * math.max(from.halfWidth, to.halfWidth) / LANE - 1e-6), 1, MOST_LANES)
		-- The crossings of the trench this step runs between: its two ends, and every
		-- row of the drawn snow on the way.
		local crossings, marks = { crossing(from, fromAcross, fromDownhill, lanes) }, { 0 }
		local fall = to.downhill - from.downhill
		if fall > 1e-6 then
			local line = (math.floor(from.downhill / ROW + 1e-6) + 1) * ROW
			while line < to.downhill - 1e-6 do
				local share = (line - from.downhill) / fall
				local between = {
					across = from.across + (to.across - from.across) * share, downhill = line,
					halfWidth = from.halfWidth + (to.halfWidth - from.halfWidth) * share,
				}
				table.insert(crossings, crossing(between, wayAcross, wayDownhill, lanes))
				table.insert(marks, share)
				line += ROW
			end
		end
		table.insert(crossings, crossing(to, wayAcross, wayDownhill, lanes))
		table.insert(marks, 1)
		stepped += 1
		local step: Step = { from = from, lanes = table.create(lanes * (#crossings - 1)), wayAcross = wayAcross,
			wayDownhill = wayDownhill, shown = -1 }
		for cut = 1, #crossings - 1 do
			local starts, ends = crossings[cut], crossings[cut + 1]
			for index = 1, lanes do
				local ribbon = table.remove(spareRibbons)
				if not ribbon then
					ribbon = Instance.new("Beam")
					ribbon.FaceCamera = false
					ribbon.Segments = 1
					ribbon.LightInfluence = 0
					ribbon.LightEmission = 0
					ribbon.Color = ColorSequence.new(FLOOR)
				end
				local lane: Lane = {
					ribbon = ribbon,
					from = table.remove(spareEnds) or Instance.new("Attachment"),
					to = table.remove(spareEnds) or Instance.new("Attachment"),
					places = { starts[index], starts[index + 1], ends[index], ends[index + 1] },
					near = marks[cut], far = marks[cut + 1],
				}
				lane.from.Parent, lane.to.Parent = trench, trench
				ribbon.Attachment0, ribbon.Attachment1 = lane.from, lane.to
				ribbon:SetAttribute("Step", stepped)
				ribbon:SetAttribute("Cut", cut)
				ribbon:SetAttribute("Lane", index)
				table.insert(step.lanes, lane)
			end
		end
		place(step)
		for _, lane in step.lanes do
			lane.ribbon.Parent = trench
		end
		laid[to] = step
	end

	local function lift(step: Step)
		for _, lane in step.lanes do
			lane.ribbon.Parent = nil
			lane.ribbon.Attachment0, lane.ribbon.Attachment1 = nil, nil
			lane.from.Parent, lane.to.Parent = nil, nil
			table.insert(spareRibbons, lane.ribbon)
			table.insert(spareEnds, lane.from)
			table.insert(spareEnds, lane.to)
		end
	end

	-- How far up the hill a point now is, as a step of the trench's softening: all there, down to gone.
	local function band(point, now: number): number
		local behind = math.clamp((now - point.downhill) / effects.REACH, 0, 1)
		return math.floor((1 - behind ^ SOFTENING) * BANDS + 0.5)
	end

	-- How far gone the trench is there (1 is gone): by how shallow the snow keeps it, too.
	local function gone(point, step: number): number
		return 1 - FLOOR_ALPHA * (SHALLOWEST + point.deep * (1 - SHALLOWEST)) * step / BANDS
	end

	local function retrench(state, pose)
		trail.update(state, pose.boardYaw)
		local points = trail.points()
		local now = state.position.downhill
		local kept = {}
		for index, point in points do
			kept[point] = true
			if index > 1 and not point.starts and not laid[point] then
				join(points[index - 1], point)
			end
		end
		local moved = version ~= origin.version
		version = origin.version
		for point, step in laid do
			if not kept[point] or not kept[step.from] then
				laid[point] = nil
				lift(step)
				continue
			end
			local far, near = band(step.from, now), band(point, now)
			local shown = far * (BANDS + 1) + near
			if shown ~= step.shown then
				step.shown = shown
				local first, last = gone(step.from, far), gone(point, near)
				for _, lane in step.lanes do
					lane.ribbon.Transparency = NumberSequence.new(first + (last - first) * lane.near, first + (last - first) * lane.far)
				end
			end
			if moved then
				place(step)
			end
		end
	end

	-- A place on the board (x toward the toes, y up, z toward the tail, in metres), in studs.
	local function onBoard(frame, x: number, y: number, z: number): Vector3
		local board = frame.parts.board
		local from = origin.metres()
		local at = THREE.Vector3.new(x, y, z):applyQuaternion(board.rotation):add(board.position)
		return Vector3.new((frame.origin.x - from.x + at.x) * K, (frame.origin.y - from.y + at.y) * K,
			(frame.origin.z - from.z + at.z) * K)
	end

	local function aim(part: Part, at: Vector3, toward: Vector3)
		-- (Straight up has no "which way is up" to turn about: lean on another axis.)
		local level = Vector3.new(toward.X, 0, toward.Z).Magnitude
		part.CFrame = CFrame.lookAt(at, at + toward, if level < 1e-3 then Vector3.zAxis else Vector3.yAxis)
	end

	-- Once a frame: the rider, the pose shown for them, the skeleton's frame for
	-- it, and the run's phase. Snow is only thrown while a run is on.
	function self.update(state, pose, frame, _deltaSeconds: number, phase: string?)
		retrench(state, pose)

		local running = phase == "running"
		local inAir = (tonumber(state.air) or 0) > 0.08
		local spray = running and snoweffects.skidSpray(state, pose)
		local thrown = spray and effects.thrown(spray)
		if thrown then
			local speed = thrown.velocity.Magnitude * K
			skid.Rate = thrown.rate
			skid.Speed = NumberRange.new(speed * 0.65, speed * 1.35)
			skid.Lifetime = NumberRange.new(spray.life * 0.7, spray.life * 1.5)
			if sized ~= spray.size then
				sized = spray.size
				skid.Size = swelling(spray.size * K)
			end
			-- Scraped snow leaves all along the edge; a carve's comes off the trailing end.
			local reach = BOARD.length * (1 - thrown.tail) + 0.37 * thrown.tail
			sprayPart.Size = Vector3.new(reach * K, 0.2, 0.2)
			aim(sprayPart, onBoard(frame, spray.edge * BOARD.width / 2, 0.07,
				thrown.tail * spray.tailEnd * (BOARD.length / 2 - 0.185)), thrown.velocity)
		else
			skid.Rate = 0
		end

		-- Coming back down throws snow out from under both edges at once.
		if running and wasInAir and not inAir then
			local landing = effects.landing(state, pose)
			if landing.count > 0 then
				burst.Speed = NumberRange.new(landing.speed * 0.6 * K, landing.speed * 1.3 * K)
				burst.Lifetime = NumberRange.new(landing.life * 0.7, landing.life * 1.5)
				burst.Size = swelling(landing.size * K)
				aim(landingPart, onBoard(frame, 0, 0.07, 0), Vector3.yAxis)
				burst:Emit(landing.count)
				self.thrown += landing.count
			end
		end
		wasInAir = inAir
	end

	function self.destroy()
		trail.reset()
		table.clear(laid)
		for _, spare in { spareEnds, spareRibbons } :: { { Instance } } do
			for _, waiting in spare do
				waiting:Destroy()
			end
			table.clear(spare)
		end
		folder:Destroy()
	end

	folder.Parent = parent
	return self
end

return effects
