// What the control panel changes, for every glass surface on the page at
// once. Each surface keeps its own shape (size, radius, its own strength);
// these scale or override it.

export const DEFAULT_SETTINGS = {
  refraction: 1, // multiplies each surface's own bend, 0 = flat glass
  thickness: 1, // multiplies glass thickness: thicker bends further
  bezel: 1, // multiplies the width of the curved rim
  ior: 1.5, // index of refraction: 1.33 water, 1.5 glass, 2.4 diamond
  profile: 'convex_squircle', // shape of the rim, see PROFILES in maps.js
  frost: 0, // gaussian blur of what's behind, CSS px
  tint: 'white', // a TINTS key, or any CSS colour
  tintAmount: 0.06, // 0 = clear, 1 = solid
  rim: 0.29, // strength of the rim light
  rimChroma: 1, // how much of the backdrop's colour the rim picks up (1 = none, cheapest)
  vibrancy: 1.2, // saturation of what's seen through the glass
  shadow: 0.55, // depth of the drop shadow
};

export const TINTS = {
  white: { label: 'Clear', color: '#ffffff' },
  accent: { label: 'Scene', color: 'var(--accent)' },
  rose: { label: 'Rose', color: '#ff4d8d' },
  violet: { label: 'Violet', color: '#8b5cf6' },
  sky: { label: 'Sky', color: '#38bdf8' },
  mint: { label: 'Mint', color: '#2de2a6' },
  amber: { label: 'Amber', color: '#ffb703' },
  ink: { label: 'Ink', color: '#0b0614' },
};

export const PRESETS = {
  liquid: { label: 'Liquid', settings: DEFAULT_SETTINGS },
  clear: {
    label: 'Clear',
    settings: { ...DEFAULT_SETTINGS, refraction: 0.6, frost: 0, tintAmount: 0, rim: 0.55, vibrancy: 1, shadow: 0.35 },
  },
  frosted: {
    label: 'Frosted',
    settings: { ...DEFAULT_SETTINGS, refraction: 0.7, frost: 7, tintAmount: 0.14, vibrancy: 1.5, rim: 0.5 },
  },
  tinted: {
    label: 'Tinted',
    settings: { ...DEFAULT_SETTINGS, tint: 'accent', tintAmount: 0.32, frost: 2, vibrancy: 1.4, rimChroma: 6 },
  },
  bubble: {
    label: 'Bubble',
    settings: { ...DEFAULT_SETTINGS, refraction: 1.8, thickness: 1.6, bezel: 1.6, ior: 1.9, profile: 'convex_circle', frost: 0, rimChroma: 10 },
  },
  dark: {
    label: 'Smoke',
    settings: { ...DEFAULT_SETTINGS, tint: 'ink', tintAmount: 0.45, frost: 3, vibrancy: 1.6, rim: 0.55, shadow: 0.8 },
  },
};

export function tintColor(tint) {
  return TINTS[tint]?.color ?? tint;
}
