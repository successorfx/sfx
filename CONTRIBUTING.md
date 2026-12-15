# Contribute to VI:MP client and runtime

The VI:MP pre-alpha welcomes English and Spanish contributions. Keep each change within the public client or runtime components used by VI:MP, their tests, synthetic fixtures and documentation. Server and panel changes are outside this scope.

For a scoped task, start at the [public roadmap](https://github.com/successorfx/sfx/issues/17). Follow [AGENTS.md](AGENTS.md) for reservations, dependencies and PR evidence. For other work, follow the issue process below.

1. Choose an [open issue](https://github.com/successorfx/sfx/issues) and comment with the change you intend to test. Open a proposal first for larger features.
2. Fork **successorfx/sfx**. If GitHub shows an upstream fork, check the base repository and fetch **sfx/gtavi-base** from SuccessorFX before starting.
3. Create a topic branch from **sfx/gtavi-base**. Keep the change small enough to test independently.
4. Run the checks for your component, including the [hosted bindings test](README.md#test-the-hosted-bindings) for generator changes, and add a regression case when fixing a bug. Describe any runtime checks you could not run.
5. Open a pull request with **successorfx/sfx** as the base repository and **sfx/gtavi-base** as the base branch. Link the issue, describe the observed result and include the commands you ran. The SuccessorFX repository owner reviews and merges changes.

Use synthetic data and code you have permission to share. Exclude proprietary code, DLLs, executables, game assets, binary distributions, account data, private patches, local configuration and full logs. Check each commit before pushing to your fork, including files removed later. Report sensitive problems privately to the project maintainers. Preserve upstream notices and the [applicable license](LICENSE).

## En español

Limita tu propuesta a los componentes públicos de cliente y runtime que usa VI:MP, con sus pruebas, datos ficticios y documentación. Deja fuera servidor, panel, código propietario, DLL, ejecutables, archivos de juego, configuraciones y datos personales. Revisa cada commit antes de publicarlo.

Comenta en la tarea y confirma que tu PR apunta a **successorfx/sfx** y a la rama **sfx/gtavi-base**. Indica qué cambiaste, cómo lo probaste y qué falta por comprobar. El propietario de SuccessorFX revisa y fusiona los cambios. Para colaborar basta con un fork personal.
