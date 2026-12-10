// All app state in one reducer. Results are derived from (brief, seed, history, shuffles).
import { useEffect, useMemo, useReducer } from 'react';
import { generateAll, generateForRecipe, tagMatch } from '../lib/generate';
import { HARMONIES } from '../lib/recipes/harmonies';
import { DIRECTIONS } from '../lib/recipes/directions';
import { normalizeHex } from '../lib/color';
import { newSeed, deriveSeed } from '../lib/random';
import { encodeHash, decodeHash } from '../lib/urlState';
import { loadSaved, writeSaved } from '../lib/storage';

export const MAX_LOCKS = 3;
export const DEFAULT_COPY = {
  heading: 'Make every launch feel like an event',
  body: 'A short paragraph shows how body text sits on your background at reading size, so you can judge comfort as well as contrast.',
};
const RECIPES = Object.fromEntries([...HARMONIES, ...DIRECTIONS].map((r) => [r.id, r]));
const EMPTY_BRIEF = { locks: [], moods: [], audiences: [] };

function initialState() {
  const fromHash = decodeHash(typeof window !== 'undefined' ? window.location.hash : '');
  return {
    brief: fromHash ? fromHash.brief : EMPTY_BRIEF,
    seed: fromHash ? fromHash.seed : newSeed(),
    tab: 'directions',
    selectedId: null,
    history: {},
    shuffles: {},
    fontOverrides: {},
    sampleCopy: DEFAULT_COPY,
    surface: 'light',
    view: 'generate',
    exportOpen: false,
    saved: loadSaved(),
    openSavedId: null,
  };
}

const toggle = (list, item) => (list.includes(item) ? list.filter((x) => x !== item) : [...list, item]);
const withBrief = (state, brief) => ({ ...state, brief: { ...state.brief, ...brief } });

function reducer(state, action) {
  switch (action.type) {
    case 'setLocks': return withBrief(state, { locks: action.locks });
    case 'toggleMood': return withBrief(state, { moods: toggle(state.brief.moods, action.mood) });
    case 'toggleAudience': return withBrief(state, { audiences: toggle(state.brief.audiences, action.audience) });
    case 'regenerate':
      return { ...state, seed: action.seed, history: action.history, shuffles: {} };
    case 'randomize':
      return { ...withBrief(state, { locks: [] }), seed: action.seed, history: action.history, shuffles: {} };
    case 'shuffle':
      return { ...state, shuffles: { ...state.shuffles, [action.id]: (state.shuffles[action.id] || 0) + 1 } };
    case 'set': return { ...state, ...action.patch };
    case 'setFont': return { ...state, fontOverrides: { ...state.fontOverrides, [action.id]: action.pairing } };
    case 'setSampleCopy': return { ...state, sampleCopy: { ...state.sampleCopy, ...action.copy } };
    case 'setSaved': return { ...state, saved: action.saved };
    case 'useBrief':
      return { ...state, brief: action.brief, seed: action.seed, history: {}, shuffles: {}, view: 'generate', selectedId: null };
    default: return state;
  }
}

function deriveResults(state) {
  const { brief, seed, history, shuffles } = state;
  const base = generateAll(brief, seed, history);
  const reshuffle = (palette) => {
    const count = shuffles[palette.recipeId];
    if (!count) return palette;
    const recipe = RECIPES[palette.recipeId];
    const next = generateForRecipe(recipe, {
      primary: base.primary, locks: brief.locks, moods: brief.moods, audiences: brief.audiences,
      seed: deriveSeed(seed, recipe.id, 'shuffle', count), previous: palette.colors,
    });
    if (palette.match !== null) next.match = Math.round(100 * (0.6 * tagMatch(recipe, brief) + 0.4 * next.score));
    return next;
  };
  return { primary: base.primary, directions: base.directions.map(reshuffle), harmonies: base.harmonies.map(reshuffle) };
}

const colorsByRecipe = (results) =>
  Object.fromEntries([...results.directions, ...results.harmonies].map((p) => [p.recipeId, p.colors]));

export function useLivery() {
  const [state, dispatch] = useReducer(reducer, undefined, initialState);
  const results = useMemo(() => deriveResults(state), [state.brief, state.seed, state.history, state.shuffles]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    window.history.replaceState(null, '', encodeHash(state.brief, state.seed));
  }, [state.brief, state.seed]);

  // A livery link opened in a tab that already has livery open only changes the hash.
  useEffect(() => {
    const onHash = () => {
      const next = decodeHash(window.location.hash);
      if (next) dispatch({ type: 'useBrief', brief: next.brief, seed: next.seed });
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const palettes = state.tab === 'directions' ? results.directions : results.harmonies;
  const selected = palettes.find((p) => p.id === state.selectedId) || palettes[0] || null;
  const openSaved = state.saved.find((s) => s.id === state.openSavedId) || state.saved[0] || null;
  const setSaved = (saved) => { writeSaved(saved); dispatch({ type: 'setSaved', saved }); };

  const actions = {
    addLock(input) {
      const hex = normalizeHex(input);
      if (!hex) return 'Enter a hex colour like #FC7112.';
      if (state.brief.locks.includes(hex)) return `${hex} is already locked.`;
      if (state.brief.locks.length >= MAX_LOCKS) return `You can lock up to ${MAX_LOCKS} colours.`;
      dispatch({ type: 'setLocks', locks: [...state.brief.locks, hex] });
      return null;
    },
    lockFromSwatch(hex) {
      if (!state.brief.locks.length && hex !== results.primary) {
        dispatch({ type: 'setLocks', locks: [results.primary, hex] });
        return null;
      }
      return actions.addLock(hex);
    },
    removeLock(i) { dispatch({ type: 'setLocks', locks: state.brief.locks.filter((_, j) => j !== i) }); },
    moveLock(from, to) {
      const locks = [...state.brief.locks];
      if (to < 0 || to >= locks.length) return;
      const [hex] = locks.splice(from, 1);
      locks.splice(to, 0, hex);
      dispatch({ type: 'setLocks', locks });
    },
    toggleMood(mood) { dispatch({ type: 'toggleMood', mood }); },
    toggleAudience(audience) { dispatch({ type: 'toggleAudience', audience }); },
    regenerate() { dispatch({ type: 'regenerate', seed: newSeed(), history: colorsByRecipe(results) }); },
    randomize() { dispatch({ type: 'randomize', seed: newSeed(), history: colorsByRecipe(results) }); },
    shuffleCard(id) { dispatch({ type: 'shuffle', id }); },
    select(id) { dispatch({ type: 'set', patch: { selectedId: id } }); },
    setTab(tab) { dispatch({ type: 'set', patch: { tab, selectedId: null } }); },
    setFont(id, pairing) { dispatch({ type: 'setFont', id, pairing }); },
    setSampleCopy(copy) { dispatch({ type: 'setSampleCopy', copy }); },
    setSurface(surface) { dispatch({ type: 'set', patch: { surface } }); },
    setView(view) { dispatch({ type: 'set', patch: { view } }); },
    openExport() { dispatch({ type: 'set', patch: { exportOpen: true } }); },
    closeExport() { dispatch({ type: 'set', patch: { exportOpen: false } }); },
    savePalette(palette, pairing = palette.pairing) {
      const entry = {
        id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
        name: palette.name, savedAt: Date.now(), colors: { ...palette.colors }, pairing,
        description: palette.description, recipeId: palette.recipeId, brief: state.brief, seed: state.seed,
      };
      setSaved([entry, ...state.saved]);
    },
    renameSaved(id, name) { setSaved(state.saved.map((s) => (s.id === id ? { ...s, name } : s))); },
    deleteSaved(id) { setSaved(state.saved.filter((s) => s.id !== id)); },
    openSaved(id) { dispatch({ type: 'set', patch: { openSavedId: id } }); },
    useSavedBrief(id) {
      const s = state.saved.find((x) => x.id === id);
      if (s) dispatch({ type: 'useBrief', brief: s.brief, seed: s.seed });
    },
  };

  return { state, results, palettes, selected, openSaved, actions };
}
