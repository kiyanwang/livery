import {
  normalizeHex, hexToOklch, oklchToHex, contrastRatio, deltaE, hueDistance, wrapHue, warmth,
} from '../../lib/color';

test('normalizeHex', () => {
  expect(normalizeHex('fc7112')).toBe('#FC7112');
  expect(normalizeHex(' #fc7112 ')).toBe('#FC7112');
  expect(normalizeHex('#F71')).toBe('#FF7711');
  expect(normalizeHex('#GG0000')).toBeNull();
  expect(normalizeHex('orange')).toBeNull();
  expect(normalizeHex('')).toBeNull();
});

test('round trip keeps in-gamut colours', () => {
  expect(oklchToHex(hexToOklch('#FC7112')).hex).toBe('#FC7112');
  expect(oklchToHex(hexToOklch('#0F172A')).hex).toBe('#0F172A');
});

test('out-of-gamut is mapped and reports loss', () => {
  const r = oklchToHex({ l: 0.7, c: 0.4, h: 150 });
  expect(r.hex).toMatch(/^#[0-9A-F]{6}$/);
  expect(r.chromaLoss).toBeGreaterThan(0.2);
});

test('zero chroma reports no loss', () => {
  expect(oklchToHex({ l: 0.5, c: 0, h: 0 }).chromaLoss).toBe(0);
});

test('achromatic hue is 0', () => {
  expect(hexToOklch('#808080').h).toBe(0);
  expect(hexToOklch('#000000').h).toBe(0);
  expect(hexToOklch('#FFFFFF').h).toBe(0);
});

test('contrast', () => {
  expect(contrastRatio('#000000', '#FFFFFF')).toBeCloseTo(21, 1);
  expect(contrastRatio('#777777', '#FFFFFF')).toBeCloseTo(4.48, 1);
});

test('deltaE is zero for equal and positive for different', () => {
  expect(deltaE('#FC7112', '#FC7112')).toBe(0);
  expect(deltaE('#000000', '#FFFFFF')).toBeCloseTo(1, 1);
});

test('hue maths', () => {
  expect(hueDistance(350, 10)).toBe(20);
  expect(hueDistance(0, 180)).toBe(180);
  expect(wrapHue(-30)).toBe(330);
  expect(wrapHue(370)).toBe(10);
});

test('warmth', () => {
  expect(warmth('#FC7112')).toBeGreaterThan(0.5);
  expect(warmth('#1E40AF')).toBeLessThan(-0.5);
  expect(warmth('#808080')).toBe(0);
});
