-- The places where JavaScript and Luau give different answers, so the ported
-- rules can say what the JavaScript says. Used wherever a rule leans on one of them.

local js = {}

-- Number.isFinite: a real number that is not NaN or an infinity.
function js.isFinite(value: any): boolean
	return type(value) == "number" and value == value and value ~= math.huge and value ~= -math.huge
end

function js.finiteOr(value: any, fallback: any): any
	if js.isFinite(value) then
		return value
	end
	return fallback
end

-- Math.sign: zero stays zero (Luau's math.sign agrees; this keeps NaN as NaN too).
function js.sign(value: number): number
	if value > 0 then
		return 1
	elseif value < 0 then
		return -1
	end
	return value
end

function js.hypot(...: number): number
	local sum = 0
	for index = 1, select("#", ...) do
		local value = select(index, ...)
		sum += value * value
	end
	return math.sqrt(sum)
end

-- JavaScript's %: the answer takes the sign of the dividend. Luau's % takes the divisor's.
function js.mod(dividend: number, divisor: number): number
	return math.fmod(dividend, divisor)
end

-- Math.round: halves go up. Luau's math.round sends them away from zero.
function js.round(value: number): number
	return math.floor(value + 0.5)
end

-- What JavaScript treats as true: everything but nil, false, 0, NaN and "".
function js.truthy(value: any): boolean
	if value == nil or value == false or value == 0 or value == "" then
		return false
	end
	return value == value
end

-- JavaScript's ||.
function js.orDefault(value: any, fallback: any): any
	if js.truthy(value) then
		return value
	end
	return fallback
end

-- Math.min(maximum, Math.max(minimum, value)), which hands NaN straight through.
function js.clamp(value: number, minimum: number, maximum: number): number
	if value ~= value then
		return value
	end
	if value < minimum then
		value = minimum
	end
	if value > maximum then
		value = maximum
	end
	return value
end

-- Math.max and Math.min of two numbers: NaN on either side gives NaN. Luau's own
-- keep whichever side came first.
function js.max(a: number, b: number): number
	if a ~= a or b ~= b then
		return 0 / 0
	end
	return if b > a then b else a
end

function js.min(a: number, b: number): number
	if a ~= a or b ~= b then
		return 0 / 0
	end
	return if b < a then b else a
end

-- JavaScript's ??: only a missing value falls back.
function js.orNil(value: any, fallback: any): any
	if value == nil then
		return fallback
	end
	return value
end

-- Number(): booleans count as 1 and 0, text is read as a number, anything else is NaN.
function js.number(value: any): number
	if type(value) == "number" then
		return value
	elseif type(value) == "boolean" then
		return if value then 1 else 0
	elseif type(value) == "string" then
		return tonumber(value) or 0 / 0
	end
	return 0 / 0
end

-- { ...first, ...second }: a new table with each source's fields, later ones winning.
function js.assign(...: { [any]: any }?): { [any]: any }
	local merged = {}
	for index = 1, select("#", ...) do
		local source = select(index, ...)
		if source then
			for key, value in source do
				merged[key] = value
			end
		end
	end
	return merged
end

return js
