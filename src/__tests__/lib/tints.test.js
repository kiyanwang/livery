import { tintScale, STEPS } from '../../lib/tints';
import { hexToOklch } from '../../lib/color';

test.each(['#FC7112', '#0F172A', '#FDF6EC', '#14B8A6', '#000000', '#FFFFFF'])('base %s sits exactly in its own scale', (hex) => {
  const { scale, baseStep } = tintScale(hex);
  expect(STEPS).toContain(baseStep);
  expect(scale[baseStep]).toBe(hex);
});

test.each(['#FC7112', '#14B8A6', '#1E3A8A'])('lightness strictly decreases 50→900 for %s', (hex) => {
  const { scale } = tintScale(hex);
  const ls = STEPS.map((s) => hexToOklch(scale[s]).l);
  ls.slice(1).forEach((l, i) => expect(l).toBeLessThan(ls[i]));
});

test('ends are light and dark', () => {
  const { scale } = tintScale('#FC7112');
  expect(hexToOklch(scale[50]).l).toBeGreaterThan(0.94);
  expect(hexToOklch(scale[900]).l).toBeLessThan(0.32);
});

test('every step is a valid hex', () => {
  const { scale } = tintScale('#FC7112');
  STEPS.forEach((s) => expect(scale[s]).toMatch(/^#[0-9A-F]{6}$/));
});

test('pale base sits low', () => { expect(tintScale('#FDF6EC').baseStep).toBeLessThanOrEqual(100); });
