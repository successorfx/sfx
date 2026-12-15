#pragma once

#include <algorithm>
#include <cctype>
#include <string_view>

namespace fx
{
class ConsoleLogFilter
{
private:
	std::string_view m_channel;
	std::string_view m_text;

	static bool EqualChar(unsigned char a, unsigned char b)
	{
		return a == b || std::toupper(a) == std::toupper(b);
	}

	static bool Equals(std::string_view a, std::string_view b)
	{
		return a.size() == b.size() && std::equal(a.begin(), a.end(), b.begin(), EqualChar);
	}

	static bool Contains(std::string_view line, std::string_view query)
	{
		return query.empty() || std::search(line.begin(), line.end(), query.begin(), query.end(), EqualChar) != line.end();
	}

public:
	// Views borrow the filter buffer for the current draw only.
	explicit ConsoleLogFilter(std::string_view query)
		: m_text(query)
	{
		constexpr std::string_view prefix = "channel:";
		if (!Equals(query.substr(0, prefix.size()), prefix))
		{
			return;
		}

		query.remove_prefix(prefix.size());
		const auto end = query.find_first_of(" \t");
		const auto channel = query.substr(0, end);
		if (channel.empty())
		{
			return;
		}

		m_channel = channel;
		const auto start = query.find_first_not_of(" \t", channel.size());
		m_text = start == std::string_view::npos ? std::string_view{} : query.substr(start);
	}

	bool Matches(std::string_view channel, std::string_view message) const
	{
		if (!m_channel.empty())
		{
			return Equals(channel, m_channel) && Contains(message, m_text);
		}

		return Contains(message, m_text) || Contains(channel, m_text);
	}
};
}
