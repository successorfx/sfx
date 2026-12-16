# Host compatibility contract v1

Run the public simulator from a checkout of this PR with Node.js 22 or later. It uses fictional events, needs no package install and opens no network connection.

```sh
node ext/vimp/compat/run-contract.mjs
node --test ext/vimp/compat/contract.test.mjs
```

The default report identifies `mock` and stage `simulation`. It should list 18 passing scenarios. The test suite also checks invalid input, missing capabilities, mismatching results and command-line use. The [fixtures](contract-cases.json) are plain JSON for use from other languages.

## Try an adapter for VODKA, Darner or LarpCity

Develop the adapter against the documented extension interface of the exact host version you have. Start with one available capability and a disposable test session. Record the host revision and the public test commit in the PR. Mark an unavailable observation as unsupported by leaving its capability out. The same runner accepts a local JavaScript module.

```sh
node ext/vimp/compat/run-contract.mjs --adapter ./my-adapter.mjs
```

For a first pass against a real title, [record and replay an observed startup trace](STARTUP-QA.md#first-host-pass-for-server-startup). Keep the offline control and observations from a real VI:MP server join distinct.

Use the [mock adapter](mock-adapter.mjs) as the module template. Export `createAdapter()` from your module. It can return its descriptor synchronously or in a promise.

| Field | Value |
| --- | --- |
| `contractVersion` | `1`. |
| `host`, `version` | Public labels such as `Darner` and a public release or short revision. Up to 48 characters made from letters, numbers, spaces, periods, underscores, plus and hyphens. Start with a letter or number. |
| `stage` | `simulation` for fabricated observations, `provider` for observations through a host interface, or `game` for observations through a running title. Choose the stage demonstrated by this run. |
| `capabilities` | Array of supported names. Use `startup` for the event contract, plus any of `continueProfile`, `skipIntro` and `nativeBus` the adapter can verify. Add `loadingAudio` when the adapter can observe audio routes under `startup`. Use `replicas` for replica lifecycle, pose and owner changes, and add `seats` if it can observe seat application. |

Implement the method for each capability you advertise. The runner executes cases in sequence. Each method starts a fresh test with isolated state, completes its own cleanup and may return a promise. The adapter receives inputs only. Expected outputs stay in the runner.

- **`runStartup({ mode, capabilities, events })`** returns `{ effects, skipped, phase }`. The ordered array of effects carries `{ at, action }`. Here `at` is the input's relative millisecond timestamp. Label an observed effect with the input that caused it. Record actual elapsed time separately if useful. Use the same startup actions as the [existing policy](startup.mjs). Respect the per-case capability flags even when the host can do more. Treat a prompt as a player decision. Report a skip only after the host observes confirmation. Keep muting local to a supported native audio bus and restore it during cleanup.
- **`observeLoadingAudio({ mode, capabilities, events, initial, probes })`** returns an ordered array of `{ at, native, server, gameplay }`. Each route is `enabled` or `muted`. Set the three initial route states in the test session and observe them at each probe time after applying any effects for that timestamp. `loadingAudio` is optional and can be used without `nativeBus` to test the fallback. See the [startup and audio reproduction guide](STARTUP-QA.md).
- **`observeReplicas(effects)`** applies the authorized effects in order, then reads the actual replicas and returns their normalized view sorted by `id`. Each item has `{ id, life, kind, model, owner, epoch, x, seat }`. Report `owner: null` for no controller and `seat: null` when unseated. An occupied seat is `{ id, life, slot }` for the vehicle. Use a disposable world or the host's test interface. Observe creation, retirement and seats in that interface before reporting success.

The JSON report lists the declared capabilities and each case as `passed`, `unsupported` or `failed`. Unsupported cases list their missing capabilities. An exit code of 0 means at least one case passed with no failures. Code 1 means a case failed. Code 2 means invalid invocation, bad adapter descriptor or zero passing cases without a failure. The reported stage and any unsupported cases qualify the result. For a useful PR, attach the public revision, the command, the small JSON report and the first case that differs. Keep local filenames, account data, raw game logs and captured traffic out of the report.

## Replica cases

FXServer decides identity, authority and visibility. Hosted CitizenFX delivers the accepted view to the client and the host applies it to the game. Lua and UI consume that view. In this laboratory the [state model](replication.mjs) stands in for those decisions and emits abstract effects. The mock records their application. The fixtures define observable behaviour using invented values.

| Fixture input | Meaning |
| --- | --- |
| `session` | A new session number resets the view and drops queued poses. Events from earlier sessions are ignored. |
| `enter` and `leave` | A complete state arrives or a replica leaves scope. `id` identifies the logical entity, `life` changes when that ID is reused, and `view` increases on re-entry. Only the current view accepts updates. An entering state includes kind, model, controller, ownership epoch and position. |
| `owner` and `pose` | A transfer increases the epoch, including a transfer back to the same controller. A pose is accepted with the current controller, the current epoch and an increasing sequence. Position is a finite value on one fictional axis. |
| `seat` | An accepted seat change for an actor. It carries an independent sequence and the destination vehicle ID, vehicle life and a zero-based slot. Apply it when the matching vehicle is visible. Clear it on exit or scope loss and treat a replacement vehicle life separately. |

On the other side of the model, `reset` clears all replicas, `show` creates one from a complete state, `hide` retires it, `owner` changes the assigned controller, `pose` applies position, and `seat` attaches or releases a rider. Each targeted effect carries `id` and `life`. Apply it to that exact instance. The pose-burst case keeps the latest accepted pose per replica between lifecycle effects. It tests ordering and cleanup in memory. Report bandwidth and latency from a separate transport run if those are the subject of your PR.

The fixtures are suitable for comparing an adapter's observations. A simulator pass proves the example. A provider pass proves only the reported host interface. For a multiplayer result record the exact VI:MP build and pair the observations from two clients in staging. The public contract contains event semantics and a test interface. Deployment, production protocol and the private integration are handled by maintainers.

## En español

Ejecuta `node ext/vimp/compat/run-contract.mjs` para obtener el informe del simulador. Para probar Darner o LarpCity, usa `--adapter ./my-adapter.mjs` con un adaptador local para la revisión exacta de tu ejecutor. Anuncia solo las capacidades que puedas observar. El informe separa simulación, proveedor y juego, y marca los casos sin soporte. Prueba en un entorno desechable y comparte el resultado con datos ficticios.

Para fallos de intro o sonido, sigue la [guía de reproducción](STARTUP-QA.md#en-español).

FXServer conserva la decisión de autoridad y ámbito. El adaptador solo aplica la vista recibida. Los casos cubren entrada tardía, asiento antes del coche, regreso a ámbito, cambio de dueño A → B → A, relevo del NPC, reconexión y una ráfaga de poses.
