#ifndef SFX_STANDALONE_SCRIPT_START
#include <StdInc.h>
#endif

#include <catch_amalgamated.hpp>
#include "../../components/citizen-scripting-core/include/ResourceScriptStart.h"

#include <functional>
#include <queue>
#include <string_view>
#include <tuple>
#include <utility>
#include <vector>

namespace
{
struct FakeGameInit
{
	bool ready;

	bool HasVariable(std::string_view name) const
	{
		return name == "networkInited" && ready;
	}
};

struct StopEvent
{
	std::vector<std::function<void()>> handlers;

	void Connect(std::function<void()> handler)
	{
		handlers.push_back(std::move(handler));
	}

	void operator()() const
	{
		for (const auto& handler : handlers)
		{
			handler();
		}
	}
};

struct FakeResource
{
	StopEvent OnStop;

	std::string GetName() const
	{
		return "example";
	}
};

using Pending = std::queue<std::tuple<std::string, std::function<void()>>>;

// A ready notification drains queued starts, removing each before calling it.
void DeliverReady(Pending& pending)
{
	while (!pending.empty())
	{
		auto callback = std::move(std::get<1>(pending.front()));
		pending.pop();
		callback();
	}
}
}

TEST_CASE("A client resource waits for initialization and starts once", "[vimp][script-start]")
{
	FakeResource resource;
	Pending pending;
	int starts = 0;
	FakeGameInit init{ false };
	const FakeGameInit* game = nullptr;

	SECTION("game initialization is unavailable") {}
	SECTION("network initialization is pending")
	{
		game = &init;
	}

	fx::detail::StartResourceScripts(game, &resource, pending, [&]() { ++starts; });
	CHECK(starts == 0);
	REQUIRE(pending.size() == 1);
	CHECK(std::get<0>(pending.front()) == "Starting example");
	init.ready = true;
	DeliverReady(pending);
	CHECK(starts == 1);
	DeliverReady(pending);
	CHECK(starts == 1);
}

TEST_CASE("Stopping a resource cancels only its previous start", "[vimp][script-start]")
{
	FakeGameInit init{ false };
	FakeResource resource;
	Pending pending;
	int oldStarts = 0;
	int newStarts = 0;

	fx::detail::StartResourceScripts(&init, &resource, pending, [&]() { ++oldStarts; });
	resource.OnStop();
	fx::detail::StartResourceScripts(&init, &resource, pending, [&]() { ++newStarts; });
	REQUIRE(pending.size() == 2);
	CHECK(oldStarts == 0);
	CHECK(newStarts == 0);
	init.ready = true;
	DeliverReady(pending);
	CHECK(oldStarts == 0);
	CHECK(newStarts == 1);
}

TEST_CASE("A ready client starts scripts immediately", "[vimp][script-start]")
{
	FakeGameInit init{ true };
	FakeResource resource;
	Pending pending;
	int starts = 0;

	fx::detail::StartResourceScripts(&init, &resource, pending, [&]() { ++starts; });
	CHECK(starts == 1);
	CHECK(pending.empty());
	CHECK(resource.OnStop.handlers.empty());
	DeliverReady(pending);
	CHECK(starts == 1);
}
