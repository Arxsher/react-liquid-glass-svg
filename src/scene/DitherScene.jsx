import { useEffect, useRef, useState } from 'react';
import { SCENES, SCENE_IDS } from './scenes.js';

// DitherScene draws a painting with a halftone grain: an ordered (Bayer)
// dither of its lightness, strongest along edges and in gradients, dissolving
// dot by dot into the page. Ported from Shipyard's DitherBand
// (github.com/cosscom/shipyard, MIT), with a colour grade added in front of
// the dither so the same paintings can be re-coloured into vibrant palettes.
//
// It renders once per size and scene on a small canvas (one dot per `cell`
// CSS px) scaled up with hard pixels; nothing runs in between.

const BAYER8 = [
  0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11,
  43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21,
].map((v) => (v + 0.5) / 64);

const images = new Map();
function loadImage(src) {
  if (!images.has(src)) {
    const img = new Image();
    img.src = src;
    images.set(src, img.decode().then(() => img));
  }
  return images.get(src);
}

// Rendered frames, by scene and size, so switching back to a scene is a
// single putImageData. Other scenes are rendered ahead in idle time.
const frames = new Map();
const idle = (fn) => (window.requestIdleCallback ? requestIdleCallback(fn, { timeout: 1500 }) : setTimeout(fn, 200));
const cancelIdle = (id) => (window.cancelIdleCallback ? cancelIdleCallback(id) : clearTimeout(id));

function render(scene, img, w, h, { levels, fadeTop, fadeBottom, position, across }) {
  const key = `${scene.src}|${scene.stops}|${w}x${h}|${levels}|${fadeTop}|${fadeBottom}|${position}|${across}`;
  const hit = frames.get(key);
  if (hit) return hit;
  const work = document.createElement('canvas');
  work.width = w;
  work.height = h;
  const ctx = work.getContext('2d', { willReadFrequently: true });
  const scale = Math.max(w / img.naturalWidth, h / img.naturalHeight);
  const dw = img.naturalWidth * scale;
  const dh = img.naturalHeight * scale;
  // Drawn small, then up: the brushwork softens to its forms, so the grain
  // is the dither's, not the paint's.
  const soft = document.createElement('canvas');
  soft.width = Math.max(1, Math.round(w * 0.6));
  soft.height = Math.max(1, Math.round(h * 0.6));
  const sctx = soft.getContext('2d');
  sctx.imageSmoothingQuality = 'high';
  sctx.drawImage(img, (w - dw) * across * 0.6, (h - dh) * position * 0.6, dw * 0.6, dh * 0.6);
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(soft, 0, 0, w, h);
  soft.width = soft.height = 0;
  const frame = ctx.getImageData(0, 0, w, h);
  work.width = work.height = 0;
  grade(frame, scene);
  dither(frame, levels, fadeTop, fadeBottom);
  frames.set(key, frame);
  if (frames.size > 16) frames.delete(frames.keys().next().value); // old window sizes
  return frame;
}

export default function DitherScene({
  scene,
  className = '',
  cell = 2,
  levels = 6,
  fadeTop = 0,
  fadeBottom = 0.42,
  position = 0.42,
  across = 0.5,
}) {
  const wrapRef = useRef(null);
  const canvasRef = useRef(null);
  const shown = useRef(false);
  const [drawn, setDrawn] = useState(false);

  useEffect(() => {
    const el = wrapRef.current;
    const cv = canvasRef.current;
    if (!el || !cv) return undefined;
    const opts = { levels, fadeTop, fadeBottom, position, across };
    let alive = true;
    let timer = 0;
    let idleId = 0;

    const put = (frame, w, h) => {
      cv.width = w;
      cv.height = h;
      cv.style.width = `${w * cell}px`;
      cv.style.height = `${h * cell}px`;
      cv.getContext('2d').putImageData(frame, 0, 0);
      shown.current = true;
      setDrawn(true);
    };

    // The other scenes, one per idle slot, so switching to them is instant.
    const prefetch = (w, h) => {
      const next = SCENE_IDS.map((id) => SCENES[id]).find(
        (sc) => sc !== scene && !frames.has(`${sc.src}|${sc.stops}|${w}x${h}|${levels}|${fadeTop}|${fadeBottom}|${position}|${across}`),
      );
      if (!next) return;
      idleId = idle(async () => {
        const img = await loadImage(next.src).catch(() => null);
        if (!alive || !img) return;
        render(next, img, w, h, opts);
        prefetch(w, h);
      });
    };

    const draw = async (urgent) => {
      const w = Math.ceil(el.clientWidth / cell);
      const h = Math.ceil(el.clientHeight / cell);
      if (!w || !h) return;
      const img = await loadImage(scene.src).catch(() => null);
      if (!alive || !img) return;
      const go = () => {
        if (!alive) return;
        put(render(scene, img, w, h, opts), w, h);
        prefetch(w, h);
      };
      // A cached frame, or the first paint, goes at once. A new scene that
      // still has to be rendered waits for the switch's animation to finish.
      if (urgent || !shown.current) go();
      else timer = setTimeout(go, 420);
    };

    const ro = new ResizeObserver(() => {
      clearTimeout(timer);
      timer = setTimeout(() => draw(true), 150);
    });
    ro.observe(el);
    const w = Math.ceil(el.clientWidth / cell);
    const h = Math.ceil(el.clientHeight / cell);
    draw(frames.has(`${scene.src}|${scene.stops}|${w}x${h}|${levels}|${fadeTop}|${fadeBottom}|${position}|${across}`));
    return () => {
      alive = false;
      clearTimeout(timer);
      cancelIdle(idleId);
      ro.disconnect();
    };
  }, [scene, cell, levels, fadeTop, fadeBottom, position, across]);

  return (
    <div ref={wrapRef} aria-hidden="true" className={`dither-scene ${drawn ? 'is-drawn' : ''} ${className}`}>
      <canvas ref={canvasRef} />
    </div>
  );
}

// grade maps each pixel's lightness through the scene's gradient, mixes it
// with the painting's own colour, then pushes saturation.
function grade(frame, { stops, mix, saturate }) {
  const { data } = frame;
  const n = stops.length - 1;
  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    const t = Math.min(0.9999, (0.299 * r + 0.587 * g + 0.114 * b) / 255) * n;
    const k = Math.floor(t);
    const f = t - k;
    const a = stops[k];
    const c = stops[k + 1];
    let nr = r + (a[0] + (c[0] - a[0]) * f - r) * mix;
    let ng = g + (a[1] + (c[1] - a[1]) * f - g) * mix;
    let nb = b + (a[2] + (c[2] - a[2]) * f - b) * mix;
    const l = 0.299 * nr + 0.587 * ng + 0.114 * nb;
    nr = l + (nr - l) * saturate;
    ng = l + (ng - l) * saturate;
    nb = l + (nb - l) * saturate;
    data[i] = nr;
    data[i + 1] = ng;
    data[i + 2] = nb;
  }
}

// dither moves each dot's lightness to one of a few steps against a Bayer
// threshold, by as much as the picture changes there, then clears the dots
// below a ramp toward the top and/or foot, with the matrix shifted so the
// dissolve's pattern does not line up with the grain's.
function dither(frame, levels, fadeTop, fadeBottom) {
  const { data, width: w, height: h } = frame;
  const L = levels - 1;
  const top = h * fadeTop;
  const foot = h * fadeBottom;
  const lum = new Float32Array(w * h);
  for (let i = 0, p = 0; p < w * h; i += 4, p++) {
    lum[p] = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
  }
  for (let y = 0; y < h; y++) {
    let keep = 1;
    if (foot && y > h - foot) keep = Math.min(keep, 1 - (y - (h - foot)) / foot);
    if (top && y < top) keep = Math.min(keep, y / top);
    keep = keep * keep * (3 - 2 * keep);
    const row = (y & 7) * 8;
    const rowB = ((y + 3) & 7) * 8;
    const up = Math.max(0, y - 1) * w;
    const down = Math.min(h - 1, y + 1) * w;
    for (let x = 0; x < w; x++) {
      const p = y * w + x;
      const i = p * 4;
      if (BAYER8[rowB + ((x + 5) & 7)] >= keep) {
        data[i + 3] = 0;
        continue;
      }
      const Y = lum[p];
      const edge =
        Math.abs(lum[y * w + Math.min(w - 1, x + 1)] - lum[y * w + Math.max(0, x - 1)]) + Math.abs(lum[down + x] - lum[up + x]);
      const amount = Math.min(1, 0.35 + edge / 40);
      const d = ((Math.floor((Y / 255) * L + BAYER8[row + (x & 7)]) / L) * 255 - Y) * amount;
      data[i] += d;
      data[i + 1] += d;
      data[i + 2] += d;
      data[i + 3] = 255;
    }
  }
}
