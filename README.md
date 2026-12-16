# VI:MP · Client and runtime

**SuccessorFX · Public pre-alpha**

This branch accepts contributions to the public client and runtime components used by VI:MP. You can work on these components and run the test below with a public fork. For a playable client, install the stable release from [sfx.re](https://sfx.re/).

[VI:MP](https://sfx.re/) · [Servers](https://sfx.re/servers) · [Docs](https://docs.sfx.re/) · [Forum](https://forum.sfx.re/)

## Help build VI:MP

[Roadmap and starter tasks](ROADMAP.md) · [Runtime and OneSync discussion](https://github.com/successorfx/sfx/issues/10) · [Shared test cases](ext/vimp/compat/cases.tsv)

[Choose a task](https://github.com/successorfx/sfx/issues) · [Contribution guide](CONTRIBUTING.md) · [Agent instructions](AGENTS.md)

| Area | Start here | A useful first change |
| --- | --- | --- |
| Client | [Resource lifecycle](code/components/citizen-resources-client/src/Component.cpp) and [scripting](code/components/citizen-scripting-core/src/ResourceScriptingComponent.cpp) | Extend the [startup tests](code/tests/client/ResourceScriptStart.md) to cover two resources waiting together. |
| Client UI | [F8 console](code/components/conhost-v2/src/ConsoleHostGui.cpp) and [chat](ext/system-resources/resources/chat/html/App.vue) | Check how focus returns to the game when the player closes chat. |
| Runtime | [Hosted bindings](ext/natives/README.md#generate-vimp-client-bindings) and [test](ext/natives/tests/hosted.lua) | Add a synthetic declaration to check which bindings the client receives. |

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

### Test the hosted bindings

From the repository root, use a standard Lua 5.3 or 5.4 interpreter.

```sh
lua ext/natives/tests/hosted.lua
```

The test feeds seven synthetic declarations to the public generator. It checks Lua syntax and verifies that the Lua wrappers and C++ metadata select the same four declarations. Expected output is `hosted: 4 of 7 declarations selected in both outputs`.

In a hosted client build, define `SFX_VIMP` alongside `IS_LAUNCHER` for the public client paths. The client reports `gta6` through `GetGameName()`. In-game behavior requires separate testing with the official distribution. Report which version you tested and whether it included your change.

### Colabora en español

[Elige una tarea](https://github.com/successorfx/sfx/issues) de cliente o runtime público, crea un fork y abre tu PR contra **`successorfx/sfx` → `sfx/gtavi-base`**. El propietario revisa y fusiona los cambios. Excluye código propietario, DLL, servidor y panel.

Con Lua 5.3 o 5.4, ejecuta `lua ext/natives/tests/hosted.lua` desde la raíz. La prueba verifica que ambos generadores elijan las mismas cuatro declaraciones de las siete propuestas. Las pruebas en juego se realizan por separado con la versión estable de [sfx.re](https://sfx.re/).

## Upstream and licensing

This independent project builds on [CitizenFX](https://github.com/citizenfx/fivem). Thanks to the FiveM, RedM and FXServer contributors. The upstream [license](LICENSE) describes the applicable Creator Platform terms and the specific paths covered by the GNU Library General Public License. See the [third-party notices](THIRD_PARTY_NOTICES.md) for additional terms.
