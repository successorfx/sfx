import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { sample } from './motion.mjs';

const lines = readFileSync(new URL('cases.tsv', import.meta.url), 'utf8').trim().split(/\r?\n/);
const seen = new Set();
for (const line of lines.slice(1)) {
  const fields = line.split('\t');
  const [name, al, at, ax, ah, bl, bt, bx, bh, time, x, heading] = fields;
  assert.equal(fields.length, 12, name);
  assert(name && !seen.has(name), name);
  seen.add(name);
  const p = sample({life:+al, time:+at, x:+ax, heading:+ah},
                   {life:+bl, time:+bt, x:+bx, heading:+bh}, +time);
  if (x === 'hidden') {
    assert.equal(heading, 'hidden', name);
    assert.equal(p, null, name);
  } else {
    assert(p && Math.abs(p.x - Number(x)) < 1e-6, name);
    assert(Math.abs(p.heading - Number(heading)) < 1e-6, name);
  }
}
assert(seen.size >= 12);
const a = {life:1, time:0, x:1, heading:10};
for (const bad of [{life:-1}, {life:0.5}, {heading:NaN}, {x:Infinity}, {time:undefined}]) {
  assert.throws(() => sample(a, {...a, ...bad}, 0), RangeError);
}
console.log('JavaScript motion cases passed', seen.size);
