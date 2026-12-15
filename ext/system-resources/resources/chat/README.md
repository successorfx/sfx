# Chat

## Test chat input

Use Node.js 20 or newer. Install the dependencies from this directory with
`yarn install --frozen-lockfile`. Run `yarn test` or `npm test`.
Build the UI with `yarn webpack --mode production`.

The tests run the component's TypeScript with simulated timers and an in-memory
NUI callback. They require no game files, account or running server.

For a separate in-game check, open chat with T, type a short message and press
Enter. A second player should see it once. Reopen chat, type a draft and press
Escape. Check that the draft stays private and that the game regains focus.
When using an input method editor, confirm a candidate before submitting.
