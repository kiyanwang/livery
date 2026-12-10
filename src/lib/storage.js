// Saved palettes live in localStorage. Hex values are the source of truth.
import { normalizeHex } from './color';
import { MOODS, AUDIENCES } from './tags';

export const STORAGE_KEY = 'livery.saved.v1';
const ROLES = ['primary', 'secondary', 'accent', 'dark', 'light'];

const valid = (e) => e && typeof e === 'object' && typeof e.id === 'string' && e.colors
  && ROLES.every((r) => normalizeHex(e.colors[r]));

// Entries too damaged to use are kept here and written back untouched, so a save never destroys them.
let unreadable = [];

export function loadSaved() {
  let raw;
  try {
    raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
  } catch {
    console.warn('livery: saved palettes could not be read and were ignored');
    return [];
  }
  if (!Array.isArray(raw)) {
    console.warn('livery: saved palettes were not a list and were ignored');
    return [];
  }
  unreadable = raw.filter((e) => !valid(e));
  if (unreadable.length) console.warn(`livery: ${unreadable.length} saved palette(s) could not be read and were kept as they are`);
  return raw.filter(valid).map(repair);
}

const list = (v) => (Array.isArray(v) ? v : []);

/** Fill in or clean anything else so a damaged entry can't break the UI. */
function repair(e) {
  const brief = e.brief && typeof e.brief === 'object' ? e.brief : {};
  return {
    ...e,
    colors: Object.fromEntries(ROLES.map((r) => [r, normalizeHex(e.colors[r])])),
    name: typeof e.name === 'string' && e.name.trim() ? e.name : 'Untitled palette',
    savedAt: Number.isFinite(e.savedAt) ? e.savedAt : 0,
    pairing: typeof e.pairing === 'string' ? e.pairing : 'inter-inter',
    description: typeof e.description === 'string' ? e.description : '',
    recipeId: typeof e.recipeId === 'string' ? e.recipeId : '',
    seed: Number.isInteger(e.seed) && e.seed >= 0 ? e.seed : 0,
    brief: {
      locks: [...new Set(list(brief.locks).map(normalizeHex).filter(Boolean))].slice(0, 3),
      moods: list(brief.moods).filter((m) => MOODS.includes(m)),
      audiences: list(brief.audiences).filter((a) => AUDIENCES.includes(a)),
    },
  };
}

export function writeSaved(list) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([...list, ...unreadable]));
  } catch {
    console.warn('livery: could not save palettes (storage full or blocked)');
  }
}
