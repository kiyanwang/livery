// Rule-based descriptions: fill a recipe's template with the palette's real colour names
// and the brief's matched mood and audience phrases.
import { colorName } from './names';
import { AUDIENCE_PHRASES } from './tags';

const joinAnd = (list) => list.join(' and ');

export function describe(palette, recipe, brief) {
  const audiences = recipe.audiences.filter((a) => (brief.audiences || []).includes(a));
  const moods = recipe.moods.filter((m) => (brief.moods || []).includes(m));
  const audience = audiences.length
    ? joinAnd(audiences.map((a) => AUDIENCE_PHRASES[a]))
    : recipe.audiences.length ? AUDIENCE_PHRASES[recipe.audiences[0]] : 'most uses';
  const mood = moods.length ? joinAnd(moods) : recipe.moods[0] || 'balanced';
  const slots = { audience, mood };
  for (const [role, hex] of Object.entries(palette.colors)) slots[role] = colorName(hex);
  return recipe.template
    .join(' ')
    .replace(/\{(\w+)\}/g, (whole, key) => slots[key] ?? whole)
    .replace(/\b([Aa]) (?=[aeiou])/g, '$1n ');
}
