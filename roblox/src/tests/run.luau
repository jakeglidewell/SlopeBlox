-- Runs every *.spec module and reports what passed and what failed.
--
-- Studio caches a ModuleScript's result the first time it is required, so an
-- edited source would otherwise keep answering with its old code. The runner
-- therefore works on fresh clones of the game's modules and of the specs, kept
-- side by side under one unparented folder exactly as they sit in the place:
-- a spec reaches the rules with `script.Parent.Parent.SlopeBlox` either way, and
-- the client's modules with `script.Parent.Parent.SlopeBloxClient`, the server's
-- with `script.Parent.Parent.SlopeBloxServer`.

local ReplicatedStorage = game:GetService("ReplicatedStorage")

local function specsIn(root: Instance): { ModuleScript }
	local specs = {}
	for _, descendant in root:GetDescendants() do
		if descendant:IsA("ModuleScript") and string.sub(descendant.Name, -5) == ".spec" then
			table.insert(specs, descendant)
		end
	end
	table.sort(specs, function(a, b)
		return a:GetFullName() < b:GetFullName()
	end)
	return specs
end

-- `filter` keeps the specs whose names contain it; with `exact`, the one of that name.
return function(filter: string?, exact: boolean?)
	local stage = Instance.new("Folder")
	stage.Name = "SlopeBloxRun"
	local shared = ReplicatedStorage:FindFirstChild("SlopeBlox")
	if shared then
		shared:Clone().Parent = stage
	end
	-- What only a player's device runs, beside the rules as `SlopeBloxClient`.
	local client = game:GetService("StarterPlayer").StarterPlayerScripts:FindFirstChild("SlopeBlox")
	if client then
		local copy = client:Clone()
		copy.Name = "SlopeBloxClient"
		copy.Parent = stage
	end
	-- And what only the server runs, as `SlopeBloxServer`. (Its Script does not run here.)
	local server = game:GetService("ServerScriptService"):FindFirstChild("SlopeBlox")
	if server then
		local copy = server:Clone()
		copy.Name = "SlopeBloxServer"
		copy.Parent = stage
	end
	local tests = game:GetService("ServerStorage").SlopeBloxTests:Clone()
	tests.Parent = stage

	local passed, failed = 0, 0
	local failures = {}
	for _, spec in specsIn(tests) do
		local wanted = not filter or (if exact then spec.Name == filter
			else string.find(spec.Name, filter, 1, true) ~= nil)
		if wanted then
			local loaded, cases = pcall(require, spec)
			if not loaded or type(cases) ~= "table" then
				failed += 1
				table.insert(failures, { spec = spec.Name, test = "(loading)", message = tostring(cases) })
			else
				local names = {}
				for name in cases do
					table.insert(names, name)
				end
				table.sort(names)
				for _, name in names do
					local ok, message = xpcall(cases[name], function(problem)
						return tostring(problem)
					end)
					if ok then
						passed += 1
					else
						failed += 1
						table.insert(failures, { spec = spec.Name, test = name, message = message })
					end
				end
			end
		end
	end
	stage:Destroy()
	return { passed = passed, failed = failed, failures = failures }
end
