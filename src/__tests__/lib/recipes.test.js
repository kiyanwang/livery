import { HARMONIES } from '../../lib/recipes/harmonies';
import { DIRECTIONS } from '../../lib/recipes/directions';
import { MOODS, AUDIENCES, MOOD_TARGETS, AUDIENCE_PHRASES } from '../../lib/tags';

const ALL = [...HARMONIES, ...DIRECTIONS];

test('counts', () => {
  expect(HARMONIES).toHaveLength(6);
  expect(DIRECTIONS).toHaveLength(12);
});

test('tags have targets and phrases', () => {
  MOODS.forEach((m) => expect(MOOD_TARGETS[m]).toBeDefined());
  AUDIENCES.forEach((a) => expect(typeof AUDIENCE_PHRASES[a]).toBe('string'));
});

test.each(ALL.map((r) => [r.id, r]))('%s is well formed', (_, r) => {
  for (const role of ['secondary', 'accent', 'dark', 'light']) {
    const s = r.roles[role];
    expect(['relative', 'anchored']).toContain(s.hue.mode);
    expect(s.hue.min).toBeLessThanOrEqual(s.hue.max);
    expect(s.l[0]).toBeLessThanOrEqual(s.l[1]);
    expect(s.c[0]).toBeLessThanOrEqual(s.c[1]);
  }
  expect(r.roles.dark.l[1]).toBeLessThan(0.35);
  expect(r.roles.light.l[0]).toBeGreaterThan(0.88);
  r.moods.forEach((m) => expect(MOODS).toContain(m));
  r.audiences.forEach((a) => expect(AUDIENCES).toContain(a));
  expect(r.template.length).toBeGreaterThanOrEqual(2);
  expect(r.template.join(' ')).toMatch(/\{primary\}/);
  expect(typeof r.pairing).toBe('string');
});

test.each(DIRECTIONS.map((r) => [r.id, r]))('direction %s template is specific', (_, r) => {
  const text = r.template.join(' ');
  const slots = ['{primary}', '{secondary}', '{accent}', '{dark}', '{light}'].filter((s) => text.includes(s));
  expect(slots.length).toBeGreaterThanOrEqual(2);
  expect(text).toMatch(/\{audience\}|\{mood\}/);
  expect(r.moods.length + r.audiences.length).toBeGreaterThan(0);
});

test('ids unique', () => {
  expect(new Set(ALL.map((r) => r.id)).size).toBe(ALL.length);
});
