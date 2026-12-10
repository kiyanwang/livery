import { loadSaved, writeSaved, STORAGE_KEY } from '../../lib/storage';

const colors = { primary: '#FC7112', secondary: '#1E3A8A', accent: '#14B8A6', dark: '#0F172A', light: '#FDF6EC' };
const entry = { id: '1', name: 'A', savedAt: 1, colors, pairing: 'inter-inter', description: '', recipeId: 'editorial', brief: { locks: [], moods: [], audiences: [] }, seed: 1 };

test('key', () => { expect(STORAGE_KEY).toBe('livery.saved.v1'); });

test('corrupt storage loads as empty', () => {
  const spy = vi.spyOn(console, 'warn').mockImplementation(() => {});
  localStorage.setItem(STORAGE_KEY, '{not json');
  expect(loadSaved()).toEqual([]);
  localStorage.setItem(STORAGE_KEY, JSON.stringify({ a: 1 }));
  expect(loadSaved()).toEqual([]);
  spy.mockRestore();
});

test('round trip', () => {
  writeSaved([entry]);
  expect(loadSaved()).toEqual([entry]);
});

test('drops entries without five valid colours', () => {
  writeSaved([entry, { ...entry, id: '2', colors: { primary: 'nope' } }, null]);
  expect(loadSaved().map((e) => e.id)).toEqual(['1']);
});
