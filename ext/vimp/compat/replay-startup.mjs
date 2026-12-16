import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { simulate } from './startup.mjs';

const hosts = ['VODKA', 'Darner', 'LarpCity'];
const origins = ['synthetic', 'offline-game', 'server-game'];
const controls = ['continueProfile', 'skipIntro', 'nativeBus'];
const eventTypes = [
  'prompt', 'player-confirmed', 'selector', 'intro', 'skip-confirmed',
  'loading', 'playable', 'abort', 'timeout',
];
const traceFields = ['version', 'host', 'hostBuild', 'titleBuild', 'observedIn', 'profile', 'policyMode',
  'capabilities', 'events'];
const buildLabel = value => typeof value === 'string' && /^[a-z0-9][a-z0-9 ._+-]{0,47}$/i.test(value);

function hasFields(value, fields) {
  return value !== null && typeof value === 'object' && !Array.isArray(value) &&
    Object.keys(value).length === fields.length && fields.every(field => Object.hasOwn(value, field));
}

export function replayStartupTrace(trace) {
  if (!hasFields(trace, traceFields)) throw new TypeError('Invalid trace fields');
  const { version, host, hostBuild, titleBuild, observedIn, profile, policyMode, capabilities, events } = trace;
  if (version !== 1 || !hosts.includes(host) || !buildLabel(hostBuild) || !buildLabel(titleBuild) ||
      !origins.includes(observedIn) || !['fresh', 'existing'].includes(profile) ||
      !['story', 'server'].includes(policyMode) || !Array.isArray(capabilities) ||
      capabilities.some(name => !controls.includes(name)) || new Set(capabilities).size !== capabilities.length ||
      !Array.isArray(events) || !events.length || events.length > 200 ||
      events.some(event => !hasFields(event, ['at', 'type']) || !eventTypes.includes(event.type))) {
    throw new TypeError('Invalid trace values');
  }
  const enabled = Object.fromEntries(capabilities.map(name => [name, true]));
  return {
    observation: trace,
    simulation: simulate(policyMode, enabled, events),
  };
}

async function main(args) {
  if (args.length !== 1) throw new TypeError('Expected one trace file');
  const trace = JSON.parse(await readFile(args[0], 'utf8'));
  process.stdout.write(JSON.stringify(replayStartupTrace(trace), null, 2) + '\n');
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main(process.argv.slice(2)).catch(() => {
    console.error('Use: node ext/vimp/compat/replay-startup.mjs <startup-trace.json>. Check the file against STARTUP-QA.md.');
    process.exitCode = 2;
  });
}
