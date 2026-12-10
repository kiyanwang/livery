// The six classic colour relationships, built around the primary.
// Neutrals default to near-black and near-white tinted toward the primary.

const rel = (min, max) => ({ mode: 'relative', min, max });
const chroma = (hue, l = [0.45, 0.8], c = [0.08, 0.2]) => ({ hue, l, c });
const DARK = { hue: rel(-10, 10), l: [0.16, 0.24], c: [0.02, 0.05] };
const LIGHT = { hue: rel(-10, 10), l: [0.95, 0.98], c: [0.01, 0.03] };

const harmony = (id, name, pairing, roles, template) => ({
  id, kind: 'harmony', name, harmony: id, moods: [], audiences: [], pairing,
  roles: { dark: DARK, light: LIGHT, ...roles }, template,
});

export const HARMONIES = [
  harmony('analogous', 'Analogous', 'dm-serif-dm-sans',
    { secondary: chroma(rel(25, 45)), accent: chroma(rel(-45, -25)) },
    ['Analogous colours sit side by side on the colour wheel, so the {secondary} and {accent} feel like close relatives of the {primary}.',
      'It is calm and cohesive, and works best when one colour clearly leads.']),
  harmony('complementary', 'Complementary', 'montserrat-open-sans',
    { secondary: chroma(rel(170, 190)), accent: chroma(rel(-10, 10), [0.82, 0.9]) },
    ['The {secondary} sits opposite the {primary} on the colour wheel, which gives the strongest possible contrast.',
      'Use one as the hero and the other in small doses; the lighter {accent} softens the pairing.']),
  harmony('split-complementary', 'Split-complementary', 'syne-inter',
    { secondary: chroma(rel(140, 160)), accent: chroma(rel(200, 220)) },
    ['Instead of the direct opposite, the {secondary} and {accent} sit either side of it, so the {primary} gets contrast with less tension.',
      'It is a forgiving way to get variety without clashes.']),
  harmony('triadic', 'Triadic', 'poppins-nunito-sans',
    { secondary: chroma(rel(110, 130)), accent: chroma(rel(230, 250)) },
    ['Triadic colours are spaced evenly around the wheel, so the {primary}, {secondary} and {accent} feel balanced and lively.',
      'It suits playful work; let one colour dominate and keep the other two as support.']),
  harmony('square', 'Square', 'bricolage-inter',
    {
      secondary: chroma(rel(80, 100)),
      accent: chroma(rel(170, 190)),
      light: { hue: rel(260, 280), l: [0.94, 0.97], c: [0.03, 0.05] },
    },
    ['A square uses four hues spaced evenly around the wheel: the {primary}, {secondary}, {accent} and a fourth that tints the {light} background.',
      'It is rich and varied, so it needs a clear lead colour and plenty of neutral space.']),
  harmony('monochromatic', 'Monochromatic', 'inter-inter',
    {
      secondary: chroma(rel(-8, 8), [0.3, 0.42]),
      accent: chroma(rel(-8, 8), [0.8, 0.88]),
    },
    ['Every colour is a lighter or darker version of the {primary}, from the darker {secondary} to the lighter {accent}.',
      'It is quiet, consistent and easy to get right; hierarchy comes from lightness rather than hue.']),
];
