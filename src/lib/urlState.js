// Brief + seed in the URL hash, so a generated result can be bookmarked.
// Format: #v1;l=FC7112,0F172A;m=energetic,bold;a=corporate;s=123456
import { normalizeHex } from './color';
import { MOODS, AUDIENCES } from './tags';

export function encodeHash(brief, seed) {
  const parts = ['v1'];
  if (brief.locks.length) parts.push(`l=${brief.locks.map((h) => h.slice(1)).join(',')}`);
  if (brief.moods.length) parts.push(`m=${brief.moods.join(',')}`);
  if (brief.audiences.length) parts.push(`a=${brief.audiences.join(',')}`);
  parts.push(`s=${seed}`);
  return `#${parts.join(';')}`;
}

/** @returns {{ brief: import('./types').Brief, seed: number } | null} */
export function decodeHash(hash) {
  if (typeof hash !== 'string') return null;
  let text = hash.replace(/^#/, '');
  try {
    text = decodeURIComponent(text); // chat apps sometimes re-encode ; and ,
  } catch {
    return null;
  }
  const parts = text.split(';');
  if (parts[0] !== 'v1') return null;
  const fields = Object.fromEntries(parts.slice(1).map((p) => {
    const i = p.indexOf('=');
    return i < 0 ? [p, ''] : [p.slice(0, i), p.slice(i + 1)];
  }));
  const list = (v) => (v ? v.split(',') : []);
  const seed = Number(fields.s);
  if (!Number.isInteger(seed) || seed < 0 || seed >= 2 ** 32) return null;
  const locks = [...new Set(list(fields.l).map(normalizeHex).filter(Boolean))].slice(0, 3);
  const moods = list(fields.m).filter((m) => MOODS.includes(m));
  const audiences = list(fields.a).filter((a) => AUDIENCES.includes(a));
  return { brief: { locks, moods, audiences }, seed };
}
