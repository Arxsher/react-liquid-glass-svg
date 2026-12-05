// The backdrops. Each one is a harbour painting from Shipyard (MIT, see
// README credits), re-graded into a vibrant palette before it is dithered:
// a gradient map over the painting's lightness, mixed back with its own
// colour so the brushwork keeps some of its hue.
//
//   src        painting in /public/art
//   stops      gradient map, dark to light, as [r, g, b]
//   mix        how much of the gradient map wins over the painting (0..1)
//   saturate   extra saturation applied after the grade
//   bg         the page colour the band dissolves into
//   accent     the UI accent for this scene (buttons, active states)
//   accent2    a second accent for gradients and highlights

// The page colour every painting dissolves into: zeron.sh's #06040a.
const PAGE = [6, 4, 10];

export const SCENES = {
  dusk: {
    label: 'Dusk',
    src: `${import.meta.env.BASE_URL}art/dusk.webp`,
    stops: [
      [24, 6, 46],
      [122, 28, 140],
      [255, 64, 129],
      [255, 166, 77],
      [255, 236, 179],
    ],
    mix: 0.45,
    saturate: 1.2,
    bg: PAGE,
    accent: '#ff4d8d',
    accent2: '#ffb347',
  },
  neon: {
    label: 'Neon',
    src: `${import.meta.env.BASE_URL}art/night.webp`,
    stops: [
      [9, 4, 32],
      [58, 12, 163],
      [247, 37, 133],
      [76, 201, 240],
      [224, 251, 252],
    ],
    mix: 0.82,
    saturate: 1.25,
    bg: PAGE,
    accent: '#4cc9f0',
    accent2: '#f72585',
  },
  aurora: {
    label: 'Aurora',
    src: `${import.meta.env.BASE_URL}art/dawn.webp`,
    stops: [
      [3, 14, 32],
      [17, 75, 95],
      [26, 200, 150],
      [190, 120, 255],
      [235, 255, 240],
    ],
    mix: 0.78,
    saturate: 1.2,
    bg: PAGE,
    accent: '#2de2a6',
    accent2: '#b388ff',
  },
  citrus: {
    label: 'Citrus',
    src: `${import.meta.env.BASE_URL}art/day.webp`,
    stops: [
      [40, 8, 54],
      [230, 57, 70],
      [255, 140, 0],
      [255, 214, 10],
      [255, 252, 220],
    ],
    mix: 0.7,
    saturate: 1.3,
    bg: PAGE,
    accent: '#ffb703',
    accent2: '#ff4d6d',
  },
};

export const SCENE_IDS = Object.keys(SCENES);

export const rgb = ([r, g, b]) => `rgb(${r} ${g} ${b})`;
