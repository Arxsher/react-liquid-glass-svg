import { calculateDisplacementMap, calculateDisplacementMapRoundedRect } from './lib/displacementMap.ts';
import { calculateRefractionSpecular } from './lib/specular.ts';
import { calculateMagnifyingDisplacementMap } from './lib/magnifyingDisplacement.ts';
import { CONVEX_CIRCLE, CONVEX, CONCAVE, LIP } from './lib/surfaceEquations.ts';

// The maps a glass surface needs, as data URLs, cached by everything that
// changes their pixels. Tint, frost, rim light and strength don't: they are
// attributes on the filter, so dragging those sliders never redraws a map.

// Displacements are encoded against a fixed reference, not the curve's own
// maximum: the curve spikes at the very rim (the surface is near vertical
// there), and normalising by that spike would leave the rest of the bezel a
// handful of levels. Past the reference the rim saturates, which reads as the
// bright, bent edge of real glass.
const REFERENCE_DISPLACEMENT = 100;

export const PROFILES = {
  convex_circle: { label: 'Convex', fn: CONVEX_CIRCLE.fn },
  convex_squircle: { label: 'Squircle', fn: CONVEX.fn },
  concave: { label: 'Concave', fn: CONCAVE.fn },
  lip: { label: 'Lip', fn: LIP.fn },
};

const cache = new Map();
const MAX_ENTRIES = 160;

function remember(key, make) {
  const hit = cache.get(key);
  if (hit) {
    cache.delete(key);
    cache.set(key, hit);
    return hit;
  }
  const value = make();
  cache.set(key, value);
  if (cache.size > MAX_ENTRIES) cache.delete(cache.keys().next().value);
  return value;
}

function toDataUrl(imageData) {
  const canvas = document.createElement('canvas');
  canvas.width = imageData.width;
  canvas.height = imageData.height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';
  ctx.putImageData(imageData, 0, 0);
  const url = canvas.toDataURL('image/png');
  canvas.width = canvas.height = 0;
  return url;
}

// Big surfaces get one map pixel per CSS px; small ones two, so their rims stay smooth.
function qualityFor(width, height) {
  return width * height > 120000 ? 1 : 2;
}

/**
 * Maps for a rounded-rect glass surface.
 * @returns {{ displacement: string, specular: string, maxDisplacement: number }}
 */
export function glassMaps({ width, height, radius, bezel, thickness, ior, profile }) {
  const w = Math.max(2, Math.round(width));
  const h = Math.max(2, Math.round(height));
  const r = Math.max(0, Math.min(Math.round(radius), Math.floor(Math.min(w, h) / 2)));
  const b = Math.max(1, Math.min(Math.round(bezel), Math.floor(Math.min(w, h) / 2)));
  const t = Math.round(thickness);
  const n = Math.round(ior * 100) / 100;
  const key = `${w}x${h}|r${r}|b${b}|t${t}|n${n}|${profile}`;

  return remember(key, () => {
    const fn = (PROFILES[profile] ?? PROFILES.convex_squircle).fn;
    const curve = calculateDisplacementMap(t, b, fn, n);
    const maxDisplacement = Math.max(...curve.map((d) => Math.abs(d))) || 1;
    const quality = qualityFor(w, h);
    const displacement = toDataUrl(calculateDisplacementMapRoundedRect(w, h, r, b, REFERENCE_DISPLACEMENT, curve, quality));
    const specular = toDataUrl(calculateRefractionSpecular(w, h, r, b, undefined, quality));
    return { displacement, specular, maxDisplacement };
  });
}

/** A lens map: everything inside pulled toward the centre, i.e. magnified. */
export function magnifierMap({ width, height }) {
  const w = Math.max(2, Math.round(width));
  const h = Math.max(2, Math.round(height));
  return remember(`lens|${w}x${h}`, () => toDataUrl(calculateMagnifyingDisplacementMap(w, h, 1)));
}
