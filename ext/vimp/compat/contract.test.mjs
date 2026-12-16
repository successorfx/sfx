import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { createAdapter } from './mock-adapter.mjs';
import { replayReplication } from './replication.mjs';
import { checkContract, scenarios } from './run-contract.mjs';

const report = await checkContract(createAdapter());
for (const fixture of [...scenarios.startup, ...scenarios.audio, ...scenarios.replication]) {
  test(fixture.id, () => {
    assert.deepEqual(report.cases.find(entry => entry.id === fixture.id), { id: fixture.id, result: 'passed' });
  });
}

test('a provider without optional capabilities reports unsupported cases', async () => {
  const adapter = { ...createAdapter(), capabilities: ['startup', 'replicas'] };
  const partial = await checkContract(adapter);
  assert.deepEqual(partial.cases.find(row => row.id === 'startup-profile-prompt'), {
    id: 'startup-profile-prompt', result: 'unsupported', missing: ['continueProfile'],
  });
  assert.deepEqual(partial.cases.find(row => row.id === 'late-join-seat-before-car'), {
    id: 'late-join-seat-before-car', result: 'unsupported', missing: ['seats'],
  });
  assert.deepEqual(partial.cases.find(row => row.id === 'audio-without-isolated-control'), {
    id: 'audio-without-isolated-control', result: 'unsupported', missing: ['loadingAudio'],
  });
  assert.equal(partial.cases.find(row => row.id === 'vehicle-owner-a-b-a').result, 'passed');
});

test('a provider that also mutes server audio fails the loading audio case', async () => {
  const adapter = createAdapter();
  const observe = adapter.observeLoadingAudio;
  adapter.observeLoadingAudio = input => observe(input).map(row =>
    row.native === 'muted' ? { ...row, server: 'muted' } : row);
  const failed = await checkContract(adapter);
  assert.deepEqual(failed.cases.find(row => row.id === 'audio-isolated-through-playable'), {
    id: 'audio-isolated-through-playable', result: 'failed', code: 'audio-observation',
  });
  assert.equal(failed.cases.find(row => row.id === 'audio-without-isolated-control').result, 'passed');
});

test('a mismatching observation fails and an adapter error omits host details', async () => {
  const wrong = { ...createAdapter(), observeReplicas: () => [] };
  const result = await checkContract(wrong);
  assert.deepEqual(result.cases.find(row => row.id === 'vehicle-owner-a-b-a'), {
    id: 'vehicle-owner-a-b-a', result: 'failed', code: 'replica-observation',
  });

  const broken = { ...createAdapter(), runStartup() { throw new Error('fictional host details'); } };
  const failed = await checkContract(broken);
  assert.equal(failed.cases[0].code, 'adapter-error');
  assert.doesNotMatch(JSON.stringify(failed), /fictional host details/);
});

test('rejects invalid descriptor versions and invalid fixture values', async () => {
  await assert.rejects(checkContract({ ...createAdapter(), contractVersion: 2 }), /descriptor/);
  assert.throws(() => replayReplication([{ type: 'session', session: 0 }]), /session/);
  assert.throws(() => replayReplication([
    { type: 'pose', session: 1, id: 'car', life: 1, view: 1, owner: 'a', epoch: 1, seq: 1, x: Infinity },
  ]), /position/);
});

test('the mock detects lifecycle effects in the wrong order', () => {
  const { observeReplicas } = createAdapter();
  const actor = { type: 'show', kind: 'actor', model: 'player', id: 'actor', life: 1, owner: 'a', epoch: 1, x: 0 };
  assert.throws(() => observeReplicas([actor, actor]), /Duplicate replica/);
  assert.throws(() => observeReplicas([
    actor, { type: 'seat', id: 'actor', life: 1, vehicle: { id: 'car', life: 1, slot: 1 } },
  ]), /Seat destination missing/);
});

test('a burst retains only the latest accepted pose for each replica', () => {
  const [session, enter] = scenarios.replication.find(row => row.id === 'vehicle-owner-a-b-a').events;
  const { id, life, view, owner, epoch } = enter;
  const samples = Array.from({ length: 1024 }, (_, i) =>
    ({ type: 'pose', session: 1, id, life, view, owner, epoch, seq: i + 1, x: i }));
  const effects = replayReplication([session, enter, ...samples]);
  assert.deepEqual(effects.map(effect => effect.type), ['reset', 'show', 'pose']);
  assert.deepEqual(effects[2], { type: 'pose', id, life, x: 1023 });
});

test('the command prints the same report when the mock is selected explicitly', () => {
  const command = fileURLToPath(new URL('./run-contract.mjs', import.meta.url));
  const adapter = fileURLToPath(new URL('./mock-adapter.mjs', import.meta.url));
  const output = execFileSync(process.execPath, [command, '--adapter', adapter], { encoding: 'utf8' });
  assert.deepEqual(JSON.parse(output), report);
});
