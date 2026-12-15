/*
 * This file is part of the Cfx project - https://cfx.re/
 *
 * See LICENSE in the root of the source tree for information
 * regarding licensing.
 */

#pragma once

#include <ServerInstanceBase.h>
#include <state/ServerGameStatePublic.h>

namespace fx
{
inline fwRefContainer<ServerGameStatePublic> TryGetServerGameState(ServerInstanceBase* instance)
{
	const auto& registry = instance->GetInstanceRegistry();
	// Keep a reference for the caller even if the provider is detached during a callback.
	return registry->GetInstance(Instance<ServerGameStatePublic>::ms_id);
}
}
