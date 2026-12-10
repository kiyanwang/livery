import { toCss, toTailwindV4, toTailwindV3, toDesignTokens } from '../../lib/exporters';

const palette = { name: 'Test', colors: { primary: '#FC7112', secondary: '#1E3A8A', accent: '#14B8A6', dark: '#0F172A', light: '#FDF6EC' } };
const fonts = { heading: 'Sora', body: 'Manrope' };

test('css', () => {
  const css = toCss(palette, fonts, { tints: true });
  expect(css.startsWith(':root {')).toBe(true);
  expect(css).toContain('  --color-primary: #FC7112;');
  expect(css).toContain('--color-neutral-dark: #0F172A;');
  expect(css).toContain('--color-neutral-light: #FDF6EC;');
  expect(css).toMatch(/--color-primary-500: #[0-9A-F]{6};/);
  expect(css).toContain('--font-heading: "Sora", sans-serif;');
  expect(css).toContain('--font-body: "Manrope", sans-serif;');
  expect(css.trim().endsWith('}')).toBe(true);
  expect(toCss(palette, fonts, { tints: false })).not.toContain('-500');
});

test('tailwind v4', () => {
  const t = toTailwindV4(palette, fonts);
  expect(t.startsWith('@theme {')).toBe(true);
  expect(t).toMatch(/--color-accent-50: #/);
  expect(t).toContain('--color-primary: #FC7112;');
  expect(t).toContain('--font-heading: "Sora", sans-serif;');
});

test('tailwind v3 has DEFAULT and steps', () => {
  const t = toTailwindV3(palette, fonts);
  expect(t.startsWith('module.exports = {')).toBe(true);
  expect(t).toContain("DEFAULT: '#FC7112'");
  expect(t).toContain("'neutral-light'");
  expect(t).toMatch(/900: '#[0-9A-F]{6}'/);
  expect(t).toContain("heading: ['Sora', 'sans-serif']");
});

test('design tokens are valid W3C-shaped JSON', () => {
  const j = JSON.parse(toDesignTokens(palette, fonts));
  expect(j.color.primary.base.$value).toBe('#FC7112');
  expect(j.color.primary.base.$type).toBe('color');
  expect(j.color.primary.base.$extensions['app.livery'].oklch).toMatch(/^oklch\(/);
  expect(j.color.primary['500'].$value).toMatch(/^#/);
  expect(j.color['neutral-dark'].base.$value).toBe('#0F172A');
  expect(j.font.heading.$type).toBe('fontFamily');
  expect(j.font.heading.$value[0]).toBe('Sora');
});

test('base hex appears among its tint steps', () => {
  const j = JSON.parse(toDesignTokens(palette, fonts));
  const steps = Object.entries(j.color.primary).filter(([k]) => /^\d+$/.test(k)).map(([, v]) => v.$value);
  expect(steps).toHaveLength(10);
  expect(steps).toContain('#FC7112');
});
