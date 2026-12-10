// Curated heading/body pairings from Google Fonts (all open licences), loaded on demand.

const pair = (id, label, heading, body, moods) => ({
  id, label, heading: { family: heading, weights: [600, 700] }, body: { family: body, weights: [400, 600] }, moods,
});

export const PAIRINGS = [
  pair('sora-manrope', 'Sora + Manrope', 'Sora', 'Manrope', ['fresh', 'energetic']),
  pair('space-grotesk-inter', 'Space Grotesk + Inter', 'Space Grotesk', 'Inter', ['bold', 'fresh']),
  pair('fraunces-inter', 'Fraunces + Inter', 'Fraunces', 'Inter', ['premium', 'warm']),
  pair('dm-serif-dm-sans', 'DM Serif Display + DM Sans', 'DM Serif Display', 'DM Sans', ['premium', 'calm']),
  pair('playfair-source-sans', 'Playfair Display + Source Sans 3', 'Playfair Display', 'Source Sans 3', ['premium']),
  pair('ibm-plex', 'IBM Plex Sans + IBM Plex Serif', 'IBM Plex Sans', 'IBM Plex Serif', ['trustworthy']),
  pair('bricolage-inter', 'Bricolage Grotesque + Inter', 'Bricolage Grotesque', 'Inter', ['playful', 'warm']),
  pair('outfit-figtree', 'Outfit + Figtree', 'Outfit', 'Figtree', ['calm', 'fresh']),
  pair('baskerville-lato', 'Libre Baskerville + Lato', 'Libre Baskerville', 'Lato', ['trustworthy', 'warm']),
  pair('syne-inter', 'Syne + Inter', 'Syne', 'Inter', ['bold', 'energetic']),
  pair('archivo-work-sans', 'Archivo + Work Sans', 'Archivo', 'Work Sans', ['bold', 'energetic']),
  pair('lora-merriweather', 'Lora + Merriweather Sans', 'Lora', 'Merriweather Sans', ['natural', 'calm']),
  pair('poppins-nunito-sans', 'Poppins + Nunito Sans', 'Poppins', 'Nunito Sans', ['playful', 'energetic']),
  pair('montserrat-open-sans', 'Montserrat + Open Sans', 'Montserrat', 'Open Sans', ['bold', 'trustworthy']),
  pair('inter-inter', 'Inter', 'Inter', 'Inter', ['minimal']),
];

export const PAIRING_BY_ID = Object.fromEntries(PAIRINGS.map((p) => [p.id, p]));

export function fontHref(pairing) {
  const families = new Map();
  for (const f of [pairing.heading, pairing.body]) {
    const weights = new Set([...(families.get(f.family) || []), ...f.weights]);
    families.set(f.family, weights);
  }
  const params = [...families].map(([family, weights]) =>
    `family=${family.replace(/ /g, '+')}:wght@${[...weights].sort((a, b) => a - b).join(';')}`);
  return `https://fonts.googleapis.com/css2?${params.join('&')}&display=swap`;
}

const errorListeners = new Set();

/** Subscribe to font load failures (e.g. offline). Returns an unsubscribe function. */
export function onFontError(cb) {
  errorListeners.add(cb);
  return () => errorListeners.delete(cb);
}

export function loadPairing(pairing) {
  if (!pairing || typeof document === 'undefined') return;
  const id = `font-${pairing.id}`;
  if (document.getElementById(id)) return;
  const link = document.createElement('link');
  link.id = id;
  link.rel = 'stylesheet';
  link.href = fontHref(pairing);
  link.onerror = () => errorListeners.forEach((cb) => cb(pairing));
  document.head.appendChild(link);
}

export const fontStack = (family) => `"${family}", system-ui, sans-serif`;
