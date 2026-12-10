// 50–900 scales. The base colour keeps its exact hex at the step nearest its lightness;
// the other steps bend toward it so the scale stays smooth.
import { hexToOklch, oklchToHex } from './color';

export const STEPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900];
const TARGET_L = [0.97, 0.93, 0.86, 0.78, 0.69, 0.6, 0.51, 0.42, 0.33, 0.24];

export function tintScale(hex) {
  const base = hexToOklch(hex);
  let baseIndex = 0;
  TARGET_L.forEach((t, i) => {
    if (Math.abs(t - base.l) < Math.abs(TARGET_L[baseIndex] - base.l)) baseIndex = i;
  });
  const delta = base.l - TARGET_L[baseIndex];
  const scale = {};
  STEPS.forEach((step, i) => {
    if (i === baseIndex) {
      scale[step] = hex;
      return;
    }
    const d = Math.abs(i - baseIndex);
    const D = (i < baseIndex ? baseIndex : STEPS.length - 1 - baseIndex) + 1;
    const l = TARGET_L[i] + delta * (1 - d / D);
    const c = Math.max(0, base.c * (1 - 0.6 * (Math.abs(l - base.l) / 0.7) ** 2));
    scale[step] = oklchToHex({ l, c, h: base.h }).hex;
  });
  return { scale, baseStep: STEPS[baseIndex] };
}
