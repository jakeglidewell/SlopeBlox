-- Reads the recordings of the JavaScript rules (written by roblox/tools/record-fixtures.mjs)
-- and replays them against the Luau.

local HttpService = game:GetService("HttpService")
local expect = require(script.Parent.expect)

local fixtures = {}

-- JSON has no NaN or infinity: the recorder writes them as tagged objects.
local function decode(value: any): any
	if type(value) ~= "table" then
		return value
	end
	if value["$nan"] == true then
		return 0 / 0
	end
	if value["$inf"] == 1 then
		return math.huge
	end
	if value["$inf"] == -1 then
		return -math.huge
	end
	for key, item in value do
		value[key] = decode(item)
	end
	return value
end

-- A recording is cut into modules named <fn>_1, <fn>_2, ... each returning a piece of its JSON.
function fixtures.load(fn: string)
	local folder = script.Parent:FindFirstChild("fixtures")
	assert(folder, "no recordings in the place: run `node roblox/tools/studio.mjs push`")
	local pieces = {}
	while true do
		local chunk = folder:FindFirstChild(fn .. "_" .. (#pieces + 1))
		if not chunk then
			break
		end
		table.insert(pieces, require(chunk))
	end
	assert(#pieces > 0, "no recording named " .. fn)
	local fixture = HttpService:JSONDecode(table.concat(pieces))
	fixture.cases = decode(fixture.cases)
	return fixture
end

-- The smooth test surfaces, written the same way in roblox/tools/rides.mjs.
fixtures.surfaces = {
	wave = function(across: number, downhill: number): number
		return 0.3 * math.sin(0.21 * across) + 0.2 * math.cos(0.13 * downhill) - 0.34 * downhill
	end,
	kicker = function(across: number, downhill: number): number
		return -0.34 * downhill + 1.2 * math.exp(-(((downhill - 30) / 4) ^ 2)) + 0.05 * across
	end,
}

-- Where the rider is: large numbers, digested apart so they cannot drown the small ones.
local FAR_FIELDS = {
	["position.across"] = true,
	["position.downhill"] = true,
	worldHeight = true,
	elapsed = true,
	boardRotation = true,
	torsoRotation = true,
}

-- A field's share of the digest depends on its name, so two fields trading values shows.
local function fieldWeight(name: string): number
	local sum = 0
	for index = 1, #name do
		sum += string.byte(name, index)
	end
	return 1 + (sum % 97) / 97
end

-- Where the camera is and what it looks at, digested apart from its small numbers.
fixtures.CAMERA_FAR_FIELDS = {
	["position.across"] = true,
	["position.downhill"] = true,
	height = true,
	lookHeight = true,
	fov = true,
	["rig.position.x"] = true,
	["rig.position.y"] = true,
	["rig.position.z"] = true,
	["rig.target.x"] = true,
	["rig.target.y"] = true,
	["rig.target.z"] = true,
}

-- Any value boiled down to two numbers, { near, far }: every number in it times a
-- weight from its path ("arms.0.x", lists counted from 0 as JavaScript does), added
-- up. Booleans count 1 or 0, text its length. Paths in `farFields` are added up apart.
-- `digest` in roblox/tools/record-fixtures.mjs computes the same thing.
function fixtures.digest(value: any, farFields: { [string]: boolean }?): { number }
	local near, far = 0, 0
	local function walk(path: string, item: any)
		if type(item) == "table" then
			if #item > 0 then
				for index, part in ipairs(item) do
					local key = tostring(index - 1)
					walk(if path == "" then key else path .. "." .. key, part)
				end
			else
				local keys = {}
				for key in item do
					table.insert(keys, key)
				end
				table.sort(keys)
				for _, key in keys do
					walk(if path == "" then key else path .. "." .. key, item[key])
				end
			end
			return
		end
		local amount = 0
		if type(item) == "number" then
			amount = item
		elseif type(item) == "boolean" then
			amount = if item then 1 else 0
		elseif type(item) == "string" then
			amount = #item
		end
		if farFields and farFields[path] then
			far += amount * fieldWeight(path)
		else
			near += amount * fieldWeight(path)
		end
	end
	walk("", value)
	return { near, far }
end

-- A rider state as { near, far }: where the rider is, apart from how they are riding.
function fixtures.stateDigest(state): { number }
	return fixtures.digest(state, FAR_FIELDS)
end

-- Run every recorded case through `call(args, case)` and compare with what the
-- JavaScript answered. Reports how many differ and shows the first few.
function fixtures.replay(fn: string, call: (args: { any }, case: any) -> any, tolerance: number?)
	local fixture = fixtures.load(fn)
	local differing = 0
	local shown = {}
	for _, case in fixture.cases do
		local ok, problem = pcall(function()
			expect.deepNear(call(case.args, case), case.expect, tolerance or fixture.tolerance, case.label)
		end)
		if not ok then
			differing += 1
			if #shown < 3 then
				table.insert(shown, tostring(problem))
			end
		end
	end
	if differing > 0 then
		error(string.format("%s: %d of %d recorded cases differ. First ones:\n%s",
			fn, differing, #fixture.cases, table.concat(shown, "\n")), 2)
	end
	return #fixture.cases
end

return fixtures
