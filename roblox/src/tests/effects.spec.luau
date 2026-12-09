-- What the board does to the snow, as the scene shows it: a spray off the edge
-- that is scraping, a burst when it lands, and the trench it leaves behind.

local expect = require(script.Parent.expect)
local shared = script.Parent.Parent.SlopeBlox
local client = script.Parent.Parent.SlopeBloxClient
local snoweffects = require(shared.mountain.snoweffects)
local course = require(shared.mountain.course)
local animation = require(shared.rider.animation)
local physics = require(shared.rider.physics)
local skeleton = require(shared.rider.skeleton)
local effects = require(client.effects)
local origin = require(client.origin)
local snow = require(client.snow)
local units = require(client.units)

local K = units.STUDS_PER_METRE
local STILL = { carve = 0, crouch = 0, jump = 0, press = 0, steer = 0, stretch = 0 }

-- A rider, the pose shown for them, and the skeleton under it.
local function rider(given, changes, posed)
	local state = table.clone(physics.createRiderState(given))
	for key, value in changes or {} do
		state[key] = value
	end
	local pose = table.clone(animation.getRiderPose(state, STILL))
	for key, value in posed or {} do
		pose[key] = value
	end
	local ground, normal, plane = skeleton.footing(state, pose)
	return state, pose, skeleton.create().update(state, pose, ground, normal, plane)
end

local function sliding(changes, posed)
	local pose = { boardYaw = 1.1, boardRoll = 0.3 }
	for key, value in posed or {} do
		pose[key] = value
	end
	local given = { speed = 14, heading = 0.2, boardYaw = 1.1, surface = "powder", position = { across = 2, downhill = 60 } }
	for key, value in changes or {} do
		given[key] = value
	end
	return rider(given, { skid = 0.6 }, pose)
end

local function straight(downhill: number, changes)
	return rider({ speed = 16, surface = "powder", position = { across = 3, downhill = downhill } }, changes)
end

local function standing()
	local middle = origin.create()
	local scene = Instance.new("Folder")
	return effects.create(middle, scene), middle, scene
end

-- Where a part is on the mountain, in metres.
local function place(middle, part: BasePart)
	return part.Position.X / K + middle.across, part.Position.Y / K + middle.height, middle.downhill - part.Position.Z / K
end

-- Where a point of the scene is on the mountain, in metres.
local function spot(middle, position: Vector3)
	return position.X / K + middle.across, position.Y / K + middle.height, middle.downhill - position.Z / K
end

-- The ribbons of the trench, top of the hill first.
local function strips(made): { Beam }
	local found = {}
	for _, child in made.folder.Trench:GetChildren() do
		if child:IsA("Beam") then
			table.insert(found, child)
		end
	end
	table.sort(found, function(a, b)
		return a.Attachment1.WorldPosition.Z > b.Attachment1.WorldPosition.Z
	end)
	return found
end

-- The trench step by step down the hill. A step is what lies between one point of
-- the trail and the next: one or more cuts along the way, each of them ribbons
-- side by side from one side of the trench to the other.
local function steps(made): { { { Beam } } }
	local found, order = {}, {}
	for _, strip in strips(made) do
		local id = strip:GetAttribute("Step")
		if not found[id] then
			found[id] = {}
			table.insert(order, id)
		end
		local cut = strip:GetAttribute("Cut")
		found[id][cut] = found[id][cut] or {}
		found[id][cut][strip:GetAttribute("Lane")] = strip
	end
	table.sort(order)
	local listed = {}
	for _, id in order do
		table.insert(listed, found[id])
	end
	return listed
end

-- The two edges of one end of a ribbon, in the scene.
local function edges(at: Attachment, width: number): (Vector3, Vector3)
	local half = at.WorldCFrame.UpVector * width / 2
	return at.WorldPosition + half, at.WorldPosition - half
end

-- One end of a step: its two outside edges, and how wide it is from one to the other.
local function span(step: { { Beam } }, last: boolean): (Vector3, Vector3, number)
	local cut = if last then step[#step] else step[1]
	local first, final = cut[1], cut[#cut]
	local near = if last then select(1, edges(first.Attachment1, first.Width1)) else select(1, edges(first.Attachment0, first.Width0))
	local far = if last then select(2, edges(final.Attachment1, final.Width1)) else select(2, edges(final.Attachment0, final.Width0))
	return near, far, (near - far).Magnitude
end

-- How far a ribbon has faded at the end up the hill and at the end down it (1 is gone).
local function shade(strip: Beam): (number, number)
	local points = strip.Transparency.Keypoints
	return points[1].Value, points[#points].Value
end

return {
	["a board sliding sideways throws snow off the edge that is dug in, the way it slides, as much as the rules say"] = function()
		local made, middle = standing()
		local state, pose, frame = sliding()
		local spray = snoweffects.skidSpray(state, pose)
		expect.truthy(spray.rate > 50, "the rules have it throwing snow")
		made.update(state, pose, frame, 1 / 60, "running")
		local part = made.folder.Spray
		expect.near(part.Skid.Rate, math.min(spray.rate + spray.tailRate, effects.MOST), 0.01)
		local slide = Vector3.new(spray.toe[1] * spray.way, 0, -spray.toe[2] * spray.way)
		expect.truthy(part.CFrame.LookVector:Dot(slide) > 0.5, "thrown the way the board slides")
		expect.truthy(part.CFrame.LookVector.Y > 0.05, "and up")
		local board = frame.parts.board.position
		local from = middle.metres()
		local deck = Vector3.new(frame.origin.x + board.x - from.x, frame.origin.y + board.y - from.y,
			frame.origin.z + board.z - from.z) * K
		expect.truthy((part.Position - deck).Magnitude < 1.2 * K, "from the board")
		local toe = Vector3.new(spray.toe[1], 0, -spray.toe[2])
		expect.truthy((part.Position - deck):Dot(toe) * spray.edge > 0.1 * K, "from the edge that is dug in")
		expect.truthy(part.Skid.Speed.Max > part.Skid.Speed.Min and part.Skid.Speed.Min > 0, "thrown, some harder than others")
		made.destroy()
	end,

	["the other edge, the other way"] = function()
		local made = standing()
		local state, pose, frame = sliding({ boardYaw = -1.3 }, { boardYaw = -1.3, boardRoll = -0.4 })
		local spray = snoweffects.skidSpray(state, pose)
		made.update(state, pose, frame, 1 / 60, "running")
		local part = made.folder.Spray
		local slide = Vector3.new(spray.toe[1] * spray.way, 0, -spray.toe[2] * spray.way)
		expect.truthy(part.CFrame.LookVector:Dot(slide) > 0.5, "thrown the way the board slides")
		expect.truthy(part.Skid.Rate > 50)
		made.destroy()
	end,

	["a harder slide throws more snow, faster; powder hangs longer and in bigger puffs than a groomed run"] = function()
		local made = standing()
		local function thrown(changes)
			local state, pose, frame = sliding(changes)
			made.update(state, pose, frame, 1 / 60, "running")
			local skid = made.folder.Spray.Skid
			return { rate = skid.Rate, speed = skid.Speed.Max, life = skid.Lifetime.Max, size = skid.Size.Keypoints[1].Value }
		end
		local gentle, hard = thrown({ speed = 6 }), thrown({ speed = 22 })
		expect.truthy(hard.rate > gentle.rate and hard.speed > gentle.speed, "harder")
		local powder, groomed = thrown({ surface = "powder" }), thrown({ surface = "groomed" })
		expect.truthy(powder.life > groomed.life and powder.size > groomed.size and powder.rate > groomed.rate, "powder")
		made.destroy()
	end,

	["running straight, in the air, down, or with no run on, nothing is thrown"] = function()
		local made = standing()
		local state, pose, frame = sliding()
		made.update(state, pose, frame, 1 / 60, "running")
		expect.truthy(made.folder.Spray.Skid.Rate > 0)
		for name, case in {
			straight = { straight(40) },
			["in the air"] = { sliding({}, {}) },
			down = { sliding() },
		} do
			local shownState, shownPose, shownFrame = case[1], case[2], case[3]
			if name == "in the air" then
				shownState.air = 0.6
			elseif name == "down" then
				shownState.crashed = true
			end
			made.update(shownState, shownPose, shownFrame, 1 / 60, "running")
			expect.equal(made.folder.Spray.Skid.Rate, 0, name)
		end
		for _, phase in { "idle", "falling", "crashed" } do
			made.update(state, pose, frame, 1 / 60, phase)
			expect.equal(made.folder.Spray.Skid.Rate, 0, phase)
		end
		made.destroy()
	end,

	["coming down from the air throws a burst out from under the board, bigger for a harder landing"] = function()
		local function landed(impact: number)
			local made = standing()
			local up = { sliding() }
			up[1].air = 0.8
			made.update(up[1], up[2], up[3], 1 / 60, "running")
			expect.equal(made.thrown, 0, "nothing while it flies")
			local state, pose, frame = straight(62, { landingImpact = impact })
			made.update(state, pose, frame, 1 / 60, "running")
			local burst = made.thrown
			made.update(state, pose, frame, 1 / 60, "running")
			expect.equal(made.thrown, burst, "once")
			made.destroy()
			return burst
		end
		local soft, hard = landed(1), landed(6)
		expect.truthy(soft >= 5, `a soft landing throws some: {soft}`)
		expect.truthy(hard > soft * 2, `a hard one throws more: {hard}`)
		expect.equal(hard, effects.landing(straight(62, { landingImpact = 6 })).count)
		-- A rider who comes down on their back throws none.
		local made = standing()
		local up = { sliding() }
		up[1].air = 0.8
		made.update(up[1], up[2], up[3], 1 / 60, "running")
		local state, pose, frame = straight(62, { landingImpact = 6, crashed = true })
		made.update(state, pose, frame, 1 / 60, "running")
		expect.equal(made.thrown, 0)
		made.destroy()
	end,

	["the board leaves a trench where it has been: a ribbon lying on the snow, as wide as what it swept"] = function()
		local made, middle = standing()
		for step = 0, 80 do
			local state, pose, frame = straight(50 + step * 0.25)
			made.update(state, pose, frame, 1 / 60, "running")
		end
		local trench = made.folder.Trench
		expect.truthy(trench:IsA("BasePart") and trench.Anchored and trench.Transparency == 1, "held by a part nobody sees")
		local laid = strips(made)
		-- A point at the first step past the spacing, each time: every 0.75 m of these 20.
		expect.equal(effects.SPACING, 0.6)
		expect.equal(#steps(made), 26)
		for _, step in steps(made) do
			local from, to = step[1][1].Attachment0.WorldPosition, step[#step][1].Attachment1.WorldPosition
			-- 0.75 m along the level, a little more down the fall of the hill.
			expect.truthy((to - from).Magnitude / K >= 0.75 - 1e-6 and (to - from).Magnitude / K < 0.75 * 1.3,
				`one step long: {(to - from).Magnitude / K} m`)
		end
		for index, strip in laid do
			expect.equal(strip.FaceCamera, false, "lying where it is put, not turned to the eye")
			expect.equal(strip.LightInfluence, 0, "its own colour in any light")
			-- Measured in play: Roblox's offset slides a ribbon along the line of sight, which
			-- on a slope falling away from the eye sinks it into the snow one way and on level
			-- ground the other. Only none at all shows on both; the lift over the snow keeps it clear.
			expect.equal(strip.ZOffset, 0, "lifted off the snow, not slid along the line of sight")
			expect.truthy(strip.Color.Keypoints[1].Value.B > strip.Color.Keypoints[1].Value.R + 0.2, "the blue of snow in shadow")
			for _, at in { strip.Attachment0, strip.Attachment1 } do
				local across, height, downhill = spot(middle, at.WorldPosition)
				expect.near(across, 3, 0.01, "under the board")
				expect.truthy(downhill > 50 - 1e-6 and downhill <= 70, `where it rode: {downhill} m`)
				local drawn = snow.drawnHeight(across, downhill)
				expect.truthy(height > drawn and height < drawn + 0.08, `just over the snow as it is drawn: {height - drawn} m`)
				-- A ribbon is spread along its ends' own up, and runs along their right.
				expect.truthy(math.abs(at.WorldCFrame.UpVector.X) > 0.97, "flat across the hill")
				expect.truthy(at.WorldCFrame.RightVector.Z < -0.8, "running down it")
			end
			expect.near(strip.Width0 / K, snoweffects.BOARD.width, 0.02, "as wide as the board running true")
			expect.near(strip.Width1 / K, snoweffects.BOARD.width, 0.02, "at both ends")
			local older, newer = shade(strip)
			expect.truthy(newer >= 0.4 - 1e-6 and older >= newer - 1e-6 and older < 0.6, "a shadow on the powder, no stronger further back")
			if index > 1 then
				local before = laid[index - 1]
				expect.truthy((strip.Attachment0.WorldPosition - before.Attachment1.WorldPosition).Magnitude < 1e-3, "joined end to end")
				expect.near(strip.Width0, before.Width1, 1e-6, "as wide where they join")
				expect.near(older, select(2, shade(before)), 1e-6, "and shaded without a step")
			end
		end
		expect.near(select(2, shade(laid[#laid])), 0.4, 1e-6, "strongest right behind the board")
		-- Harder snow keeps less of a trench.
		for step = 0, 12 do
			local state, pose, frame = straight(70.25 + step * 0.25, { surface = "groomed" })
			made.update(state, pose, frame, 1 / 60, "running")
		end
		local fainter = 0
		for _, strip in strips(made) do
			if select(2, shade(strip)) > 0.6 then
				fainter += 1
			end
		end
		expect.truthy(fainter >= 3, "fainter on a groomed run")
		made.destroy()
	end,

	["a board sliding sideways leaves a trench as wide as its length, laid in lanes that each lie on the snow"] = function()
		local made, middle = standing()
		for _, across in { -7, 3 } do
			for step = 0, 40 do
				local state, pose, frame = rider({ speed = 16, boardYaw = math.pi / 2, surface = "powder",
					position = { across = across, downhill = 50 + step * 0.25 } }, nil, { boardYaw = math.pi / 2 })
				made.update(state, pose, frame, 1 / 60, "running")
			end
			local laid = steps(made)
			expect.truthy(#laid > 8)
			for _, step in laid do
				local near, far, whole = span(step, true)
				expect.near(whole / K, snoweffects.BOARD.length, 0.05, "from one side of what the board swept to the other")
				-- Seen in play: the drawn snow creases every half metre across the run, and
				-- pokes through a flat ribbon any wider than that.
				for _, cut in step do
					expect.truthy(#cut >= 4, `{#cut} lanes`)
					for lane, strip in cut do
						expect.truthy(strip.Width1 / K <= snow.FINE.run + 0.02, `a lane {strip.Width1 / K} m wide`)
						for _, edge in { { edges(strip.Attachment0, strip.Width0) }, { edges(strip.Attachment1, strip.Width1) } } do
							for _, point in edge do
								local over, height, downhill = spot(middle, point)
								local above = height - snow.drawnHeight(over, downhill)
								expect.truthy(above > 0 and above < 0.08, `a lane's edge {above} m over the snow`)
							end
						end
						if lane > 1 then
							local _, right = edges(cut[lane - 1].Attachment1, cut[lane - 1].Width1)
							local left = edges(strip.Attachment1, strip.Width1)
							expect.truthy((left - right).Magnitude < 1e-3, "lanes side by side with nothing between")
						end
					end
				end
				expect.truthy(math.abs(near.X - far.X) / K > 1.8, "across the hill")
			end
			-- A new run, on another line.
			local state, pose, frame = straight(0)
			made.update(state, pose, frame, 1 / 60, "idle")
		end
		made.destroy()
	end,

	["a trench that widens does so evenly: each step starts on the edges the last one ended on"] = function()
		local made = standing()
		for step = 0, 40 do
			-- The board comes round from running true to sideways.
			local yaw = math.min(1, step / 30) * math.pi / 2
			local state, pose, frame = rider({ speed = 16, boardYaw = yaw, position = { across = 3, downhill = 50 + step * 0.25 } },
				nil, { boardYaw = yaw })
			made.update(state, pose, frame, 1 / 60, "running")
		end
		local laid = steps(made)
		expect.truthy(select(3, span(laid[#laid], true)) > select(3, span(laid[1], false)) * 3, "it widened")
		expect.truthy(#laid[#laid][1] > #laid[1][1], "into more lanes")
		for index = 2, #laid do
			local near, far = span(laid[index], false)
			local wasNear, wasFar = span(laid[index - 1], true)
			expect.truthy((near - wasNear).Magnitude < 1e-3 and (far - wasFar).Magnitude < 1e-3, `step {index} starts where the last ended`)
		end
		made.destroy()
	end,

	["round a bend the trench has no gaps: each step starts on the edges the last one ended on"] = function()
		local made = standing()
		for step = 0, 80 do
			local state, pose, frame = rider({ speed = 16, surface = "powder",
				position = { across = 3 + 4 * math.sin(step * 0.05), downhill = 50 + step * 0.25 } })
			made.update(state, pose, frame, 1 / 60, "running")
		end
		local laid = steps(made)
		expect.truthy(#laid > 20)
		local turned = 0
		for index, step in laid do
			for _, cut in step do
				for _, strip in cut do
					-- Measured in play: a straight ribbon is cut along each end's own spread, so two
					-- that end on the same edge leave no notch. A curved one leaves its ends level,
					-- and on a hill that falls away half of it dives under the snow.
					expect.equal(strip.Segments, 1, "straight")
					expect.equal(strip.CurveSize0, 0)
					expect.equal(strip.CurveSize1, 0)
				end
			end
			if index > 1 then
				local near, far = span(step, false)
				local wasNear, wasFar = span(laid[index - 1], true)
				expect.truthy((near - wasNear).Magnitude < 1e-3 and (far - wasFar).Magnitude < 1e-3, `step {index} starts where the last ended`)
				local came = step[1][1].Attachment0.WorldPosition - laid[index - 1][1][1].Attachment0.WorldPosition
				local went = step[#step][1].Attachment1.WorldPosition - step[1][1].Attachment0.WorldPosition
				turned += math.acos(math.clamp(Vector3.new(came.X, 0, came.Z).Unit:Dot(Vector3.new(went.X, 0, went.Z).Unit), -1, 1))
			end
		end
		expect.truthy(turned > 0.5, "it was a bend")
		made.destroy()
	end,

	["the drawn snow creases along every row of its mesh, and the trench is cut there, so that no crease shows through it"] = function()
		local made, middle = standing()
		local row = course.CHUNK_LENGTH / snow.FINE.rows
		for step = 0, 320 do
			local state, pose, frame = straight(40 + step * 0.25)
			made.update(state, pose, frame, 1 / 60, "running")
		end
		local laid = strips(made)
		expect.truthy(#laid > 100, "more ribbons than steps")
		local lowest = math.huge
		for _, strip in laid do
			local _, _, from = spot(middle, strip.Attachment0.WorldPosition)
			local _, _, to = spot(middle, strip.Attachment1.WorldPosition)
			expect.truthy(math.floor(from / row + 1e-6) == math.floor(to / row - 1e-6), `a ribbon from {from} to {to} m lies in one row`)
			-- So all along it, it is over the snow as it is drawn.
			for share = 0, 1, 0.125 do
				local across, height, downhill = spot(middle, strip.Attachment0.WorldPosition:Lerp(strip.Attachment1.WorldPosition, share))
				lowest = math.min(lowest, height - snow.drawnHeight(across, downhill))
			end
		end
		expect.truthy(lowest > 0.01, `the trench is nowhere nearer the snow than {lowest} m`)
		made.destroy()
	end,

	["where the board flew there is no trench: it begins again where it came down"] = function()
		local made, middle = standing()
		for step = 0, 120 do
			local downhill = 50 + step * 0.25
			local state, pose, frame = straight(downhill, { air = if downhill > 60 and downhill < 70 then 0.7 else 0 })
			made.update(state, pose, frame, 1 / 60, "running")
		end
		local before, after = 0, 0
		for _, strip in strips(made) do
			local _, _, from = spot(middle, strip.Attachment0.WorldPosition)
			local _, _, to = spot(middle, strip.Attachment1.WorldPosition)
			for _, downhill in { from, to } do
				expect.truthy(downhill < 60.01 or downhill > 69.99, `a ribbon at {downhill} m, under the jump`)
			end
			expect.truthy(to - from < 2, "and none spanning it")
			if to < 60.01 then
				before += 1
			else
				after += 1
			end
		end
		expect.truthy(before > 5 and after > 5, "a trench either side")
		made.destroy()
	end,

	["when the scene's middle moves, the trench is laid again from the new middle"] = function()
		local made, middle = standing()
		-- Far enough round a bend that the top of the trench has gone, and the oldest
		-- ribbon left no longer has one before it.
		local function riding(step: number)
			return rider({ speed = 16, surface = "powder",
				position = { across = 3 + 4 * math.sin(step * 0.05), downhill = 600 + step * 0.25 } })
		end
		for step = 0, 400 do
			local state, pose, frame = riding(step)
			made.update(state, pose, frame, 1 / 60, "running")
		end
		-- Every corner of every ribbon, on the mountain.
		local function corners(strip: Beam)
			local found = {}
			for _, edge in { { edges(strip.Attachment0, strip.Width0) }, { edges(strip.Attachment1, strip.Width1) } } do
				for _, point in edge do
					table.insert(found, { spot(middle, point) })
				end
			end
			return found
		end
		local was = {}
		for _, strip in strips(made) do
			was[strip] = corners(strip)
		end
		expect.truthy(middle.recenter(0, 700), "the middle moved")
		local state, pose, frame = riding(400)
		made.update(state, pose, frame, 1 / 60, "running")
		local checked = 0
		for strip, old in was do
			if strip.Parent then
				for index, now in corners(strip) do
					for axis = 1, 3 do
						expect.near(now[axis], old[index][axis], 2e-3, `ribbon {strip:GetAttribute("Step")}, corner {index}`)
					end
				end
				checked += 1
			end
		end
		expect.truthy(checked > 50, "the same ribbons, in the same places on the mountain")
		made.destroy()
	end,

	["a new run starts on clean snow, and a long one keeps only the trench just behind it, fading up the hill"] = function()
		local made, middle = standing()
		local state, pose, frame = straight(0)
		local seen = {}
		for step = 0, 1200 do
			local riding = table.clone(state)
			riding.position = { across = 3, downhill = step * 0.25 }
			made.update(riding, pose, frame, 1 / 60, "running")
			if step % 40 == 0 then
				for _, strip in strips(made) do
					seen[strip] = true
				end
			end
		end
		local laid = strips(made)
		-- A ribbon for each step, and one more for each row of the snow's mesh it is cut at.
		local most = effects.REACH / effects.SPACING + effects.REACH / (course.CHUNK_LENGTH / snow.FINE.rows) + 4
		expect.truthy(#laid > 80 and #laid <= most, `{#laid} ribbons kept`)
		for index, strip in laid do
			local _, _, downhill = spot(middle, strip.Attachment0.WorldPosition)
			expect.truthy(downhill > 300 - effects.REACH - 1, "none further back than its reach")
			if index > 1 then
				expect.truthy(shade(strip) <= shade(laid[index - 1]) + 1e-6, "sharper the nearer the board")
			end
		end
		expect.truthy(shade(laid[1]) > 0.95, "gone by the end of its reach")
		expect.near(select(2, shade(laid[#laid])), 0.4, 1e-6, "sharp by the board")
		local made_ = 0
		for _ in seen do
			made_ += 1
		end
		expect.truthy(made_ <= most + 4, `{made_} ribbons made for 300 m: the same ones laid again`)
		expect.truthy(#made.folder.Trench:GetChildren() <= 3 * #laid, "a ribbon and its two ends, and no more")
		expect.truthy(#steps(made) <= effects.REACH / effects.SPACING + 2, "a step for each point kept")
		local again = table.clone(state)
		again.position = { across = 0.75, downhill = 0 }
		made.update(again, pose, frame, 1 / 60, "idle")
		expect.equal(#made.folder.Trench:GetChildren(), 0)
		made.destroy()
	end,

	["thrown snow is pale, a little blue, and keeps its own colour in any light"] = function()
		local made = standing()
		for _, puffs in { made.folder.Spray.Skid, made.folder.Landing.Burst } do
			expect.equal(puffs.LightInfluence, 0, puffs.Name)
			expect.equal(puffs.LightEmission, 0, puffs.Name .. " is snow, not a glow")
			local colour = puffs.Color.Keypoints[1].Value
			expect.truthy(colour.R > 0.7 and colour.B > colour.R + 0.1, puffs.Name .. " is " .. tostring(colour))
			-- Seen in play: white puffs on white snow, at the browser's 0.42 strong, do not show at all.
			local thickest = 1
			for _, point in puffs.Transparency.Keypoints do
				thickest = math.min(thickest, point.Value)
			end
			expect.truthy(thickest <= 0.25, `{puffs.Name} is thick enough to see on snow: {thickest}`)
			expect.equal(puffs.Transparency.Keypoints[#puffs.Transparency.Keypoints].Value, 1, "and thins to nothing")
		end
		made.destroy()
	end,

	["taken away, nothing of it is left in the scene"] = function()
		local made, _, scene = standing()
		local state, pose, frame = sliding()
		made.update(state, pose, frame, 1 / 60, "running")
		made.destroy()
		expect.equal(#scene:GetChildren(), 0)
	end,
}
