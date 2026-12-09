-- The park in the game: the player's own ride goes by it, the snow under it is the
-- hill's own, and each feature is drawn where its rules have it.

local expect = require(script.Parent.expect)
local parkrides = require(script.Parent.parkrides)
local client = script.Parent.Parent.SlopeBloxClient
local features = require(client.features)
local ride = require(client.ride)
local snow = require(client.snow)
local units = require(client.units)
local shared = script.Parent.Parent.SlopeBlox
local park = require(shared.mountain.park)
local terrain3d = require(shared.mountain.terrain3d)

local K = units.STUDS_PER_METRE
local STILL = table.freeze({ carve = 0, crouch = 0, jump = 0, press = 0, steer = 0, stretch = 0 })
local standing, the = parkrides.standing, parkrides.the

-- Metres to studs as a section does it: `base` the height it is stood from, and
-- `start` where it starts down the hill.
local function placer(base: number, start: number)
	return function(across: number, height: number, downhill: number): Vector3
		return Vector3.new(across * K, (height - base) * K, (start - downhill) * K)
	end
end

local function named(model: Instance, name: string): { BasePart }
	local found = {}
	for _, part in model:GetDescendants() do
		if part:IsA("BasePart") and part.Name == name then
			table.insert(found, part)
		end
	end
	return found
end

-- The middle of a part's top face, in metres over `base`.
local function topOf(part: BasePart): Vector3
	return part.CFrame:PointToWorldSpace(Vector3.new(0, part.Size.Y / 2, 0))
end

return {
	["with a park standing the player's own ride slides a box, and without one rides the snow there"] = function()
		local box = the("box", 0)
		local function slid(): number
			local riding = ride.create()
			riding.reset({ speed = 16, position = { across = box.across, downhill = box.slide.from - 6 } })
			local metres, last = 0, riding.state().position.downhill
			for _ = 1, 150 do
				local state = riding.advance(1 / 60, STILL, "running").state
				if state.surface == "ice" and state.grounded then
					metres += state.position.downhill - last
				end
				last = state.position.downhill
			end
			return metres
		end
		local onBox
		standing(function()
			onBox = slid()
		end)()
		expect.truthy(onBox > 0.7 * park.SIZES.box.length, `slid {onBox} m of the box`)
		expect.equal(slid(), 0, "no park: nothing to slide")
	end,

	["with a park standing the snow is drawn as the hill's own, features and all left out"] = function()
		local index = math.floor((the("kicker", 0).at) / 36)
		local plain = snow.grid(index)
		local covered
		standing(function()
			covered = snow.grid(index)
		end)()
		expect.deepNear(covered, plain, 0)
	end,

	["a box is drawn with its top where its deck is ridden, a rail the same, along their length"] = standing(function()
		for _, kind in { "box", "rail" } do
			local feature = the(kind, 1)
			local base, start = feature.slide.near - 3, feature.from - 5
			local model = features.draw(feature, placer(base, start))
			expect.equal(model.Name, feature.id)
			local decks = named(model, "Deck")
			expect.equal(#decks, 1, kind .. ": one deck")
			local deck = decks[1]
			local middle = (feature.slide.from + feature.slide.to) / 2
			local top = topOf(deck)
			local want = placer(base, start)(feature.across, (feature.slide.near + feature.slide.far) / 2, middle)
			expect.truthy((top - want).Magnitude < 0.03 * K, `{kind}: the top of its deck is {(top - want).Magnitude / K} m off where it is ridden`)
			-- Its length runs from where the deck starts to where it ends.
			expect.near(deck.Size.Z / K, math.sqrt((feature.slide.to - feature.slide.from) ^ 2
				+ (feature.slide.far - feature.slide.near) ^ 2), 0.02, kind .. ": as long as the deck")
			-- A rail is a bar, narrower than it is ridden; a box as wide.
			if kind == "rail" then
				expect.truthy(deck.Size.X / K < 0.2, "a rail is a bar")
				expect.truthy(#named(model, "Post") >= 2, "on posts")
			else
				expect.near(deck.Size.X / K, feature.slide.right - feature.slide.left, 0.01, "a box as wide as it is ridden")
			end
			-- And the snow ridden up onto it.
			expect.truthy(#named(model, "Packed") > 0, kind .. ": its ride-on is drawn")
			model:Destroy()
		end
	end),

	["a ball is drawn round, as big as it is ridden, sunk in the hill as far"] = standing(function()
		local ball = the("ball", 0)
		local base, start = park.height(ball.across, ball.at) - 2, ball.at - 10
		local model = features.draw(ball, placer(base, start))
		local parts = named(model, "Ball")
		expect.equal(#parts, 1)
		expect.equal(parts[1].Shape, Enum.PartType.Ball)
		expect.near(parts[1].Size.X / K, 2 * park.SIZES.ball.radius, 1e-6)
		local top = parts[1].Position + Vector3.new(0, parts[1].Size.Y / 2, 0)
		local want = placer(base, start)(ball.across, park.height(ball.across, ball.at), ball.at)
		expect.truthy((top - want).Magnitude < 0.01 * K, `its top is {(top - want).Magnitude / K} m off where it is ridden`)
		model:Destroy()
	end),

	["a kicker, a hip and a wall are drawn as the snow they are shaped from: every triangle of them"] = standing(function()
		for _, kind in { "kicker", "hip", "wall" } do
			local feature = the(kind, 0)
			local base, start = park.height(feature.across, feature.from) - 5, feature.from
			local model = features.draw(feature, placer(base, start))
			local packed = named(model, "Packed")
			expect.equal(#packed, 2 * #park.triangles(feature), kind .. ": two wedges a triangle")
			-- Every corner of every wedge is on the feature's own patch of hill.
			for _, part in packed do
				local middle = part.Position
				local across, downhill = middle.X / K, start - middle.Z / K
				expect.truthy(across >= feature.left - 0.5 and across <= feature.right + 0.5
					and downhill >= feature.from - 0.5 and downhill <= feature.to + 0.5, kind .. ": a wedge off the feature")
			end
			model:Destroy()
		end
	end),

	["a jump's lip is marked with a line of colour across it, where it is"] = standing(function()
		for _, kind in { "kicker", "hip" } do
			local feature = the(kind, 0)
			local base, start = park.height(feature.across, feature.at) - 5, feature.from
			local place = placer(base, start)
			local model = features.draw(feature, place)
			local lips = named(model, "Lip")
			expect.equal(#lips, 1, kind .. ": one lip line")
			local lip = feature.lip
			for _, side in { -1, 1 } do
				local across = feature.across + side * lip.half * 0.9
				local downhill = lip.at + lip.skew * (across - feature.across) - 0.05
				local want = place(across, park.height(across, downhill), downhill)
				local onLine = lips[1].CFrame:PointToObjectSpace(want)
				expect.truthy(math.abs(onLine.Z) < lips[1].Size.Z / 2 and math.abs(onLine.X) < 0.3 * K
					and math.abs(onLine.Y) < 0.15 * K, `{kind}: the line is off its lip at {side}: {onLine}`)
			end
			model:Destroy()
		end
	end),

	["the player's own rider is drawn head over heels in a flip, and with the board across a rail in a boardslide"] = standing(function()
		local kicker = the("kicker", 0)
		local riding = ride.create()
		riding.reset({ speed = 24, position = { across = kicker.across, downhill = kicker.from - 10 } })
		local thrown, upsideDown = false, false
		for _ = 1, 60 * 5 do
			local state = riding.state()
			local keys = table.clone(STILL)
			if not state.grounded and state.air > 0.5 and not thrown then
				thrown = true
				keys.press = -1
			end
			local frame = riding.advance(1 / 60, keys, "running").frame
			local hips = frame.joints.hips
			if frame.parts.head.position.y < (hips[1].y + hips[2].y) / 2 - 0.3 then
				upsideDown = true
			end
		end
		expect.truthy(thrown, "they flew")
		expect.truthy(upsideDown, "and were seen with their head under their hips")

		local rail = the("rail", 0)
		riding.reset({ speed = 18, position = { across = rail.across, downhill = rail.slide.from - 4 } })
		local across = 0
		for _ = 1, 60 do
			local keys = table.clone(STILL)
			-- (Only once on it: before, the arrows are the rules' own skid.)
			keys.steer = if riding.state().surface == "rail" then 1 else 0
			local step = riding.advance(1 / 60, keys, "running")
			local feet = step.frame.joints.ankles
			if step.state.surface == "rail" then
				across = math.max(across, math.abs(feet[1].x - feet[2].x) / math.max(1e-6, math.abs(feet[1].z - feet[2].z)))
			end
		end
		expect.truthy(across > 2, `on the rail the feet are side by side across it: {across}`)
	end),

	["with no park standing there is nothing to draw"] = function()
		expect.equal(park.installed(), false)
		expect.equal(features.near(0, 1000), nil)
		standing(function()
			local found = features.near(0, 300)
			expect.truthy(found and #found > 0, "with one, the features there")
			for _, feature in found do
				expect.truthy(feature.to >= 0 and feature.to < 300, "each counted by where it ends")
			end
		end)()
		expect.equal(terrain3d.snowSurfaceHeight(0, 100), terrain3d.bareSnowHeight(0, 100), "taken away again")
	end,
}
