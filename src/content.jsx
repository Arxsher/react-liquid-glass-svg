import React from 'react';

export const REPO_URL = 'https://github.com/Arxsher/react-liquid-glass-svg';
export const AUTHOR_URL = 'https://github.com/Arxsher';

// One entry per navbar tab. The hero swaps its copy when the glass thumb moves.
export const sections = [
  {
    id: 'demo',
    label: 'Demo',
    badge: 'Open source · since March 2026',
    title: 'Real liquid glass.',
    body: (
      <>
        Refraction, built from SVG filters and a little physics.
        <br />
        No WebGL, no canvas loop. Drag the lens and see for yourself.
      </>
    ),
    next: 'How it works',
  },
  {
    id: 'physics',
    label: 'Physics',
    badge: 'Step 1 · Snell’s law',
    title: 'Light, bent by math.',
    body: (
      <>
        Each pill has a curved bezel. We trace a ray through it with
        <br />
        Snell’s law and work out how far it lands from where it entered.
      </>
    ),
    next: 'The pipeline',
  },
  {
    id: 'pipeline',
    label: 'Pipeline',
    badge: 'Step 2 · SVG filter chain',
    title: 'Baked into a map.',
    body: (
      <>
        Those offsets are painted into a displacement map, then
        <br />
        <code>feDisplacementMap</code> warps whatever sits behind the glass.
      </>
    ),
    next: 'Use it',
  },
  {
    id: 'usage',
    label: 'Usage',
    badge: 'Step 3 · One component',
    title: 'Wrap anything.',
    body: (
      <>
        <code>{'<LiquidGlassSurface width={184} height={54}>'}</code>
        <br />
        Set thickness, bezel and refractive index. It handles the rest.
      </>
    ),
    next: 'Credits',
  },
  {
    id: 'credits',
    label: 'Credits',
    badge: 'Original work · March 2026',
    title: 'Made by Arxsher.',
    body: (
      <>
        Designed, built and open-sourced by Arxsher.
        <br />
        If you share it or build on it, please link back to the repo.
      </>
    ),
    next: 'Back to demo',
  },
];
