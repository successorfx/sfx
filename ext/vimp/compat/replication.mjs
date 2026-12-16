// A public state model for fictional events. The adapter only receives its effects.
export function replayReplication(events) {
  const effects = [];
  const view = new Map();
  const pendingPoses = new Map();
  let session = 0;

  function flushPoses() {
    effects.push(...pendingPoses.values());
    pendingPoses.clear();
  }

  function emit(effect) {
    flushPoses();
    effects.push(effect);
  }

  function reconcileSeats() {
    for (const actor of view.values()) {
      if (!actor.visible || actor.kind !== 'actor') continue;
      const want = actor.intent;
      const target = want && view.get(want.id);
      const applied = target?.visible && target.kind === 'vehicle' && target.life === want.life ? want : null;
      if ((!actor.seat && !applied) || (actor.seat && applied &&
          actor.seat.id === applied.id && actor.seat.life === applied.life && actor.seat.slot === applied.slot)) continue;
      actor.seat = applied;
      emit({ type: 'seat', id: actor.id, life: actor.life, vehicle: applied });
    }
  }

  for (const event of events) {
    validateEvent(event);
    if (event.type === 'session') {
      if (event.session <= session) continue;
      pendingPoses.clear();
      emit({ type: 'reset' });
      view.clear();
      session = event.session;
      continue;
    }
    if (event.session !== session) continue;

    const current = view.get(event.id);
    if (event.type === 'enter') {
      if (current && (event.view <= current.view || event.life < current.life)) continue;
      if (current?.visible) {
        current.visible = false;
        reconcileSeats();
        emit({ type: 'hide', id: current.id, life: current.life });
      }
      const { id, life, kind, model, owner, epoch, x } = event;
      const entry = { id, life, kind, model, owner, epoch, x };
      view.set(id, { id, life, kind, owner, epoch, view: event.view, visible: true,
        poseSeq: 0, seatSeq: 0, intent: null, seat: null });
      emit({ type: 'show', ...entry });
      reconcileSeats();
      continue;
    }

    if (!current?.visible || event.life !== current.life || event.view !== current.view) continue;
    switch (event.type) {
      case 'leave':
        current.visible = false;
        reconcileSeats();
        emit({ type: 'hide', id: current.id, life: current.life });
        break;
      case 'owner':
        if (event.epoch <= current.epoch) break;
        current.owner = event.owner;
        current.epoch = event.epoch;
        current.poseSeq = 0;
        emit({ type: 'owner', id: current.id, life: current.life, owner: current.owner, epoch: current.epoch });
        break;
      case 'pose':
        if (current.owner === null || event.owner !== current.owner || event.epoch !== current.epoch ||
            event.seq <= current.poseSeq) break;
        current.poseSeq = event.seq;
        pendingPoses.set(current.id, { type: 'pose', id: current.id, life: current.life, x: event.x });
        break;
      case 'seat':
        if (current.kind !== 'actor' || event.seq <= current.seatSeq) break;
        current.seatSeq = event.seq;
        current.intent = event.vehicle;
        reconcileSeats();
        break;
    }
  }
  flushPoses();
  return effects;
}

function validateEvent(event) {
  const positive = n => Number.isSafeInteger(n) && n > 0;
  const identifier = id => typeof id === 'string' && /^[a-z][a-z0-9-]{0,31}$/.test(id);
  const owner = id => id === null || identifier(id);
  const { type } = event;
  if (!['session', 'enter', 'leave', 'owner', 'pose', 'seat'].includes(type) || !positive(event.session)) {
    throw new TypeError('Invalid event type or session');
  }
  if (type === 'session') return;
  if (!identifier(event.id) || !positive(event.life) || !positive(event.view)) throw new TypeError('Invalid replica identity');
  if (type === 'enter' && (!['actor', 'vehicle', 'npc'].includes(event.kind) || !identifier(event.model))) {
    throw new TypeError('Invalid replica kind or model');
  }
  if (['enter', 'owner', 'pose'].includes(type) && (!owner(event.owner) || !positive(event.epoch))) {
    throw new TypeError('Invalid owner or epoch');
  }
  if (['enter', 'pose'].includes(type) && !Number.isFinite(event.x)) throw new TypeError('Invalid position');
  if (['pose', 'seat'].includes(type) && !positive(event.seq)) throw new TypeError('Invalid sequence');
  if (type === 'seat' && event.vehicle !== null) {
    const v = event.vehicle;
    if (!v || !identifier(v.id) || !positive(v.life) || !Number.isSafeInteger(v.slot) || v.slot < 0) {
      throw new TypeError('Invalid seat destination');
    }
  }
}
