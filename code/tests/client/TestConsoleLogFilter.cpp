#include <StdInc.h>

#include <catch_amalgamated.hpp>
#include "../../components/conhost-v2/include/ConsoleLogFilter.h"

TEST_CASE("F8 keeps plain text search across channels and messages", "[vimp][console]")
{
	CHECK(fx::ConsoleLogFilter("").Matches("", ""));
	CHECK(fx::ConsoleLogFilter("SeRv").Matches("servidor", "OK"));
	CHECK(fx::ConsoleLogFilter("READY").Matches("cliente", "ready to start"));
	CHECK_FALSE(fx::ConsoleLogFilter("ready").Matches("cliente", "starting"));
	CHECK(fx::ConsoleLogFilter("channel:").Matches("console", "channel: pending"));
	CHECK(fx::ConsoleLogFilter("channel: test").Matches("", "channel: test"));
}

TEST_CASE("F8 can isolate an exact channel and narrow it by message", "[vimp][console]")
{
	const fx::ConsoleLogFilter server("CHANNEL:servidor");
	CHECK(server.Matches("Servidor", "ok"));
	CHECK_FALSE(server.Matches("cliente", "servidor"));
	CHECK_FALSE(server.Matches("servidor-extra", "ok"));
	CHECK_FALSE(server.Matches("", "servidor"));
	CHECK(fx::ConsoleLogFilter("channel:cliente  ").Matches("cliente", ""));

	const fx::ConsoleLogFilter command("channel:script:chat  \tjoined the");
	CHECK(command.Matches("script:chat", "Alex joined the server"));
	CHECK_FALSE(command.Matches("script:chat", "Alex left the server"));
	CHECK_FALSE(command.Matches("chat", "Alex joined the server"));
	CHECK_FALSE(fx::ConsoleLogFilter("channel:cliente cliente").Matches("cliente", "ok"));
}
