-- What one rider's device tells the others: the run's phase, the keys held, and
-- every part of the rider's state that the animator and the skeleton read, so
-- that each device can pose and place the same rider for itself.
--
-- A packet is a buffer of exactly `SIZE` bytes. Anyone can send anything, so
-- `decode` answers nil for whatever is not one: the wrong size, a number that is
-- not a number, a place off the mountain, a byte that names nothing.
--
--   0  u32  sequence           8  i8 x4  carve, crouch, steer, stretch (x127)
--   4  u8   phase             12  f64    downhill
--   5  u8   surface           20  f32    across
--   6  u8   crash reason      24  f32 x45  NUMBERS, in order
--   7  u8   bit 0 crashed, bit 1 riding switch, bit 2 goofy

local packet = {}

local PHASES = { "idle", "running", "falling", "crashed" }
local SURFACES = { "groomed", "ice", "powder", "slush", "chop", "rail" }
local CRASH_REASONS = { "hazard", "landing-edge", "impact-overload", "rail-edge", "edge-catch", "flip" }

-- The numbers of a rider's state that are sent, each as a single-precision float.
packet.NUMBERS = table.freeze({
	"speed", "edge", "heading", "air", "verticalVelocity", "elapsed", "boardYaw", "tweak", "torsoYaw",
	"pressAmount", "lean", "landingImpact", "bumpImpact", "washout", "torsoRotation", "terrainHeight",
	"slash", "noseFloat", "crashTimer", "crashSpin", "crashAngularVelocity", "compression", "butter",
	"bodyHeave", "boardRotation", "airtime", "worldVerticalVelocity", "turnRate", "terrainRoll",
	"terrainPitch", "stumble", "spinVelocity", "slipAngle", "skid", "popCharge", "legOffset",
	"impactMeter", "gForce", "frontFootPressure", "crouchAmount", "crashSpeed", "chatter", "boardOffset",
	"boardLightness", "slopeGrade",
	-- (Roblox only: the park's tricks, shared/rider/tricks.)
	"flip", "slideTurn",
})
local NUMBERS = packet.NUMBERS
local NUMBERS_AT = 24
packet.SIZE = NUMBERS_AT + #NUMBERS * 4

-- What a number may be. Anything else in a packet is not a rider.
local ANY = { -1e5, 1e5 }
local LIMITS = {
	speed = { 0, 200 }, air = { 0, 500 }, airtime = { 0, 600 }, crashTimer = { 0, 60 }, crashSpeed = { 0, 200 },
	elapsed = { 0, 1e7 },
}
local ACROSS = 500
local DOWNHILL = 1e8

local function index(names: { string }, name: any): number
	return table.find(names, name) or 0
end

local function held(value: any, low: number): number
	local number = tonumber(value) or 0
	return math.round(math.clamp(if number == number then number else 0, low, 1) * 127)
end

-- A packet. `state` is a rider's state as the rules keep it, `input` the frame's keys.
function packet.encode(sequence: number, phase: string, state, input): buffer
	local out = buffer.create(packet.SIZE)
	buffer.writeu32(out, 0, math.floor(sequence) % 2 ^ 32)
	buffer.writeu8(out, 4, index(PHASES, phase))
	buffer.writeu8(out, 5, index(SURFACES, state.surface))
	buffer.writeu8(out, 6, index(CRASH_REASONS, state.crashReason))
	buffer.writeu8(out, 7, (if state.crashed then 1 else 0) + (if state.switchRiding then 2 else 0)
		+ (if state.stance == "goofy" then 4 else 0))
	buffer.writei8(out, 8, held(input.carve, -1))
	buffer.writei8(out, 9, held(input.crouch, 0))
	buffer.writei8(out, 10, held(input.steer, -1))
	buffer.writei8(out, 11, held(input.stretch, 0))
	buffer.writef64(out, 12, tonumber(state.position.downhill) or 0)
	buffer.writef32(out, 20, tonumber(state.position.across) or 0)
	for at, name in NUMBERS do
		buffer.writef32(out, NUMBERS_AT + (at - 1) * 4, tonumber(state[name]) or 0)
	end
	return out
end

local function within(value: number, limits: { number }): boolean
	-- (A number that is not one fails both comparisons.)
	return value >= limits[1] and value <= limits[2]
end

-- The packet's contents, or nil for anything that is not a packet.
function packet.decode(payload: any)
	if type(payload) ~= "buffer" or buffer.len(payload) ~= packet.SIZE then
		return nil
	end
	local phase = PHASES[buffer.readu8(payload, 4)]
	local surface = SURFACES[buffer.readu8(payload, 5)]
	local reason = buffer.readu8(payload, 6)
	local flags = buffer.readu8(payload, 7)
	if not phase or not surface or reason > #CRASH_REASONS or flags > 7 then
		return nil
	end
	local downhill = buffer.readf64(payload, 12)
	local across = buffer.readf32(payload, 20)
	if not within(downhill, { -1, DOWNHILL }) or not within(across, { -ACROSS, ACROSS }) then
		return nil
	end
	local state = {
		position = { across = across, downhill = downhill },
		surface = surface,
		crashReason = CRASH_REASONS[reason],
		crashed = bit32.btest(flags, 1),
		switchRiding = bit32.btest(flags, 2),
		stance = if bit32.btest(flags, 4) then "goofy" else "regular",
	}
	for at, name in NUMBERS do
		local value = buffer.readf32(payload, NUMBERS_AT + (at - 1) * 4)
		if not within(value, LIMITS[name] or ANY) then
			return nil
		end
		state[name] = value
	end
	return {
		sequence = buffer.readu32(payload, 0),
		phase = phase,
		state = state,
		input = {
			carve = buffer.readi8(payload, 8) / 127,
			crouch = math.max(0, buffer.readi8(payload, 9)) / 127,
			steer = buffer.readi8(payload, 10) / 127,
			stretch = math.max(0, buffer.readi8(payload, 11)) / 127,
			jump = 0,
			press = 0,
		},
	}
end

return packet
