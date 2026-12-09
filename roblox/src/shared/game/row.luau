-- Where riders start: in a row across the top of the run, filled from the middle
-- outward, so one rider alone starts beside the middle and a place never moves
-- when somebody joins or leaves.

local row = {}

-- Places in the row. A rider past the last starts where the first does.
row.SLOTS = 12
-- Metres between one rider and the next.
row.SPACING = 1.5

-- How far across the run rider `slot` (counted from 0) starts, in metres.
function row.startAcross(slot: number?): number
	if type(slot) ~= "number" or slot ~= slot then
		return 0
	end
	local place = math.floor(slot) % row.SLOTS
	-- Even places to one side of the middle, odd to the other, each pair further out.
	local side = if place % 2 == 0 then 1 else -1
	return side * (math.floor(place / 2) + 0.5) * row.SPACING
end

-- The first place in the row that none of `taken` (a list of places) holds. With
-- the row full this is `SLOTS`, which starts where the first place does.
function row.lowestFree(taken: { any }): number
	local used = {}
	for _, slot in taken do
		if type(slot) == "number" and slot == slot then
			used[slot] = true
		end
	end
	local slot = 0
	while used[slot] do
		slot += 1
	end
	return slot
end

return row
