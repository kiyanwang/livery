// Shared JSDoc types. No runtime code.

/** @typedef {'primary'|'secondary'|'accent'|'dark'|'light'} Role */
/** @typedef {{ locks: string[], moods: string[], audiences: string[] }} Brief  locks: ≤3 uppercase hex, locks[0] = primary */
/** @typedef {{ l: number, c: number, h: number }} Oklch  l 0–1, c ≥ 0, h 0–360 (0 when achromatic) */
/** @typedef {{ mode: 'relative'|'anchored', min: number, max: number }} HueSpec  degrees; relative = offset from primary hue */
/** @typedef {{ hue: HueSpec, l: [number, number], c: [number, number] }} RoleSpec */
/**
 * @typedef {{ id: string, kind: 'direction'|'harmony', name: string, moods: string[], audiences: string[],
 *   harmony: string, roles: Record<'secondary'|'accent'|'dark'|'light', RoleSpec>,
 *   pairing: string, template: string[] }} Recipe
 */
/**
 * @typedef {{ id: string, recipeId: string, kind: 'direction'|'harmony', name: string,
 *   colors: Record<Role, string>, locked: Role[], score: number, match: number|null,
 *   description: string, note: string|null, pairing: string }} Palette  score 0–1; match 0–100 for directions
 */
/**
 * @typedef {{ id: string, name: string, savedAt: number, colors: Record<Role,string>, pairing: string,
 *   description: string, recipeId: string, brief: Brief, seed: number }} SavedPalette
 */

export {};
