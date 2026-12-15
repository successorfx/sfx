import test from 'node:test';
import assert from 'node:assert/strict';
import { simulate } from './startup.mjs';

const all = { continueProfile: true, skipIntro: true, nativeBus: true };
const trace = (...types) => types.map((type, i) => ({ type, at: i * 200 }));
const run = (...types) => simulate('server', all, trace(...types));
const actions = result => result.effects.map(event => event.action);
const flow = ['selector', 'selector', 'intro', 'intro', 'skip-confirmed', 'loading', 'playable'];

test('server starts once and restores the original audio state', () => {
  const result = run(...flow);
  assert.equal(result.skipped, true);
  assert.deepEqual(actions(result), ['continue-existing-profile', 'show-loading',
    'mute-native-loading', 'request-skip', 'restore-native-audio', 'hide-loading']);
  assert.equal(result.effects[0].at, 0);
});
test('story has no effects', () => assert.deepEqual(actions(simulate('story', all, trace(...flow))), []));
test('optional capabilities are independent', () => {
  const result = simulate('server', {}, trace(...flow));
  assert.equal(result.skipped, false);
  assert.deepEqual(actions(result), ['show-loading', 'hide-loading']);
});
test('a late acknowledgment cannot turn a covered intro into a successful skip', () => {
  assert.equal(run('intro', 'loading', 'skip-confirmed', 'playable').skipped, false);
});
test('a required prompt waits for the player and a fresh event', () => {
  assert.deepEqual(actions(run('prompt', 'selector', 'intro', 'player-confirmed')), []);
  assert.equal(run('prompt', 'selector', 'player-confirmed', 'selector').effects[0].at, 600);
  assert.deepEqual(actions(run('loading', 'prompt', 'timeout')), ['show-loading', 'mute-native-loading',
    'hide-loading', 'restore-native-audio']);
});
for (const end of ['abort', 'timeout', 'playable']) {
  test(end + ' cleans up exactly once without an intro', () => {
    assert.deepEqual(actions(run('loading', end, 'intro', 'playable')),
      ['show-loading', 'mute-native-loading', 'restore-native-audio', 'hide-loading']);
  });
}
test('reject out of order time', () => {
  assert.throws(() => simulate('server', all, trace('selector', 'intro').reverse()), RangeError);
});
