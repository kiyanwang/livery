// Palette generation: for each recipe, jitter many candidates within its ranges,
// score them (readability, distinctness, mood fit, gamut), keep the best.
// Everything is seeded, so (brief, seed, history) always gives the same result.
import { hexToOklch, oklchToHex, contrastRatio, deltaE, hueDistance, wrapHue, warmth } from './color';
import { createRng, rangeIn, deriveSeed } from './random';
import { MOOD_TARGETS } from './tags';
import { HARMONIES } from './recipes/harmonies';
import { DIRECTIONS } from './recipes/directions';
import { describe } from './describe';

export const CANDIDATES = 200;
export const ROLES = ['primary', 'secondary', 'accent', 'dark', 'light'];
const FREE_ROLES = ['secondary', 'accent', 'dark', 'light'];
const MAX_CHROMA_LOSS = 0.35;
const NEUTRAL_CHROMA = 0.05;
export const BENT_NOTE = 'your locked colours bend this harmony';

/** A random primary that works as a brand colour. */
export function randomPrimary(rng) {
  const h = rangeIn(rng, [0, 360]);
  const l = rangeIn(rng, [0.55, 0.75]);
  const c = rangeIn(rng, [0.1, 0.2]);
  return oklchToHex({ l, c, h }).hex;
}

function hueRange(spec, primaryHue) {
  const offset = spec.hue.mode === 'relative' ? primaryHue : 0;
  return {
    mid: wrapHue(offset + (spec.hue.min + spec.hue.max) / 2),
    half: (spec.hue.max - spec.hue.min) / 2,
  };
}

const outside = (v, [min, max]) => (v < min ? min - v : v > max ? v - max : 0);
const isNeutralRole = (spec) => spec.c[1] < NEUTRAL_CHROMA;

/**
 * Place locks[1..] into the recipe's free roles (locks[0] is always the primary).
 * @returns {{ assignment: Partial<Record<string,string>>, penalty: number, bent: boolean }}
 */
export function placeLocks(recipe, locks) {
  const assignment = { primary: locks[0] };
  let penalty = 1;
  let bent = false;
  const extras = locks.slice(1);
  if (!extras.length) return { assignment, penalty, bent };

  const primaryHue = hexToOklch(locks[0]).h;
  const pairs = [];
  extras.forEach((hex, li) => {
    const lock = hexToOklch(hex);
    FREE_ROLES.forEach((role) => {
      const spec = recipe.roles[role];
      const { mid } = hueRange(spec, primaryHue);
      let hueCost = 0;
      if (!isNeutralRole(spec)) hueCost = lock.c === 0 ? 0.5 : hueDistance(lock.h, mid) / 180;
      // A colourful lock doesn't belong in a neutral role.
      const chromaCost = isNeutralRole(spec) ? 10 * Math.max(0, lock.c - spec.c[1]) : 0;
      pairs.push({ li, role, cost: hueCost + chromaCost + 2 * outside(lock.l, spec.l) });
    });
  });
  pairs.sort((a, b) => a.cost - b.cost);
  const usedLocks = new Set();
  for (const p of pairs) {
    if (usedLocks.has(p.li) || assignment[p.role]) continue;
    usedLocks.add(p.li);
    assignment[p.role] = extras[p.li];
    const spec = recipe.roles[p.role];
    const lock = hexToOklch(extras[p.li]);
    if (outside(lock.l, spec.l) > 0.15) penalty = 0.7;
    if (!isNeutralRole(spec)) {
      const { mid, half } = hueRange(spec, primaryHue);
      if (lock.c === 0 || hueDistance(lock.h, mid) > half + 30) bent = true;
    } else if (lock.c - spec.c[1] > 0.03) {
      bent = true;
    }
  }
  return { assignment, penalty, bent };
}

function moodFit(colors, moods) {
  if (!moods.length) return 1;
  const targets = { l: [], c: [], warmth: [] };
  moods.forEach((m) => {
    const t = MOOD_TARGETS[m] || {};
    Object.keys(targets).forEach((k) => { if (t[k] !== undefined) targets[k].push(t[k]); });
  });
  const lead = [colors.primary, colors.secondary, colors.accent];
  const ok = lead.map(hexToOklch);
  const actual = {
    l: ok.reduce((s, o) => s + o.l, 0) / 3,
    c: ok.reduce((s, o) => s + o.c, 0) / 3,
    warmth: lead.reduce((s, h) => s + warmth(h), 0) / 3,
  };
  const diffs = [];
  Object.entries(targets).forEach(([k, list]) => {
    if (!list.length) return;
    const target = list.reduce((s, v) => s + v, 0) / list.length;
    const d = Math.abs(actual[k] - target);
    diffs.push(k === 'warmth' ? d / 2 : d);
  });
  if (!diffs.length) return 1;
  const meanDiff = diffs.reduce((s, v) => s + v, 0) / diffs.length;
  return Math.max(0, 1 - 3 * meanDiff);
}

export function meanRoleDistance(a, b) {
  return ROLES.reduce((s, r) => s + deltaE(a[r], b[r]), 0) / ROLES.length;
}

/** 0–1. Higher is better. */
export function scorePalette(colors, { moods = [], chromaLoss = 0, previous = null, penalty = 1 }) {
  const readability =
    0.5 * Math.min(1, contrastRatio(colors.dark, colors.light) / 7) +
    0.5 * Math.min(1, Math.max(contrastRatio(colors.dark, colors.primary), contrastRatio(colors.light, colors.primary)) / 4.5);
  let minDelta = Infinity;
  for (let i = 0; i < ROLES.length; i++) {
    for (let j = i + 1; j < ROLES.length; j++) {
      minDelta = Math.min(minDelta, deltaE(colors[ROLES[i]], colors[ROLES[j]]));
    }
  }
  const distinctness = Math.min(1, minDelta / 0.12);
  let score = 0.35 * readability + 0.3 * distinctness + 0.2 * moodFit(colors, moods) + 0.15 * (1 - chromaLoss);
  score *= penalty;
  if (previous && meanRoleDistance(colors, previous) < 0.04) score *= 0.5;
  return score;
}

function buildCandidates(recipe, assignment, primaryHue, seed, chromaScale) {
  const out = [];
  for (let i = 0; i < CANDIDATES; i++) {
    const rng = createRng(deriveSeed(seed, recipe.id, chromaScale, i));
    const colors = { ...assignment };
    let maxLoss = 0;
    for (const role of FREE_ROLES) {
      if (colors[role]) continue;
      const spec = recipe.roles[role];
      const offset = spec.hue.mode === 'relative' ? primaryHue : 0;
      const h = wrapHue(offset + rangeIn(rng, [spec.hue.min, spec.hue.max]));
      const l = rangeIn(rng, spec.l);
      const c = rangeIn(rng, spec.c) * chromaScale;
      const { hex, chromaLoss } = oklchToHex({ l, c, h });
      colors[role] = hex;
      maxLoss = Math.max(maxLoss, chromaLoss);
    }
    const distinct = new Set(ROLES.map((r) => colors[r])).size === ROLES.length;
    out.push({ colors, maxLoss, distinct });
  }
  return out;
}

/** @returns {import('./types').Palette} */
export function generateForRecipe(recipe, { primary, locks = [], moods = [], audiences = [], seed, previous = null }) {
  const lockList = locks.length ? [primary, ...locks.slice(1)] : [primary];
  const { assignment, penalty, bent } = placeLocks(recipe, lockList);
  const primaryHue = hexToOklch(primary).h;

  const pick = (chromaScale, strict) => {
    let best = null;
    for (const cand of buildCandidates(recipe, assignment, primaryHue, seed, chromaScale)) {
      if (strict && (cand.maxLoss > MAX_CHROMA_LOSS || !cand.distinct)) continue;
      const score = scorePalette(cand.colors, { moods, chromaLoss: cand.maxLoss, previous, penalty })
        * (cand.distinct ? 1 : 0.01);
      if (!best || score > best.score) best = { ...cand, score };
    }
    return best;
  };
  const best = pick(1, true) || pick(0.5, true) || pick(0.5, false);

  const locked = locks.length ? ROLES.filter((r) => assignment[r]) : [];
  const palette = {
    id: recipe.id,
    recipeId: recipe.id,
    kind: recipe.kind,
    name: recipe.name,
    colors: Object.fromEntries(ROLES.map((r) => [r, best.colors[r]])),
    locked,
    score: best.score,
    match: null,
    description: '',
    note: recipe.kind === 'harmony' && bent ? BENT_NOTE : null,
    pairing: recipe.pairing,
  };
  palette.description = describe(palette, recipe, { moods, audiences });
  return palette;
}

export function tagMatch(recipe, brief) {
  const total = brief.moods.length + brief.audiences.length;
  if (!total) return 0.5;
  const hits = recipe.moods.filter((m) => brief.moods.includes(m)).length
    + recipe.audiences.filter((a) => brief.audiences.includes(a)).length;
  return hits / total;
}

function rankDirections(scored, hasTags) {
  scored.sort((a, b) => b.palette.match - a.palette.match);
  const chosen = [];
  const tooClose = (p) => chosen.some((c) => meanRoleDistance(c.colors, p.colors) < 0.05);
  for (const s of scored) {
    if (chosen.length >= 6) break;
    if (hasTags && s.tagMatch === 0) continue;
    if (tooClose(s.palette)) continue;
    chosen.push(s.palette);
  }
  for (const relaxClose of [false, true]) {
    for (const s of scored) {
      if (chosen.length >= 4) break;
      if (chosen.includes(s.palette)) continue;
      if (!relaxClose && tooClose(s.palette)) continue;
      chosen.push(s.palette);
    }
  }
  return chosen;
}

/**
 * @param {import('./types').Brief} brief
 * @returns {{ primary: string, directions: import('./types').Palette[], harmonies: import('./types').Palette[] }}
 */
export function generateAll(brief, seed, history = {}) {
  const primary = brief.locks[0] || randomPrimary(createRng(deriveSeed(seed, 'primary')));
  const opts = (recipe) => ({
    primary, locks: brief.locks, moods: brief.moods, audiences: brief.audiences, seed,
    previous: history[recipe.id] || null,
  });
  const harmonies = HARMONIES.map((r) => generateForRecipe(r, opts(r)));
  const scored = DIRECTIONS.map((r) => {
    const palette = generateForRecipe(r, opts(r));
    const tm = tagMatch(r, brief);
    palette.match = Math.round(100 * (0.6 * tm + 0.4 * palette.score));
    return { palette, tagMatch: tm };
  });
  const directions = rankDirections(scored, brief.moods.length + brief.audiences.length > 0);
  return { primary, directions, harmonies };
}
