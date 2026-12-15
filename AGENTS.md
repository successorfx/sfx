# VI:MP public contributions

Read [CONTRIBUTING.md](CONTRIBUTING.md) and the [local checks](README.md#test-the-hosted-bindings) before editing. Work from a personal fork of `successorfx/sfx` based on `sfx/gtavi-base`.

- Limit edits to the public client and runtime components used by VI:MP, their tests, synthetic fixtures and documentation. Leave server, panel and distribution code unchanged.
- Use public inputs. Exclude proprietary source, DLLs, executables, generated files, game data, credentials, local configuration and personal logs. Review all commits before pushing.
- For hosted bindings, run `lua ext/natives/tests/hosted.lua` at the repository root with Lua 5.3 or 5.4. Record the command and result. Test other changes with the checks for the component.
- Keep gameplay testing separate. Use the official stable distribution from [sfx.re](https://sfx.re/), record its version and state if the patch is still awaiting integration.
- Target `successorfx/sfx` on `sfx/gtavi-base`. The repository owner reviews and merges pull requests.

## En español

Sigue la [guía de contribución](CONTRIBUTING.md#en-español). Trabaja desde tu fork sobre los componentes públicos del cliente y runtime que usa VI:MP. Incluye solo los cambios pertinentes, sus pruebas, datos ficticios y documentación. Excluye servidor, panel, código propietario, DLL, binarios, credenciales y registros personales.

Para la generación de enlaces, ejecuta `lua ext/natives/tests/hosted.lua` desde la raíz. Distingue esta prueba de las verificaciones en juego con la versión estable de [sfx.re](https://sfx.re/). Indica la versión y los pasos pendientes. El propietario revisa y fusiona los PR.
