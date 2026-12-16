import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { replayStartupTrace } from './replay-startup.mjs';

const example = JSON.parse(await readFile(new URL('./startup-trace.example.json', import.meta.url), 'utf8'));

test('a consent prompt stays visible until a player decision and a new stage observation', () => {
  const events = [
    { at: 1, type: 'prompt' },
    { at: 2, type: 'loading' },
    { at: 3, type: 'player-confirmed' },
    { at: 4, type: 'loading' },
    { at: 5, type: 'playable' },
  ];
  const result = replayStartupTrace({ ...example, observedIn: 'offline-game', events });
  assert.equal(result.observation.observedIn, 'offline-game');
  assert.deepEqual(result.observation.events, events);
  assert.deepEqual(result.simulation.effects, [
    { at: 4, action: 'show-loading' },
    { at: 5, action: 'hide-loading' },
  ]);
});

test('each host can request an optional intro skip without claiming it was observed', () => {
  for (const host of ['VODKA', 'Darner', 'LarpCity']) {
    const trace = { ...example, host, profile: 'existing', capabilities: ['skipIntro'] };
    const result = replayStartupTrace(trace);
    assert.ok(result.simulation.effects.some(effect => effect.action === 'request-skip'));
    assert.equal(result.simulation.skipped, false);
    assert.deepEqual(replayStartupTrace({ ...trace, policyMode: 'story' }).simulation.effects, []);
  }
});

test('rejects unknown fields, unofficial event labels and decreasing timestamps', () => {
  assert.throws(() => replayStartupTrace({ ...example, notes: 'local log' }), TypeError);
  assert.throws(() => replayStartupTrace({ ...example, hostBuild: '/local/path' }), TypeError);
  assert.throws(() => replayStartupTrace({ ...example, events: [{ at: 1, type: 'auto-accept' }] }), TypeError);
  assert.throws(() => replayStartupTrace({ ...example, events: example.events.toReversed() }), RangeError);
});
