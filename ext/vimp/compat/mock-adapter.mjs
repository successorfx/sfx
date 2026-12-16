import { simulate } from './startup.mjs';

export function createAdapter() {
  return {
    contractVersion: 1,
    host: 'mock',
    version: '1',
    stage: 'simulation',
    capabilities: ['startup', 'continueProfile', 'skipIntro', 'nativeBus', 'loadingAudio', 'replicas', 'seats'],
    runStartup: ({ mode, capabilities, events }) => simulate(mode, capabilities, events),
    observeLoadingAudio,
    observeReplicas,
  };
}

function observeLoadingAudio({ mode, capabilities, events, initial, probes }) {
  const { effects } = simulate(mode, capabilities, events);
  let native = initial.native;
  let next = 0;
  return probes.map(at => {
    while (next < effects.length && effects[next].at <= at) {
      const effect = effects[next++];
      if (effect.action === 'mute-native-loading') native = 'muted';
      if (effect.action === 'restore-native-audio') native = initial.native;
    }
    return { at, native, server: initial.server, gameplay: initial.gameplay };
  });
}

function observeReplicas(effects) {
  const replicas = new Map();
  for (const effect of effects) {
    const { type, id, life } = effect;
    if (type === 'reset') {
      replicas.clear();
      continue;
    }
    if (type === 'show') {
      if (replicas.has(id)) throw new Error('Duplicate replica');
      const { kind, model, owner, epoch, x } = effect;
      replicas.set(id, { id, life, kind, model, owner, epoch, x, seat: null });
      continue;
    }

    const replica = replicas.get(id);
    if (replica?.life !== life) throw new Error('Replica missing or from a different life');
    switch (type) {
      case 'pose':
        replica.x = effect.x;
        break;
      case 'owner':
        replica.owner = effect.owner;
        replica.epoch = effect.epoch;
        break;
      case 'seat':
        if (effect.vehicle && replicas.get(effect.vehicle.id)?.life !== effect.vehicle.life) {
          throw new Error('Seat destination missing or from a different life');
        }
        replica.seat = effect.vehicle;
        break;
      case 'hide':
        if ([...replicas.values()].some(entry => entry.seat?.id === id)) {
          throw new Error('Vehicle hidden while a rider is attached');
        }
        replicas.delete(id);
        break;
    }
  }
  return [...replicas.values()].sort((a, b) => a.id.localeCompare(b.id, 'en'));
}
