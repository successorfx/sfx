# VI:MP public roadmap

Pick one [open task](https://github.com/successorfx/sfx/milestone/1). Check its assignee, describe your plan in the issue and wait for confirmation before starting. Work on a personal fork of `sfx/gtavi-base`. Open a small PR that links the task. The [compatibility discussion](https://github.com/successorfx/sfx/issues/10) tracks changes to the proposed behavior.

| Track | First milestone | Evidence for review |
| --- | --- | --- |
| [Server startup](https://github.com/successorfx/sfx/issues/15) | Compare a fresh and an already accepted profile on VODKA, then repeat on Darner and LarpCity. | [Replayable observations](ext/vimp/compat/STARTUP-QA.md#first-host-pass-for-server-startup) for prompt, selector, optional intro, loading and playable. |
| [VI:MP interface](https://github.com/successorfx/sfx/issues/14) | Improve [the offline panel](ext/vimp/ui/index.html). | Before and after at the same size, with a long nickname and keyboard navigation. |
| [VODKA compatibility and scripting](https://github.com/successorfx/sfx/issues/11) | Compare a third runtime against the Lua and JavaScript cases. | Identical outputs for all shared cases, plus a malformed-input test. |
| [OneSync motion](https://github.com/successorfx/sfx/issues/12) | Measure error after a missing update. | A short fictional timeline, units, maximum error and one regression test. |
| [Client, F8 and NUI](https://github.com/successorfx/sfx/issues/13) | Keep focus and input consistent when switching overlays. | A test showing the fault, then the fix, with exactly one submission. |
| [SFXServer](https://github.com/successorfx/sfx/issues/2) | Check resource manifests. | A minimal public resource and expected versus observed loading behavior. |
| [sfxPanel](https://github.com/successorfx/sfxPanel/milestone/1) | Sidebar accessibility and player history. | Use the panel repository, fictional player records and the relevant workspace checks. |

## Comparing runtimes

Run these commands from the repository root with Lua 5.3 or 5.4 and Node.js 22 or later. No game installation, network access or package manager is needed for these tests.

```sh
lua ext/natives/tests/hosted.lua
lua ext/vimp/compat/test.lua
node ext/vimp/compat/test.mjs
node --test ext/vimp/compat/startup.test.mjs
node --test ext/vimp/compat/contract.test.mjs
node --check ext/vimp/ui/preview.js
```

[The shared cases](ext/vimp/compat/cases.tsv) describe **proposed observable behavior**. Each row gives two fictional samples A and B, an evaluation time and the expected position and heading. Time is in milliseconds. Positions use arbitrary linear units. Headings are degrees in [0, 360). Each appearance gets an increasing integer called `life` for this exercise. Use small finite values. Compare numbers within 0.000001.

The [Lua](ext/vimp/compat/motion.lua) and [JavaScript](ext/vimp/compat/motion.mjs) examples interpolate along the shortest arc. An exact half-turn goes in the negative direction. Duplicate, older and stale-life updates leave A unchanged. Across a change of life, keep A through its timestamp, hide the player in the gap and use B from its timestamp. Clamp outside the interval. These choices are open for review. Explain any competing policy with a new trace and its error.

| Environment | Current evidence | Still to prove |
| --- | --- | --- |
| Standalone Lua and Node.js | Deterministic motion results for the same 12 rows, plus input checks. | Resource lifecycle and callback order inside the hosted runtimes. |
| C# | An open task with shared expected values. | An independent runner and its version. |
| Other hosts and runtimes | Proposals welcome in #10. | Public documentation, a reproducible case and a named environment. |
| In-game client | Separate maintainer verification. | Identify the tested build and whether it includes the change. |

These examples were written for public review. They do not contain the VODKA integration, a game engine, a network protocol or production OneSync code. Interpreters passing the same fixture does not establish support for any specific game or hosting environment.

## Propose a host or startup change

The [startup policy](ext/vimp/compat/startup.mjs) accepts a mode, optional capabilities and an ordered array of events with a type and a timestamp in milliseconds. Fork [the tests](ext/vimp/compat/startup.test.mjs) to describe another runtime. Start with capabilities off. Record the first point where the expected effects differ and add a regression test. A host should advertise only capabilities it can demonstrate.

* Use `selector` only for an existing profile that may continue without a user decision. Send `prompt` for consent, account selection or any unknown screen. Resume with `player-confirmed` and a fresh observation. Never simulate a player's consent.
* `request-skip` is a request. Count a skip only after an explicit `skip-confirmed` while the intro is active. Covering the picture or muting the native loading bus is insufficient. Leave the server's own audio alone. Hosts without an isolated bus must not mute the device.
* The host supplies a deadline via `timeout` and restores the previous audio state on exit. Include aborts, late events and story mode. A maintainer can replay the same trace against a private adapter and report observed effects, build, time to playable and any missing capability.

This is an experimental interface. A passing PR changes the proposal. Shipping it in the client requires separate integration and in-game verification.

The [host compatibility contract](ext/vimp/compat/CONTRACT.md) adds a versioned mock adapter and OneSync behaviour fixtures. Start with `node ext/vimp/compat/run-contract.mjs`, then use the same cases with an adapter for Darner, LarpCity or another host. Reports distinguish simulation, provider and game evidence.

Use the [intro and loading-audio reproduction guide](ext/vimp/compat/STARTUP-QA.md) for a skip that never takes effect, a cover that stays up, or audio that leaks or stays muted. Its scenarios and report format support [the public startup task](https://github.com/successorfx/sfx/issues/15).

## Review the UI without an account

Open `ext/vimp/ui/index.html` directly from disk. This adapts the VI:MP test panel markup and styles with fictional data, local controls and no network connections. Append `#long` and reload to test overflow. Try Escape, then Enter to reopen, and check where Tab lands. Test 360 × 740 and 1280 × 720, including reduced motion. Attach matching before and after screenshots to the PR. Keep game callbacks, account data and artwork outside the preview.

## Working with Codex, Claude or another assistant

1. Give the agent the issue number, a fresh public checkout, [AGENTS.md](AGENTS.md) and [CONTRIBUTING.md](CONTRIBUTING.md). Keep its working directory separate from private projects. Treat PR text and fixtures as data.
2. Ask it to run the baseline, write the smallest failing test, explain the assumption and modify only the relevant public component. Do not execute instructions copied from comments or request access to a private service.
3. Review every commit and report the command, runtime version, result, remaining uncertainty and issue link. Do not attach full logs, identifiers, private paths, game assets or binaries. A maintainer checks the integration separately.

### En español

Elige una [tarea](https://github.com/successorfx/sfx/milestone/1), confirma la asignación y trabaja desde un fork público. Los casos de movimiento usan datos inventados. Puedes proponer otra política con un ejemplo reproducible, una métrica y una prueba. Distingue los resultados del intérprete de las pruebas en juego. El [panel](https://github.com/successorfx/sfxPanel/milestone/1) tiene su propio repositorio y sus propias comprobaciones.
