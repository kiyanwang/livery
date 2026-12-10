// Export a palette as CSS variables, a Tailwind theme (v4 CSS or v3 config) or W3C design tokens.
import { tintScale, STEPS } from './tints';
import { hexToOklch } from './color';

const NAMES = [
  ['primary', 'primary'],
  ['secondary', 'secondary'],
  ['accent', 'accent'],
  ['dark', 'neutral-dark'],
  ['light', 'neutral-light'],
];

const fontStack = (family) => `"${family}", sans-serif`;

function cssVars(palette, fonts, tints) {
  const lines = [];
  for (const [role, name] of NAMES) {
    lines.push(`  --color-${name}: ${palette.colors[role]};`);
    if (tints) {
      const { scale } = tintScale(palette.colors[role]);
      STEPS.forEach((s) => lines.push(`  --color-${name}-${s}: ${scale[s]};`));
    }
  }
  lines.push(`  --font-heading: ${fontStack(fonts.heading)};`);
  lines.push(`  --font-body: ${fontStack(fonts.body)};`);
  return lines.join('\n');
}

export function toCss(palette, fonts, { tints = true } = {}) {
  return `:root {\n${cssVars(palette, fonts, tints)}\n}\n`;
}

export function toTailwindV4(palette, fonts) {
  return `@theme {\n${cssVars(palette, fonts, true)}\n}\n`;
}

export function toTailwindV3(palette, fonts) {
  const key = (name) => (name.includes('-') ? `'${name}'` : name);
  const colors = NAMES.map(([role, name]) => {
    const { scale } = tintScale(palette.colors[role]);
    const steps = STEPS.map((s) => `          ${s}: '${scale[s]}',`).join('\n');
    return `        ${key(name)}: {\n          DEFAULT: '${palette.colors[role]}',\n${steps}\n        },`;
  }).join('\n');
  return [
    'module.exports = {',
    '  theme: {',
    '    extend: {',
    '      colors: {',
    colors,
    '      },',
    '      fontFamily: {',
    `        heading: ['${fonts.heading}', 'sans-serif'],`,
    `        body: ['${fonts.body}', 'sans-serif'],`,
    '      },',
    '    },',
    '  },',
    '};',
    '',
  ].join('\n');
}

const oklchString = (hex) => {
  const { l, c, h } = hexToOklch(hex);
  return `oklch(${l.toFixed(3)} ${c.toFixed(3)} ${h.toFixed(1)})`;
};

export function toDesignTokens(palette, fonts) {
  const color = {};
  for (const [role, name] of NAMES) {
    const hex = palette.colors[role];
    const { scale } = tintScale(hex);
    // A group: the base colour and its tints are sibling tokens, so importers keep the tints.
    color[name] = { base: { $type: 'color', $value: hex, $extensions: { 'app.livery': { oklch: oklchString(hex) } } } };
    STEPS.forEach((s) => { color[name][s] = { $type: 'color', $value: scale[s] }; });
  }
  const font = {
    heading: { $type: 'fontFamily', $value: [fonts.heading, 'sans-serif'] },
    body: { $type: 'fontFamily', $value: [fonts.body, 'sans-serif'] },
  };
  return `${JSON.stringify({ color, font }, null, 2)}\n`;
}
