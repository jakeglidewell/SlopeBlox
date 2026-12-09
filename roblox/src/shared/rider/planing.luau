-- Port of src/rider/planing.js.

local js = require(script.Parent.Parent.js)

local planing = {}

-- How far ahead of and behind its middle the board feels the snow, in metres:
-- more than its own length, because it is moving and the snow gives.
local REACH = { -2.4, -1.2, 0, 1.2, 2.4 }
local LEVERAGE = 0
for _, along in REACH do
	LEVERAGE += along * along
end
-- Half the width it feels edge to edge.
local SIDE = 0.45
-- How deep it runs in the snow, and how far above the snow right under its
-- middle it may ride before that snow starts to carry it: it cuts through crests
-- freely but is never left hanging over a hollow.
local SINK = 0.05
local OVER = 0.05
-- How gradually the one hands over to the other, in metres.
local BLEND = 0.06

-- Where the snow carries the board: `height` under its middle, and how far the
-- board is tipped nose-up (`pitch`) and toe-edge-up (`roll`), in radians.
-- `heightAt(across, downhill)` is the snow; `yaw` is the way the nose points.
--
-- A board planes: it rides the lie of the snow along its whole length and cuts
-- through the ripples shorter than itself, rather than following the one spot
-- under its middle over every one of them.
function planing.planeBoard(heightAt: (number, number) -> number, across: number, downhill: number, yaw: number?)
	local heading = yaw or 0
	local noseAcross = math.sin(heading)
	local noseDownhill = math.cos(heading)
	local mean = 0
	local lever = 0
	local cross = 0
	for _, along in REACH do
		local x = across + noseAcross * along
		local d = downhill + noseDownhill * along
		local height = heightAt(x, d)
		mean += height / #REACH
		lever += height * along
		-- The toe side is to the right of the nose.
		cross += (heightAt(x + noseDownhill * SIDE, d - noseAcross * SIDE)
			- heightAt(x - noseDownhill * SIDE, d + noseAcross * SIDE)) / (SIDE * 2) / #REACH
	end
	-- The lower of the two, eased so the board never snaps from one to the other.
	local planed = mean - SINK
	local carried = heightAt(across, downhill) + OVER
	local height = (planed + carried - js.hypot(planed - carried, BLEND)) / 2
	return { height = height, pitch = math.atan(lever / LEVERAGE), roll = math.atan(cross) }
end

return planing
