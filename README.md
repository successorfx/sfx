# VI:MP · Client and SFXServer

**SuccessorFX · Public pre-alpha**

VI:MP lets communities run their own GTA VI servers. This is the public development branch for the client and SFXServer, our adaptation of CitizenFX and FXServer. If you want to play, [download VI:MP](https://sfx.re/). If you run a server, start with the [server builds](https://docs.sfx.re/artifacts).

[VI:MP](https://sfx.re/) · [Servers](https://sfx.re/servers) · [Docs](https://docs.sfx.re/) · [Server builds](https://docs.sfx.re/artifacts) · [Forum](https://forum.sfx.re/)

## Help build VI:MP

[Choose a task](https://github.com/successorfx/sfx/issues) · [Contribution guide](CONTRIBUTING.md) · [Work on sfxPanel](https://github.com/successorfx/sfxPanel)

| Area | Start here | A useful first change |
| --- | --- | --- |
| Client | [Resource lifecycle](code/components/citizen-resources-client/src/Component.cpp) and [scripting](code/components/citizen-scripting-core/src/ResourceScriptingComponent.cpp) | Test resource startup when game initialization arrives late. |
| SFXServer | [Game names](code/components/citizen-server-impl/include/GameNames.h) and [manifest handling](code/components/citizen-server-impl/src/ServerResources.cpp) | Cover a manifest that targets another game. |
| Resources | [Game identification](code/components/citizen-scripting-core/src/MetadataScriptFunctions.cpp) | Show how a resource can identify its runtime on each side. |

### Filter F8 output

Type a word in **Filter** to search both messages and channel names. To isolate
one source, use `channel:servidor` or `channel:cliente`. Add words after the
channel to search only its messages. For example, `channel:script:chat joined`
shows matching join messages from the chat script. Clear the filter to see
all lines again. Filtering only changes what the console displays.

The [filter](code/components/conhost-v2/include/ConsoleLogFilter.h) uses C++17
and the standard library. Run the [client tests](code/tests/client/TestConsoleLogFilter.cpp)
with the Catch2 tag `[console]`. Use synthetic channel names and messages in
regression tests.

### What you can test

The server recognizes `gamename gta6` and the manifest declaration `game 'gta6'`. Run the [game-name cases](code/tests/server/TestGameNames.cpp) with the Catch2 filter `[vimp]` in the server test target. An unsupported game build constraint must fail explicitly.

In the hosted client build, define `SFX_VIMP` alongside `IS_LAUNCHER` for the public client paths. The client reports `gta6` through `GetGameName()`. The server reports `fxserver` through that same native, so server resources should read the `gamename` convar instead.

This branch covers components and tests. The release host and production services are distributed separately. Building the public components alone does not produce a playable VI:MP client. Use synthetic fixtures for pull requests and note exactly what you tested.

### Colabora en español

[Elige una tarea](https://github.com/successorfx/sfx/issues), crea un fork de SuccessorFX y abre tu PR contra **`successorfx/sfx` → `sfx/gtavi-base`**. Aceptamos explicaciones en español o inglés. Para cambios de interfaz de administración, ve a [sfxPanel](https://github.com/successorfx/sfxPanel).

## Upstream and licensing

This independent project builds on [CitizenFX](https://github.com/citizenfx/fivem). Thanks to the FiveM, RedM and FXServer contributors. The upstream [license](LICENSE) describes the applicable Creator Platform terms and the specific paths covered by the GNU Library General Public License. See the [third-party notices](THIRD_PARTY_NOTICES.md) for additional terms.
