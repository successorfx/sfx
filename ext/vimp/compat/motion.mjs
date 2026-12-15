// Public behavioral reference. Coordinates are arbitrary linear units.
export function sample(a, b, time) {
  if (![time, a.time, b.time, a.x, b.x, a.heading, b.heading].every(Number.isFinite)
      || !Number.isSafeInteger(a.life) || !Number.isSafeInteger(b.life)
      || a.life < 0 || b.life < 0) throw new RangeError('invalid sample');
  const wrap = degrees => ((degrees % 360) + 360) % 360;
  const pose = p => ({ x: p.x, heading: wrap(p.heading) });
  if (b.life < a.life || b.time <= a.time || time <= a.time) return pose(a);
  if (time >= b.time) return pose(b);
  if (a.life !== b.life) return null;
  const t = (time - a.time) / (b.time - a.time);
  const turn = wrap(b.heading - a.heading + 180) - 180;
  return { x: a.x + t * (b.x - a.x), heading: wrap(a.heading + t * turn) };
}
