import { PAIRINGS, PAIRING_BY_ID, fontHref, loadPairing, onFontError } from '../../lib/fonts';
import { HARMONIES } from '../../lib/recipes/harmonies';
import { DIRECTIONS } from '../../lib/recipes/directions';

test('15 pairings with unique ids', () => {
  expect(PAIRINGS).toHaveLength(15);
  expect(new Set(PAIRINGS.map((p) => p.id)).size).toBe(15);
});

test('every recipe pairing exists', () => {
  [...HARMONIES, ...DIRECTIONS].forEach((r) => expect(PAIRING_BY_ID[r.pairing]).toBeDefined());
});

test('fontHref', () => {
  expect(fontHref(PAIRING_BY_ID['sora-manrope'])).toBe(
    'https://fonts.googleapis.com/css2?family=Sora:wght@600;700&family=Manrope:wght@400;600&display=swap');
  expect(fontHref(PAIRING_BY_ID['space-grotesk-inter'])).toContain('family=Space+Grotesk:wght@600;700');
});

test('same family for heading and body is requested once', () => {
  expect(fontHref(PAIRING_BY_ID['inter-inter'])).toBe(
    'https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&display=swap');
});

test('loadPairing is idempotent', () => {
  loadPairing(PAIRING_BY_ID['inter-inter']);
  loadPairing(PAIRING_BY_ID['inter-inter']);
  expect(document.querySelectorAll('#font-inter-inter')).toHaveLength(1);
});

test('font error notifies', () => {
  const cb = vi.fn();
  const off = onFontError(cb);
  loadPairing(PAIRING_BY_ID['syne-inter']);
  document.querySelector('#font-syne-inter').dispatchEvent(new Event('error'));
  expect(cb).toHaveBeenCalled();
  off();
});
