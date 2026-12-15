/*
 * This file is part of the Cfx project - https://cfx.re/
 *
 * See LICENSE in the root of the source tree for information
 * regarding licensing.
 */

#pragma once

#include <memory>
#include <string>

namespace fx::detail
{
// Each queued start belongs to one run of the resource. Stop only cancels that run.
template<typename GameInit, typename ResourceType, typename Queue, typename Load>
void StartResourceScripts(const GameInit& gameInit, ResourceType* resource, Queue& pending, Load loadScripts)
{
	if (gameInit && gameInit->HasVariable("networkInited"))
	{
		loadScripts();
	}
	else
	{
		auto ignoreFlag = std::make_shared<bool>(false);
		auto ignoreFlagWeak = std::weak_ptr{ ignoreFlag };

		pending.emplace("Starting " + resource->GetName(), [loadScripts, ignoreFlag]()
		{
			if (*ignoreFlag)
			{
				return;
			}

			loadScripts();
		});

		resource->OnStop.Connect([ignoreFlagWeak]()
		{
			auto flag = ignoreFlagWeak.lock();

			if (flag)
			{
				*flag = true;
			}
		});
	}
}
}
