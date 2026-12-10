// Saved palettes live in localStorage. Hex values are the source of truth.
import { normalizeHex } from './color';

export const STORAGE_KEY = 'livery.saved.v1';
const ROLES = ['primary', 'secondary', 'accent', 'dark', 'light'];

const valid = (e) => e && typeof e === 'object' && typeof e.id === 'string' && e.colors
  && ROLES.every((r) => normalizeHex(e.colors[r]) === e.colors[r]);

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
  return raw.filter(valid);
}

export function writeSaved(list) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  } catch {
    console.warn('livery: could not save palettes (storage full or blocked)');
  }
}
