# Reproduce intro and loading-audio failures

Use the [startup issue](https://github.com/successorfx/sfx/issues/15) for reproduction notes and the [adapter contract](CONTRACT.md) for executable cases. Try one scenario on the mock. Then repeat its observable steps in Darner, LarpCity or another named host using its documented interfaces and a disposable profile. Use the same build and settings for before and after runs.

```sh
node ext/vimp/compat/run-contract.mjs
node ext/vimp/compat/run-contract.mjs --adapter ./my-adapter.mjs
node --test ext/vimp/compat/contract.test.mjs
```

## First host pass for server startup

Use your own title and a disposable local profile. Keep the title, runtime revision and profile conditions comparable across VODKA, Darner and LarpCity. Start with one host. Use a normal offline Story run as a control, then try the same conditions with an available VI:MP test build when verifying an actual server join.

1. With an unaccepted profile, record when the legal prompt appears and when you accept it yourself. Observe whether a loading cover obscures it and whether the next screen advances only after the actual decision. Leave account and consent screens interactive.
2. With the same already accepted profile, record the existing-profile selector, splash or intro, native loading, and the moment camera and input are ready. If the runtime exposes a documented way to continue an existing profile or skip an optional intro, compare it on and off. Record only what actually disappeared. Keep the intro separate from the legal prompt and the server loading screen.
3. Copy [the startup trace template](startup-trace.example.json) to a scratch file and enter observed events in milliseconds from launch. Set `observedIn` to `offline-game` for the offline run, even when replaying it against `policyMode: "server"`. Reserve `server-game` for a run that actually used VI:MP to join a server. Fill the public build labels and mark `profile` as `fresh` or `existing`. Write `skip-confirmed` only when the runtime confirms the optional intro skip. Start with `capabilities: []` and add a control only after verifying it on that exact runtime build.

```sh
node ext/vimp/compat/replay-startup.mjs ext/vimp/compat/startup-trace.example.json
node ext/vimp/compat/replay-startup.mjs ./my-startup-trace.json
```

The report preserves the observation and shows the public policy's predicted actions. The replay needs only Node.js 22+ and runs offline. It cannot change a running title. For the first adapter, map observed states from the runtime's documented extension interface to these events. Record the earliest visible screen the interface can observe. If its callback starts after the splash or prompt, leave those capabilities off and record the early screens manually. Keep the client policy shared across runtimes and put runtime-specific observation and optional actions in the adapter. A running VI:MP test build with that adapter is needed to verify the result during a server join.

## What to check

| Test | Reproduction and success criteria |
| --- | --- |
| Intro request, picture covered, no confirmation | Start a server session. Note when the native intro actually started, when the loading screen covered it, and whether the host confirmed it stopped. A covering screen and a skip request leave the skip unconfirmed. Verify the cover clears when the character, camera and input are ready. See `intro-request-without-confirmation`. |
| No intro or a late event | Repeat with a run whose first observable transition is native loading. Try a delayed confirmation after loading or after the attempt times out. The host should keep following the current stage and clean up once. See `loading-without-intro` and `intro-after-deadline`. |
| Required decision and retry | Run a profile with a prompt that requires the player. Verify the player can see it and that progress resumes from a fresh host observation after they decide. Cancel a first attempt while the cover is visible, start a second, and check that a callback from the first leaves the second attempt's cover and audio alone. Run Story as a control. See `prompt-requires-fresh-loading-event` and `story-remains-local`. The two-attempt run is a host-side check. |
| Separate audio paths | Use a known, disposable server loading sound or a consented test tone you own. Observe native loading, server loading and ordinary game audio separately before the cover, during loading and after control returns. The server sound continues when the native loading route is muted. Verify regular game sound after control returns. Repeat with no server loading sound to identify what the host itself plays. See `audio-isolated-through-playable`. |
| Restoration and fallback | Cancel or let the attempt time out and check that the audio routes return to their previous state. Repeat with the native route already muted. If the host can only mute the whole process or output device, leave `nativeBus` disabled and verify that it makes no global mute. See `audio-restores-previous-state-on-abort`, `audio-restores-on-timeout` and `audio-without-isolated-control`. |

Use `loadingAudio` only when the adapter can read back the state of all three paths or their documented equivalents. `enabled` describes a path's mute state. A path can be enabled while it has nothing to play. A single device meter measures the mix. Include a separate listening observation or isolated indicator for each path when reporting audible behaviour. Keep the system volume and device settings intact.

## Report one failure

Include the scenario name, public host and game build labels, whether the run was cold or warm, mode, capabilities, earliest divergence and expected result. Report approximate milliseconds from the start of the attempt and identify the observation as `simulation`, `provider` or `game`. Here is a fictional example.

| Relative time | Observation |
| --- | --- |
| 800 ms | Native intro detected. The host requested a skip and the loading screen covered the picture. |
| 1,400 ms | Native loading began. The host never confirmed the requested skip. First divergence. The UI had marked the intro as skipped. |
| 2,100 ms | Server loading sound remained audible. Native and game routes were reported separately. |
| 3,050 ms | Game input was restored and the cover closed. |

Attach the small contract report or a typed summary with the same fields. Use synthetic times, routes and IDs for an automated regression. Keep proprietary files, game footage and audio, memory addresses, device identifiers, user settings, full logs and account details out of GitHub. Start from the first stage where observed and expected behaviour differ. A fix to the simulator can be reviewed in a fork. Host changes use the host's public extension interface and can be retested privately by the maintainers.

## En español

1. Reproduce por separado el salto real de la intro, la pantalla que tapa la imagen y la recuperación del control. Marca el salto como confirmado únicamente si el ejecutor lo confirma.
2. Distingue música de la carga nativa, sonido de carga del servidor y audio normal al jugar. Prueba cancelación, tiempo de espera, reintento y modo Historia. Si solo puedes silenciar todo el proceso o el dispositivo, deja `nativeBus` desactivado.
3. En la [tarea pública](https://github.com/successorfx/sfx/issues/15), indica revisión, capacidades, primer fallo y resultado esperado con tiempos relativos. Usa un resumen escrito o el JSON pequeño. Conserva los archivos del juego, el audio original, las trazas y el código interno en privado.
