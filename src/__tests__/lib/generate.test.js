import { generateAll, scorePalette, placeLocks, randomPrimary } from '../../lib/generate';
import { DIRECTIONS } from '../../lib/recipes/directions';
import { HARMONIES } from '../../lib/recipes/harmonies';
import { createRng } from '../../lib/random';
import { hexToOklch } from '../../lib/color';

const HEX = /^#[0-9A-F]{6}$/;
const brief = { locks: ['#FC7112'], moods: ['energetic'], audiences: ['corporate', 'consumer'] };
const all = (r) => [...r.directions, ...r.harmonies];

test('locked primary is exact in every palette', () => {
  all(generateAll(brief, 7, {})).forEach((p) => expect(p.colors.primary).toBe('#FC7112'));
});

test('deterministic per seed, different across seeds', () => {
  expect(generateAll(brief, 7, {})).toEqual(generateAll(brief, 7, {}));
  expect(generateAll(brief, 8, {}).harmonies[0].colors).not.toEqual(generateAll(brief, 7, {}).harmonies[0].colors);
});

test('4–6 varied directions, 6 harmonies in order', () => {
  const r = generateAll(brief, 7, {});
  expect(r.directions.length).toBeGreaterThanOrEqual(4);
  expect(r.directions.length).toBeLessThanOrEqual(6);
  expect(r.harmonies.map((h) => h.recipeId)).toEqual(HARMONIES.map((h) => h.id));
  r.harmonies.forEach((h) => expect(h.match).toBeNull());
  r.directions.forEach((d) => {
    expect(d.match).toBeGreaterThanOrEqual(0);
    expect(d.match).toBeLessThanOrEqual(100);
  });
});

test('every palette has 5 valid distinct colours', () => {
  for (const p of all(generateAll(brief, 7, {}))) {
    const hexes = Object.values(p.colors);
    expect(hexes).toHaveLength(5);
    hexes.forEach((h) => expect(h).toMatch(HEX));
    expect(new Set(hexes).size).toBe(5);
  }
});

test.each(['#000000', '#FFFFFF', '#808080'])('achromatic primary %s still works', (hex) => {
  const r = generateAll({ locks: [hex], moods: [], audiences: [] }, 3, {});
  all(r).forEach((p) => {
    expect(p.colors.primary).toBe(hex);
    Object.values(p.colors).forEach((h) => expect(h).toMatch(HEX));
    expect(Number.isNaN(p.score)).toBe(false);
  });
});

test('extra locks are kept exactly and placed', () => {
  const r = generateAll({ locks: ['#FC7112', '#0F172A'], moods: [], audiences: [] }, 3, {});
  all(r).forEach((p) => {
    expect(Object.values(p.colors)).toContain('#0F172A');
    expect(p.locked).toContain('primary');
    expect(p.locked.length).toBe(2);
  });
});

test('a very dark extra lock lands in the dark role', () => {
  const recipe = DIRECTIONS.find((d) => d.id === 'confident-corporate');
  expect(placeLocks(recipe, ['#FC7112', '#0F172A']).assignment.dark).toBe('#0F172A');
});

test('locks that break monochromatic produce a note', () => {
  const r = generateAll({ locks: ['#FC7112', '#14B8A6'], moods: [], audiences: [] }, 3, {});
  expect(r.harmonies.find((p) => p.recipeId === 'monochromatic').note).toMatch(/bend/);
  expect(r.harmonies.find((p) => p.recipeId === 'monochromatic').colors.primary).toBe('#FC7112');
});

test('no locks → random primary shown and used', () => {
  const r = generateAll({ locks: [], moods: [], audiences: [] }, 11, {});
  expect(r.primary).toMatch(HEX);
  all(r).forEach((p) => expect(p.colors.primary).toBe(r.primary));
  all(r).forEach((p) => expect(p.locked).toEqual([]));
});

test('randomPrimary is a usable brand colour', () => {
  const rng = createRng(5);
  for (let i = 0; i < 20; i++) {
    const { l, c } = hexToOklch(randomPrimary(rng));
    expect(l).toBeGreaterThan(0.5);
    expect(l).toBeLessThan(0.8);
    expect(c).toBeGreaterThan(0.06);
  }
});

test('tags steer ranking', () => {
  const r = generateAll({ locks: ['#FC7112'], moods: ['trustworthy'], audiences: ['corporate', 'older'] }, 5, {});
  expect(r.directions.slice(0, 3).map((p) => p.recipeId)).toContain('confident-corporate');
});

test('higher contrast scores higher', () => {
  const base = { primary: '#FC7112', secondary: '#1E3A8A', accent: '#14B8A6' };
  const good = scorePalette({ ...base, dark: '#111827', light: '#FAFAF9' }, { moods: [], chromaLoss: 0 });
  const poor = scorePalette({ ...base, dark: '#6B7280', light: '#D1D5DB' }, { moods: [], chromaLoss: 0 });
  expect(good).toBeGreaterThan(poor);
  expect(good).toBeLessThanOrEqual(1);
});

test('previous result is avoided', () => {
  const first = generateAll(brief, 7, {});
  const hist = Object.fromEntries(all(first).map((p) => [p.recipeId, p.colors]));
  const again = generateAll(brief, 7, hist);
  expect(again.harmonies[0].colors).not.toEqual(first.harmonies[0].colors);
});

test('runs fast enough to regenerate on a key press', () => {
  const t = performance.now();
  generateAll(brief, 99, {});
  expect(performance.now() - t).toBeLessThan(400);
});

test('a vivid extra lock never lands in a neutral role', () => {
  const mono = HARMONIES.find((h) => h.id === 'monochromatic');
  const { assignment } = placeLocks(mono, ['#FC7112', '#14B8A6']);
  expect(assignment.light).toBeUndefined();
  expect(assignment.dark).toBeUndefined();
});
