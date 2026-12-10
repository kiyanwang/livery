// Named brand directions. Each is a recipe: hue targets per role (relative to the primary
// or anchored to an absolute hue range), lightness/chroma ranges, tags, a default font
// pairing and a description template.

const rel = (min, max) => ({ mode: 'relative', min, max });
const abs = (min, max) => ({ mode: 'anchored', min, max });
const role = (hue, l, c) => ({ hue, l, c });

const direction = (d) => ({ kind: 'direction', ...d });

export const DIRECTIONS = [
  direction({
    id: 'confident-corporate', name: 'Confident Corporate', harmony: 'complementary',
    moods: ['trustworthy'], audiences: ['corporate', 'older', 'broad'], pairing: 'ibm-plex',
    roles: {
      secondary: role(abs(222, 262), [0.28, 0.4], [0.06, 0.12]),
      accent: role(rel(150, 210), [0.55, 0.7], [0.08, 0.14]),
      dark: role(abs(230, 260), [0.16, 0.22], [0.02, 0.04]),
      light: role(abs(60, 90), [0.96, 0.98], [0.005, 0.02]),
    },
    template: [
      'The {secondary} steadies the {primary}, so it reads as confident rather than loud: good for {audience}.',
      'The {light} background keeps long text easy to read.',
      'Save the {accent} for calls to action.',
    ],
  }),
  direction({
    id: 'bold-playful', name: 'Bold & Playful', harmony: 'triadic',
    moods: ['playful', 'energetic', 'bold'], audiences: ['younger', 'consumer'], pairing: 'poppins-nunito-sans',
    roles: {
      secondary: role(rel(110, 130), [0.6, 0.75], [0.14, 0.2]),
      accent: role(rel(230, 250), [0.65, 0.8], [0.14, 0.2]),
      dark: role(rel(-10, 10), [0.18, 0.24], [0.03, 0.06]),
      light: role(rel(-10, 10), [0.96, 0.98], [0.01, 0.03]),
    },
    template: [
      'The {secondary} and {accent} spin off the {primary} at full strength, so everything feels lively and {mood}.',
      'It suits {audience}, where standing out matters more than restraint.',
      'Keep the {light} background generous so the colour has room to breathe.',
    ],
  }),
  direction({
    id: 'warm-heritage', name: 'Warm Heritage', harmony: 'analogous',
    moods: ['warm', 'trustworthy'], audiences: ['older', 'broad'], pairing: 'baskerville-lato',
    roles: {
      secondary: role(abs(30, 60), [0.35, 0.48], [0.06, 0.11]),
      accent: role(abs(70, 95), [0.7, 0.8], [0.07, 0.12]),
      dark: role(abs(40, 70), [0.2, 0.26], [0.02, 0.04]),
      light: role(abs(75, 90), [0.95, 0.97], [0.015, 0.03]),
    },
    template: [
      'An earthy {secondary} and a soft {accent} give the {primary} a sense of craft and history.',
      'The {light} background and {dark} text feel like good paper and ink, which reads as {mood} to {audience}.',
      'Use the {primary} for headlines and key moments.',
    ],
  }),
  direction({
    id: 'calm-clinical', name: 'Calm & Clinical', harmony: 'analogous',
    moods: ['calm', 'trustworthy', 'fresh'], audiences: ['corporate', 'older'], pairing: 'outfit-figtree',
    roles: {
      secondary: role(abs(195, 235), [0.7, 0.85], [0.04, 0.08]),
      accent: role(abs(170, 200), [0.6, 0.7], [0.06, 0.1]),
      dark: role(abs(225, 255), [0.2, 0.26], [0.02, 0.04]),
      light: role(abs(200, 230), [0.96, 0.98], [0.005, 0.015]),
    },
    template: [
      'An airy {secondary} and a cool {light} background calm the {primary} down, so use it sparingly for highlights.',
      'The result feels {mood}, clean and dependable, good for {audience}.',
      'The {dark} text keeps everything crisp, and the {accent} works for quiet status colours.',
    ],
  }),
  direction({
    id: 'premium-dark', name: 'Premium Dark', harmony: 'monochromatic',
    moods: ['premium', 'minimal', 'bold'], audiences: ['older', 'corporate'], pairing: 'playfair-source-sans',
    roles: {
      secondary: role(rel(-10, 10), [0.25, 0.35], [0.03, 0.06]),
      accent: role(abs(70, 90), [0.75, 0.85], [0.06, 0.1]),
      dark: role(abs(250, 290), [0.13, 0.18], [0.005, 0.02]),
      light: role(abs(70, 95), [0.93, 0.96], [0.01, 0.025]),
    },
    template: [
      'A near-black {dark} and a deep {secondary} let the {primary} glow like a jewel.',
      'A touch of {accent} adds polish without shouting, and it lands as {mood} for {audience}.',
      'Try the dark surface: the {light} works best as text on dark backgrounds.',
    ],
  }),
  direction({
    id: 'fresh-youthful', name: 'Fresh & Youthful', harmony: 'analogous',
    moods: ['fresh', 'energetic', 'playful'], audiences: ['younger', 'consumer'], pairing: 'sora-manrope',
    roles: {
      secondary: role(rel(30, 55), [0.7, 0.82], [0.1, 0.16]),
      accent: role(rel(160, 200), [0.65, 0.78], [0.12, 0.18]),
      dark: role(rel(-10, 10), [0.2, 0.26], [0.03, 0.05]),
      light: role(rel(-10, 10), [0.96, 0.985], [0.01, 0.025]),
    },
    template: [
      'A bright {secondary} sits right next to the {primary}, and a {accent} pop keeps it from feeling one-note.',
      'It is light, {mood} and quick to read, made for {audience}.',
      'Let the {light} background do most of the work.',
    ],
  }),
  direction({
    id: 'natural-grounded', name: 'Natural & Grounded', harmony: 'analogous',
    moods: ['natural', 'calm'], audiences: ['broad'], pairing: 'lora-merriweather',
    roles: {
      secondary: role(abs(120, 160), [0.4, 0.55], [0.05, 0.1]),
      accent: role(abs(50, 75), [0.6, 0.72], [0.06, 0.11]),
      dark: role(abs(60, 120), [0.2, 0.26], [0.02, 0.04]),
      light: role(abs(75, 95), [0.95, 0.97], [0.01, 0.03]),
    },
    template: [
      'A leafy {secondary} and a sun-warmed {accent} root the {primary} in something natural and unhurried.',
      'The soft {light} and {dark} keep it {mood}, which works for {audience}.',
      'Use the {primary} for the moments you want noticed.',
    ],
  }),
  direction({
    id: 'minimal-mono', name: 'Minimal Mono', harmony: 'monochromatic',
    moods: ['minimal', 'premium', 'calm'], audiences: ['corporate', 'broad'], pairing: 'inter-inter',
    roles: {
      secondary: role(rel(-8, 8), [0.3, 0.4], [0.05, 0.1]),
      accent: role(rel(-8, 8), [0.82, 0.9], [0.03, 0.07]),
      dark: role(rel(-10, 10), [0.16, 0.22], [0.01, 0.03]),
      light: role(rel(-10, 10), [0.97, 0.99], [0.003, 0.012]),
    },
    template: [
      'Everything here is a shade of the {primary}: a deep {secondary}, a pale {accent} and quiet near-neutrals.',
      'It feels {mood} and assured, a safe system for {audience}.',
      'Hierarchy comes from lightness, so keep the {primary} for actions.',
    ],
  }),
  direction({
    id: 'energetic-contrast', name: 'Energetic Contrast', harmony: 'complementary',
    moods: ['energetic', 'bold'], audiences: ['consumer', 'younger'], pairing: 'archivo-work-sans',
    roles: {
      secondary: role(rel(165, 195), [0.5, 0.65], [0.13, 0.2]),
      accent: role(rel(20, 45), [0.78, 0.88], [0.1, 0.16]),
      dark: role(rel(170, 190), [0.17, 0.23], [0.03, 0.06]),
      light: role(rel(-10, 10), [0.96, 0.98], [0.01, 0.025]),
    },
    template: [
      'The {primary} and {secondary} sit opposite each other on the colour wheel, so each makes the other louder.',
      'It is {mood} and hard to ignore, built for {audience}.',
      'Set them on the {light} background and keep blocks of each colour apart.',
    ],
  }),
  direction({
    id: 'friendly-approachable', name: 'Friendly & Approachable', harmony: 'split-complementary',
    moods: ['warm', 'playful', 'calm'], audiences: ['broad', 'consumer'], pairing: 'bricolage-inter',
    roles: {
      secondary: role(rel(140, 160), [0.62, 0.75], [0.08, 0.13]),
      accent: role(rel(200, 220), [0.7, 0.82], [0.07, 0.12]),
      dark: role(rel(-10, 10), [0.22, 0.28], [0.03, 0.05]),
      light: role(abs(70, 90), [0.96, 0.98], [0.01, 0.03]),
    },
    template: [
      'A soft {secondary} and {accent} round off the edges of the {primary}, so it feels friendly rather than forceful.',
      'It reads as {mood} and welcoming to {audience}.',
      'The warm {light} background keeps it human.',
    ],
  }),
  direction({
    id: 'editorial', name: 'Editorial', harmony: 'monochromatic',
    moods: ['bold', 'premium', 'minimal'], audiences: ['older', 'corporate'], pairing: 'fraunces-inter',
    roles: {
      secondary: role(abs(220, 260), [0.25, 0.35], [0.01, 0.03]),
      accent: role(rel(170, 200), [0.55, 0.7], [0.05, 0.1]),
      dark: role(abs(0, 360), [0.1, 0.15], [0, 0.01]),
      light: role(abs(60, 90), [0.96, 0.985], [0.005, 0.015]),
    },
    template: [
      'Inky {dark} type on {light} paper, with a graphite {secondary} for structure, gives the {primary} a single, deliberate stage.',
      'It is {mood} and editorial, with the confidence of a good magazine, for {audience}.',
      'Use the {accent} only for small details.',
    ],
  }),
  direction({
    id: 'tech-forward', name: 'Tech Forward', harmony: 'split-complementary',
    moods: ['fresh', 'bold', 'energetic'], audiences: ['corporate', 'younger'], pairing: 'space-grotesk-inter',
    roles: {
      secondary: role(abs(230, 270), [0.3, 0.42], [0.1, 0.16]),
      accent: role(abs(160, 200), [0.75, 0.85], [0.12, 0.16]),
      dark: role(abs(240, 270), [0.15, 0.2], [0.02, 0.04]),
      light: role(abs(220, 250), [0.96, 0.98], [0.005, 0.015]),
    },
    template: [
      'Cool {dark} and {light} neutrals with an electric {accent} give the {primary} a product-launch edge.',
      'The {secondary} adds depth for diagrams and dashboards.',
      'It feels {mood} and current, aimed at {audience}.',
    ],
  }),
];
