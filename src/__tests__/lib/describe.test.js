import { colorName } from '../../lib/names';
import { describe as describePalette } from '../../lib/describe';
import { generateAll, generateForRecipe } from '../../lib/generate';
import { DIRECTIONS } from '../../lib/recipes/directions';

test('names', () => {
  expect(colorName('#FC7112')).toBe('vivid orange');
  expect(colorName('#0F172A')).toMatch(/navy|black/);
  expect(colorName('#FDF6EC')).toMatch(/cream|off-white|sand/);
  expect(colorName('#14B8A6')).toMatch(/teal/);
  expect(colorName('#000000')).toBe('black');
  expect(colorName('#FFFFFF')).toBe('white');
  expect(colorName('#808080')).toBe('grey');
});

const corporate = DIRECTIONS.find((d) => d.id === 'confident-corporate');

test('description names the real colours and audience', () => {
  const p = generateForRecipe(corporate, { primary: '#FC7112', locks: ['#FC7112'], moods: [], audiences: ['corporate'], seed: 7 });
  expect(p.description).toContain('vivid orange');
  expect(p.description).toContain('decks, reports and B2B sites');
  expect(p.description).not.toMatch(/\{\w+\}/);
});

test('generateAll fills every description', () => {
  const r = generateAll({ locks: ['#FC7112'], moods: ['energetic'], audiences: [] }, 3, {});
  [...r.directions, ...r.harmonies].forEach((p) => {
    expect(p.description.length).toBeGreaterThan(40);
    expect(p.description).not.toMatch(/\{\w+\}/);
  });
});

test('fallbacks when nothing matches', () => {
  const p = generateForRecipe(corporate, { primary: '#FC7112', locks: ['#FC7112'], moods: [], seed: 7 });
  const text = describePalette(p, corporate, { moods: [], audiences: [] });
  expect(text).toContain('decks, reports and B2B sites');
});

test('two audiences are joined', () => {
  const p = generateForRecipe(corporate, { primary: '#FC7112', locks: ['#FC7112'], moods: [], seed: 7 });
  const text = describePalette(p, corporate, { moods: [], audiences: ['corporate', 'older'] });
  expect(text).toContain('decks, reports and B2B sites and older readers who value clarity');
});

test('articles agree with the colour name', () => {
  const recipe = { audiences: [], moods: [], template: ['A {accent} pop and a {secondary}.'] };
  const text = describePalette({ colors: { accent: '#FC7112', secondary: '#14B8A6' } }, recipe, { moods: [], audiences: [] });
  expect(text).toBe('A vivid orange pop and a teal.');
  const text2 = describePalette({ colors: { accent: '#E8E8E8', secondary: '#14B8A6' } }, { ...recipe, template: ['Add a {accent}.'] }, { moods: [], audiences: [] });
  expect(text2).toBe('Add an off-white.');
});

test('no doubled adjectives in any generated description', () => {
  for (const seed of [1, 2, 3, 4, 5]) {
    const r = generateAll({ locks: ['#FC7112'], moods: [], audiences: [] }, seed, {});
    [...r.directions, ...r.harmonies].forEach((p) => {
      expect(p.description).not.toMatch(/\b(deep|pale|vivid|muted) (deep|pale|vivid|muted)\b/);
      expect(p.description).not.toMatch(/near-black black|\ba [aeiou]/i);
    });
  }
});
