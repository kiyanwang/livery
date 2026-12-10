// Human colour names for descriptions: a hue name plus a modifier from lightness and chroma.
import { hexToOklch } from './color';

const HUE_BANDS = [
  [35, 'red'], [55, 'orange'], [75, 'amber'], [100, 'yellow'], [125, 'lime'], [160, 'green'],
  [195, 'teal'], [220, 'cyan'], [255, 'blue'], [280, 'indigo'], [310, 'violet'], [345, 'magenta'], [360, 'red'],
];

function neutralName({ l, c, h }) {
  const warmTint = c >= 0.008 && h >= 40 && h <= 110;
  if (warmTint && l > 0.8) return l > 0.93 ? 'cream' : l > 0.85 ? 'sand' : 'stone';
  if (l < 0.2) return 'black';
  if (l < 0.35) return 'charcoal';
  if (l < 0.55) return 'slate grey';
  if (l < 0.8) return 'grey';
  if (l < 0.96) return 'off-white';
  return 'white';
}

export function colorName(hex) {
  const o = hexToOklch(hex);
  if (o.c < 0.03) return neutralName(o);
  let name = HUE_BANDS.find(([max]) => o.h < max)?.[1] ?? 'red';
  if ((name === 'blue' || name === 'indigo') && o.l < 0.4) name = 'navy';
  if ((name === 'orange' || name === 'amber') && o.l < 0.5 && o.c < 0.12) name = 'brown';
  if ((name === 'red' || name === 'magenta') && o.l >= 0.7) name = 'pink';
  if (name === 'orange' && o.l >= 0.78) name = 'peach';
  let modifier = '';
  if (o.l < 0.4 && name !== 'navy' && name !== 'brown') modifier = 'deep';
  else if (o.l > 0.85) modifier = 'pale';
  else if (o.c < 0.08) modifier = 'muted';
  else if (o.c > 0.16) modifier = 'vivid';
  return modifier ? `${modifier} ${name}` : name;
}
