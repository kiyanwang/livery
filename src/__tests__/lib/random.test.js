import { createRng, rangeIn, newSeed, deriveSeed } from '../../lib/random';

test('same seed, same sequence', () => {
  const a = createRng(42), b = createRng(42);
  expect([a(), a(), a()]).toEqual([b(), b(), b()]);
});

test('values are in [0,1)', () => {
  const r = createRng(1);
  for (let i = 0; i < 1000; i++) {
    const v = r();
    expect(v).toBeGreaterThanOrEqual(0);
    expect(v).toBeLessThan(1);
  }
});

test('rangeIn stays inside the range', () => {
  const r = createRng(9);
  for (let i = 0; i < 200; i++) {
    const v = rangeIn(r, [0.2, 0.4]);
    expect(v).toBeGreaterThanOrEqual(0.2);
    expect(v).toBeLessThanOrEqual(0.4);
  }
});

test('deriveSeed is stable and varies by part', () => {
  expect(deriveSeed(1, 'x')).toBe(deriveSeed(1, 'x'));
  expect(deriveSeed(1, 'x')).not.toBe(deriveSeed(1, 'y'));
  expect(deriveSeed(1, 'x', 0)).not.toBe(deriveSeed(1, 'x', 1));
  expect(Number.isInteger(deriveSeed(5, 'a'))).toBe(true);
});

test('newSeed is a 32-bit integer', () => {
  const s = newSeed();
  expect(Number.isInteger(s)).toBe(true);
  expect(s).toBeGreaterThanOrEqual(0);
  expect(s).toBeLessThan(2 ** 32);
});
