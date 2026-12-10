/** Copy text; rejects when the browser has no clipboard or refuses access. */
export function copyText(text) {
  if (!navigator.clipboard?.writeText) return Promise.reject(new Error('Clipboard unavailable'));
  return navigator.clipboard.writeText(text);
}
