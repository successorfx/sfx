# Client script startup

From the repository root in an x64 Developer Command Prompt for Visual Studio 2022,
use the bundled Catch2 sources to run the client startup tests independently.

```bat
cl /nologo /std:c++17 /EHsc /DSFX_STANDALONE_SCRIPT_START /Icode\vendor\catch2\include code\tests\client\TestResourceScriptStart.cpp code\vendor\catch2\src\catch_amalgamated.cpp /Fe:script-start.exe
script-start.exe "[script-start]"
```

The same cases run with the `[script-start]` filter in the client test target.
The standalone define skips the client precompiled header.

| Input | Expected result |
| --- | --- |
| Missing game initialization or network still pending | One queued start. Two ready notifications run it once. |
| Stop and restart before readiness | Only the new run starts. |
| Network already initialized | Immediate start without a queue entry or stop listener. |

The tests call the client's `StartResourceScripts` helper. A synthetic event and
FIFO queue stand in for the game loop. This covers the decision to defer, the
queued callbacks and cancellation. It does not exercise the frame budget,
concurrent dispatch, the Lua runtime or a game session.

## En español

Ejecuta los dos comandos desde la raíz en la consola x64 de Visual Studio 2022.
Deben pasar los tres casos. La prueba simula los avisos de inicio y parada.
Para ampliar la cobertura, prueba dos recursos en la misma cola y detén solo
uno antes de que la red esté lista. Comprueba qué recurso arranca.
