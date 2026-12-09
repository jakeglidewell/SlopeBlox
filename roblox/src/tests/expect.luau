--!strict
-- Assertions for the specs. Each throws a message that says what differed and where.

local expect = {}

local function isNaN(value: any): boolean
	return type(value) == "number" and value ~= value
end

-- Within `tolerance` of each other, relative to the larger of the two, with the
-- same number as an absolute floor so values near zero can still match.
local function close(actual: number, expected: number, tolerance: number): boolean
	if isNaN(actual) or isNaN(expected) then
		return isNaN(actual) and isNaN(expected)
	end
	if actual == expected then
		return true -- covers equal infinities
	end
	-- (Any other infinity is no nearer than it is equal: scaled by it, any
	-- tolerance would be infinite.)
	if math.abs(actual) == math.huge or math.abs(expected) == math.huge then
		return false
	end
	local scale = math.max(math.abs(actual), math.abs(expected), 1)
	return math.abs(actual - expected) <= tolerance * scale
end

local function show(value: any): string
	if type(value) == "number" then
		return string.format("%.17g", value)
	end
	return tostring(value)
end

function expect.equal(actual: any, expected: any, label: string?)
	if actual ~= expected and not (isNaN(actual) and isNaN(expected)) then
		error(string.format("%s: expected %s, got %s", label or "value", show(expected), show(actual)), 2)
	end
end

function expect.near(actual: any, expected: number, tolerance: number, label: string?)
	if type(actual) ~= "number" or not close(actual, expected, tolerance) then
		error(string.format("%s: expected %s within %g, got %s",
			label or "value", show(expected), tolerance, show(actual)), 2)
	end
end

local function collect(actual: any, expected: any, tolerance: number, path: string, found: { string })
	if #found >= 6 then
		return
	end
	if type(expected) == "table" then
		if type(actual) ~= "table" then
			table.insert(found, string.format("%s: expected a table, got %s", path, show(actual)))
			return
		end
		for key, value in expected do
			collect(actual[key], value, tolerance, path .. "." .. tostring(key), found)
		end
		for key, value in actual do
			if expected[key] == nil then
				table.insert(found, string.format("%s.%s: expected nothing, got %s", path, tostring(key), show(value)))
			end
		end
	elseif type(expected) == "number" then
		if type(actual) ~= "number" or not close(actual, expected, tolerance) then
			table.insert(found, string.format("%s: expected %s, got %s", path, show(expected), show(actual)))
		end
	elseif actual ~= expected then
		table.insert(found, string.format("%s: expected %s, got %s", path, show(expected), show(actual)))
	end
end

-- Every field of `expected` matches `actual`, numbers within `tolerance`, and
-- `actual` has no fields `expected` lacks. Lists the first few differences.
function expect.deepNear(actual: any, expected: any, tolerance: number, label: string?)
	local found: { string } = {}
	collect(actual, expected, tolerance, label or "value", found)
	if #found > 0 then
		error(table.concat(found, "\n"), 2)
	end
end

function expect.truthy(value: any, label: string?)
	if not value then
		error(string.format("%s: expected something true, got %s", label or "value", show(value)), 2)
	end
end

return expect
