// Colour maths. Generation and scoring work in OKLCH/OKLab; contrast uses WCAG 2.x on sRGB hex.
// culori/fn with only the colour spaces used here keeps the bundle small.
import {
  useMode as registerMode, modeRgb, modeLrgb, modeOklab, modeOklch,
  converter, formatHex, clampChroma, wcagContrast, differenceEuclidean,
} from 'culori/fn';

registerMode(modeRgb);
registerMode(modeLrgb);
registerMode(modeOklab);
registerMode(modeOklch);

const toOklch = converter('oklch');
const oklabDistance = differenceEuclidean('oklab');
const ACHROMATIC = 0.0005;

/** Trim, add '#', expand 3-digit, uppercase. Returns null when the input isn't a hex colour. */
export function normalizeHex(input) {
  if (typeof input !== 'string') return null;
  let s = input.trim().replace(/^#/, '');
  if (/^[0-9a-f]{3}$/i.test(s)) s = s.split('').map((ch) => ch + ch).join('');
  if (!/^[0-9a-f]{6}$/i.test(s)) return null;
  return `#${s.toUpperCase()}`;
}

/** @returns {{l:number,c:number,h:number}} hue is 0 for achromatic colours */
export function hexToOklch(hex) {
  const o = toOklch(hex);
  const c = o.c ?? 0;
  if (c < ACHROMATIC || o.h === undefined || Number.isNaN(o.h)) return { l: o.l, c: 0, h: 0 };
  return { l: o.l, c, h: o.h };
}

/** Map into sRGB by reducing chroma. chromaLoss is the fraction of requested chroma lost. */
export function oklchToHex({ l, c, h }) {
  const L = Math.min(1, Math.max(0, l));
  const C = Math.max(0, c);
  const clamped = clampChroma({ mode: 'oklch', l: L, c: C, h: wrapHue(h) }, 'oklch');
  const achieved = clamped.c ?? 0;
  const chromaLoss = C > 0 ? Math.max(0, (C - achieved) / C) : 0;
  return { hex: formatHex(clamped).toUpperCase(), chromaLoss };
}

export function contrastRatio(hexA, hexB) {
  return wcagContrast(hexA, hexB);
}

/** Badge for a contrast ratio: AAA ≥ 7, AA ≥ 4.5, AA Large ≥ 3, otherwise Fail. */
export function contrastBadge(ratio) {
  if (ratio >= 7) return 'AAA';
  if (ratio >= 4.5) return 'AA';
  if (ratio >= 3) return 'AA Large';
  return 'Fail';
}

export function deltaE(hexA, hexB) {
  return oklabDistance(hexA, hexB);
}

export function wrapHue(h) {
  return ((h % 360) + 360) % 360;
}

export function hueDistance(a, b) {
  const d = Math.abs(wrapHue(a) - wrapHue(b));
  return d > 180 ? 360 - d : d;
}

/** −1 (cool) … 1 (warm), scaled down for low-chroma colours. */
export function warmth(hex) {
  const { c, h } = hexToOklch(hex);
  if (c === 0) return 0;
  return Math.cos(((h - 50) * Math.PI) / 180) * Math.min(1, c / 0.1);
}
