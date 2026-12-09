-- Where the riding rules live. In the game that is ReplicatedStorage.SlopeBlox; when
-- the tests run it is the fresh copy the runner puts beside this folder.
local beside = script.Parent.Parent:FindFirstChild("SlopeBlox")
if beside and beside ~= script.Parent then
	return beside
end
return game:GetService("ReplicatedStorage"):WaitForChild("SlopeBlox")
