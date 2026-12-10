// Brief tags, the colour character each mood implies, and the phrases audiences use in descriptions.

export const MOODS = ['energetic', 'calm', 'bold', 'playful', 'trustworthy', 'premium', 'warm', 'fresh', 'natural', 'minimal'];
export const AUDIENCES = ['corporate', 'consumer', 'younger', 'older', 'broad'];

/** Targets for the average of primary/secondary/accent. Missing keys don't count. */
export const MOOD_TARGETS = {
  energetic: { l: 0.68, c: 0.17, warmth: 0.4 },
  calm: { l: 0.72, c: 0.06, warmth: -0.3 },
  bold: { l: 0.55, c: 0.18 },
  playful: { l: 0.72, c: 0.16, warmth: 0.2 },
  trustworthy: { l: 0.45, c: 0.09, warmth: -0.5 },
  premium: { l: 0.35, c: 0.08 },
  warm: { l: 0.65, c: 0.11, warmth: 0.8 },
  fresh: { l: 0.78, c: 0.12, warmth: -0.2 },
  natural: { l: 0.55, c: 0.08, warmth: 0.1 },
  minimal: { c: 0.04 },
};

export const AUDIENCE_PHRASES = {
  corporate: 'decks, reports and B2B sites',
  consumer: 'packaging, social and shopfronts',
  younger: 'a younger, digital-first crowd',
  older: 'older readers who value clarity',
  broad: 'a wide, mixed audience',
};
