#include <StdInc.h>

#include <catch_amalgamated.hpp>
#include <GameNames.h>

TEST_CASE("FXServer round-trips the VI:MP game name", "[vimp]")
{
	using Argument = ConsoleArgumentType<fx::GameName>;
	fx::GameName game = fx::GameName::GTA5;
	for (const char* name : { "gta4", "gta5", "rdr3", "gta6" })
	{
		REQUIRE(Argument::Parse(name, &game));
		CHECK(Argument::Unparse(game) == name);
	}
	REQUIRE(Argument::Parse("GTA6", &game));
	CHECK(game == fx::GameName::GTA6);
	CHECK_FALSE(Argument::Parse("gtavi", &game));
	CHECK_FALSE(Argument::Parse("", &game));
	CHECK(game == fx::GameName::GTA6);
}
