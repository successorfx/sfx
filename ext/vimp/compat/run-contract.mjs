import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { isDeepStrictEqual } from 'node:util';
import { createAdapter } from './mock-adapter.mjs';
import { replayReplication } from './replication.mjs';

export const scenarios = JSON.parse(await readFile(new URL('./contract-cases.json', import.meta.url), 'utf8'));
const optionalStartup = ['continueProfile', 'skipIntro', 'nativeBus'];
const supported = new Set(['startup', ...optionalStartup, 'loadingAudio', 'replicas', 'seats']);
const stages = ['simulation', 'provider', 'game'];
const label = value => typeof value === 'string' && /^[a-z0-9][a-z0-9 ._+-]{0,47}$/i.test(value);

function describe(adapter) {
  const { contractVersion, host, version, stage, capabilities } = adapter;
  if (contractVersion !== scenarios.contractVersion || !label(host) || !label(version) ||
      !stages.includes(stage) || !Array.isArray(capabilities) ||
      capabilities.some(item => !supported.has(item)) || new Set(capabilities).size !== capabilities.length ||
      (capabilities.includes('seats') && !capabilities.includes('replicas')) ||
      (capabilities.some(item => optionalStartup.includes(item)) && !capabilities.includes('startup')) ||
      (capabilities.includes('loadingAudio') &&
        (!capabilities.includes('startup') || typeof adapter.observeLoadingAudio !== 'function')) ||
      (capabilities.includes('startup') && typeof adapter.runStartup !== 'function') ||
      (capabilities.includes('replicas') && typeof adapter.observeReplicas !== 'function')) {
    throw new TypeError('Invalid adapter descriptor');
  }
  return { contractVersion, host, version, stage, capabilities };
}

function effectSummary(effect) {
  const { type, id, life } = effect;
  if (type === 'reset') return [type];
  if (type === 'pose') return [type, id, life, effect.x];
  if (type === 'owner') return [type, id, life, effect.owner, effect.epoch];
  if (type === 'seat') return [type, id, life, effect.vehicle];
  return [type, id, life];
}

export async function checkContract(adapter) {
  const description = describe(adapter);
  const available = new Set(description.capabilities);
  const cases = [];
  const startupSuites = [
    { fixtures: scenarios.startup, method: 'runStartup', failure: 'startup-observation' },
    { fixtures: scenarios.audio, method: 'observeLoadingAudio', failure: 'audio-observation' },
  ];
  for (const { fixtures, method, failure } of startupSuites) {
    for (const { id, requires, expected, ...input } of fixtures) {
      const missing = requires.filter(name => !available.has(name));
      if (missing.length) {
        cases.push({ id, result: 'unsupported', missing });
        continue;
      }
      const capabilities = Object.fromEntries(optionalStartup.map(name => [name, requires.includes(name)]));
      try {
        const observed = await adapter[method]({ ...structuredClone(input), capabilities });
        cases.push(testResult(id, isDeepStrictEqual(observed, expected), failure));
      } catch {
        cases.push(testResult(id, false, 'adapter-error'));
      }
    }
  }
  for (const { id, requires, events, expectedEffects, expectedReplicas } of scenarios.replication) {
    const effects = replayReplication(events);
    if (!isDeepStrictEqual(effects.map(effectSummary), expectedEffects)) {
      cases.push(testResult(id, false, 'fixture-model'));
      continue;
    }
    const missing = requires.filter(name => !available.has(name));
    if (missing.length) {
      cases.push({ id, result: 'unsupported', missing });
      continue;
    }
    try {
      const observed = await adapter.observeReplicas(structuredClone(effects));
      cases.push(testResult(id, isDeepStrictEqual(observed, expectedReplicas), 'replica-observation'));
    } catch {
      cases.push(testResult(id, false, 'adapter-error'));
    }
  }
  return { ...description, cases };
}

function testResult(id, passed, code) {
  return passed ? { id, result: 'passed' } : { id, result: 'failed', code };
}

async function main(args) {
  if (!(args.length === 0 || (args.length === 2 && args[0] === '--adapter' && args[1]))) {
    throw new TypeError('Use: node ext/vimp/compat/run-contract.mjs [--adapter ./adapter.mjs]');
  }
  const factory = args.length === 0 ? createAdapter : (await import(pathToFileURL(resolve(args[1])).href)).createAdapter;
  const result = await checkContract(await factory());
  process.stdout.write(JSON.stringify(result, null, 2) + '\n');
  if (result.cases.some(item => item.result === 'failed')) process.exitCode = 1;
  else if (!result.cases.some(item => item.result === 'passed')) process.exitCode = 2;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main(process.argv.slice(2)).catch(() => {
    console.error('Could not run the contract. Check the adapter path and descriptor.');
    process.exitCode = 2;
  });
}
