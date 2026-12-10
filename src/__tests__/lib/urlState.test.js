import { encodeHash, decodeHash } from '../../lib/urlState';

test('hash format', () => {
  expect(encodeHash({ locks: ['#FC7112', '#0F172A'], moods: ['energetic', 'bold'], audiences: ['corporate'] }, 123456))
    .toBe('#v1;l=FC7112,0F172A;m=energetic,bold;a=corporate;s=123456');
  expect(encodeHash({ locks: [], moods: [], audiences: [] }, 9)).toBe('#v1;s=9');
});

test('hash round trip', () => {
  const b = { locks: ['#FC7112', '#0F172A'], moods: ['energetic'], audiences: ['corporate'] };
  expect(decodeHash(encodeHash(b, 123456))).toEqual({ brief: b, seed: 123456 });
});

test('drops invalid locks and unknown tags', () => {
  const r = decodeHash('#v1;l=FC7112,ZZZ;m=energetic,sleepy;a=aliens;s=5');
  expect(r).toEqual({ brief: { locks: ['#FC7112'], moods: ['energetic'], audiences: [] }, seed: 5 });
});

test('caps locks at three', () => {
  expect(decodeHash('#v1;l=111111,222222,333333,444444;s=1').brief.locks).toHaveLength(3);
});

test.each(['', '#', '#garbage', '#v1;l=ZZZ;s=abc', '#v9;s=1'])('bad hash %s', (h) => {
  const r = decodeHash(h);
  expect(r === null || (r.brief.locks.length === 0 && Number.isFinite(r.seed))).toBe(true);
});
