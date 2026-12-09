local expect = require(script.Parent.expect)
local fixtures = require(script.Parent.fixtures)
local shared = script.Parent.Parent.SlopeBlox
local animation = require(shared.rider.animation)
local physics = require(shared.rider.physics)

return {
	["the pose read off a rider matches: riding, flying, fallen, and riders little is known about"] = function()
		local count = fixtures.replay("getRiderPose", function(args)
			return animation.getRiderPose(args[1], args[2])
		end)
		expect.truthy(count >= 80, "poses replayed")
	end,

	["the animator's odd steps match: no time, long steps, letting go of a grab, a sparse rider"] = function()
		local animator
		fixtures.replay("animator", function(args, case)
			if case.reset then
				animator = animation.createRiderAnimator()
			end
			return animator.step(args[1], args[2], args[3])
		end)
	end,

	["reset starts the animator afresh"] = function()
		local riding = physics.createRiderState({ speed = 20, edge = 0.4, lean = 0.4 })
		local leaning = physics.createRiderState({ speed = 20, edge = -0.6, lean = -0.6 })
		local animator = animation.createRiderAnimator()
		local first = animator.step(riding, {}, 1 / 60)
		local carried = animator.step(leaning, {}, 1 / 60)
		animator.reset()
		expect.deepNear(animator.step(riding, {}, 1 / 60), first, 0, "after reset")
		local fresh = animation.createRiderAnimator().step(leaning, {}, 1 / 60)
		expect.truthy(math.abs(fresh.bodyTilt - carried.bodyTilt) > 0.01, "the animator remembers between steps")
	end,

	["with no input given the animator reads nothing held"] = function()
		local riding = physics.createRiderState({ speed = 20 })
		local pose = animation.createRiderAnimator().step(riding)
		expect.equal(pose.grab, 0)
		expect.equal(pose.flourish, "")
		expect.deepNear(animation.getRiderPose(riding), animation.getRiderPose(riding, {}), 0)
	end,

	["poses cannot be written to"] = function()
		local riding = physics.createRiderState({ speed = 20 })
		local pose = animation.getRiderPose(riding, {})
		local shown = animation.createRiderAnimator().step(riding, {}, 1 / 60)
		for label, value in { pose = pose, shown = shown, arm = shown.arms[1] } do
			expect.equal(pcall(function()
				(value :: any).x = 9
			end), false, label)
		end
	end,
}
