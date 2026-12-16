// Public, deterministic policy. Effects are suggestions to a host, never input events.
export function simulate(mode, capabilities, events) {
  if (!['story', 'server'].includes(mode)) throw new TypeError('mode');
  const effects = [];
  const emit = (at, action) => effects.push({ at, action });
  let phase = 'start';
  let previous = -1;
  let muted = false;
  let covered = false;
  let waiting = false;
  let skipRequested = false;
  let skipped = false;
  for (const { at, type } of events) {
    if (!Number.isSafeInteger(at) || at < previous || at < 0) throw new RangeError('time');
    previous = at;
    if (mode === 'story' || phase === 'end') continue;
    if (['playable', 'abort', 'timeout'].includes(type)) {
      if (muted) emit(at, 'restore-native-audio');
      if (covered) emit(at, 'hide-loading');
      phase = 'end';
      continue;
    }
    if (type === 'prompt') {
      waiting = true;
      if (covered) emit(at, 'hide-loading');
      covered = false;
      continue;
    }
    if (type === 'player-confirmed') {
      waiting = false;
      continue;
    }
    if (waiting) continue;
    if (type === 'selector' && phase === 'start') {
      phase = 'selector';
      if (capabilities.continueProfile === true) emit(at, 'continue-existing-profile');
    }
    if (type === 'intro' || type === 'loading') {
      if (!covered) emit(at, 'show-loading');
      covered = true;
      if (!muted && capabilities.nativeBus === true) {
        emit(at, 'mute-native-loading');
        muted = true;
      }
      if (phase !== 'loading' && type === 'intro' && !skipRequested && capabilities.skipIntro === true) {
        emit(at, 'request-skip');
        skipRequested = true;
      }
      phase = type === 'loading' ? 'loading' : phase === 'loading' ? phase : 'intro';
    }
    if (type === 'skip-confirmed' && skipRequested && phase === 'intro') skipped = true;
  }
  return { effects, skipped, phase };
}
