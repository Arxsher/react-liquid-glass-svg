import { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { calculateDisplacementMap } from './lib/displacementMap.ts';
import { CONVEX } from './lib/surfaceEquations.ts';
import { supportsRefraction } from './support.js';
import './merge.css';

/**
 * Glass that merges. Every item is a pill or a circle you can drag; they all
 * share ONE piece of glass whose outline is the smooth union of their shapes,
 * so when two come close a liquid bridge grows between them, the way iOS 26
 * glass controls flow into each other.
 *
 * The outline is traced from the union's distance field into a vector path
 * and applied as a clip-path on the same frame as the drag, so its edge is
 * crisp at any zoom and never lags or blinks. The bend and the rim light
 * are images, drawn into whichever of two filters is idle and swapped in
 * once decoded, so the glass never shows a half-loaded map.
 *
 * items: [{ id, w, h, x, y, label, children, onActivate }]
 *        x and y place the item's centre as fractions of the field (0..1).
 */
const Q = 0.5; // distance-field samples per CSS px: the bend is smooth, so half is plenty
const REFERENCE = 100;

// Signed distance to a rounded rect centred at the origin (negative inside).
// Inlined rather than lib/roundedRect.ts: it runs ~350k times a frame, and
// this one allocates nothing.
function rectSdf(px, py, hx, hy, r) {
  const qx = Math.abs(px) - hx + r;
  const qy = Math.abs(py) - hy + r;
  const ox = qx > 0 ? qx : 0;
  const oy = qy > 0 ? qy : 0;
  return Math.sqrt(ox * ox + oy * oy) + Math.min(Math.max(qx, qy), 0) - r;
}

function smin(a, b, k) {
  const h = Math.max(k - Math.abs(a - b), 0) / k;
  return Math.min(a, b) - h * h * k * 0.25;
}

// Marching squares over the distance field: the zero line as closed loops,
// each edge crossing placed by linear interpolation, written as an SVG path.
function tracePath(sdf, gw, gh) {
  const next = new Map(); // edge key -> edge key, walking each loop one way
  const point = new Map();
  const cross = (key, ax, ay, av, bx, by, bv) => {
    if (!point.has(key)) {
      const t = av / (av - bv);
      point.set(key, [((ax + (bx - ax) * t + 0.5) / Q).toFixed(1), ((ay + (by - ay) * t + 0.5) / Q).toFixed(1)]);
    }
    return key;
  };
  for (let y = 0; y < gh - 1; y++) {
    for (let x = 0; x < gw - 1; x++) {
      const a = sdf[y * gw + x];
      const b = sdf[y * gw + x + 1];
      const c = sdf[(y + 1) * gw + x + 1];
      const d = sdf[(y + 1) * gw + x];
      const code = (a < 0 ? 8 : 0) | (b < 0 ? 4 : 0) | (c < 0 ? 2 : 0) | (d < 0 ? 1 : 0);
      if (code === 0 || code === 15) continue;
      const top = () => cross(`h${x},${y}`, x, y, a, x + 1, y, b);
      const right = () => cross(`v${x + 1},${y}`, x + 1, y, b, x + 1, y + 1, c);
      const bottom = () => cross(`h${x},${y + 1}`, x, y + 1, d, x + 1, y + 1, c);
      const left = () => cross(`v${x},${y}`, x, y, a, x, y + 1, d);
      const seg = (p, q) => next.set(p(), q());
      // Segments run with the inside on the same side, so loops close.
      switch (code) {
        case 1: seg(left, bottom); break;
        case 2: seg(bottom, right); break;
        case 3: seg(left, right); break;
        case 4: seg(right, top); break;
        case 6: seg(bottom, top); break;
        case 7: seg(left, top); break;
        case 8: seg(top, left); break;
        case 9: seg(top, bottom); break;
        case 11: seg(top, right); break;
        case 12: seg(right, left); break;
        case 13: seg(right, bottom); break;
        case 14: seg(bottom, left); break;
        case 5:
          if ((a + b + c + d) / 4 < 0) { seg(left, top); seg(right, bottom); } else { seg(left, bottom); seg(right, top); }
          break;
        case 10:
          if ((a + b + c + d) / 4 < 0) { seg(top, right); seg(bottom, left); } else { seg(top, left); seg(bottom, right); }
          break;
        default:
      }
    }
  }
  let d = '';
  const seen = new Set();
  for (const start of next.keys()) {
    if (seen.has(start)) continue;
    let k = start;
    let first = true;
    while (k !== undefined && !seen.has(k)) {
      seen.add(k);
      const [px, py] = point.get(k);
      d += `${first ? 'M' : 'L'}${px} ${py}`;
      first = false;
      k = next.get(k);
    }
    d += 'Z';
  }
  return d;
}

export default function MergeField({ items, height = 300, bezel = 16, smooth = 30, strength = 1, className = '' }) {
  const baseId = `mf-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const filterIds = [`${baseId}-a`, `${baseId}-b`];
  const wrapRef = useRef(null);
  const layerRefs = useRef([]);
  const glassRef = useRef(null);
  const rimRef = useRef(null);
  const feDisp = useRef([]);
  const feSpec = useRef([]);
  const itemRefs = useRef([]);
  const pos = useRef(null);
  const job = useRef({ busy: false, dirty: false, active: 0, urls: [[], []] });
  const drag = useRef(null);
  const drawRef = useRef(null);
  const [width, setWidth] = useState(0);

  // The curve of the rim, once.
  const curve = useMemo(() => {
    const c = calculateDisplacementMap(90, bezel, CONVEX.fn, 1.5);
    return { c, max: Math.max(...c.map(Math.abs)) || 1 };
  }, [bezel]);

  useLayoutEffect(() => {
    const el = wrapRef.current;
    const measure = () => setWidth(el.clientWidth);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const place = useCallback(() => {
    items.forEach((it, i) => {
      const p = pos.current[i];
      const el = itemRefs.current[i];
      if (el) el.style.transform = `translate(${p.x - it.w / 2}px, ${p.y - it.h / 2}px)`;
    });
  }, [items]);

  // The union's signed distance, sampled every 1/Q CSS px.
  const field = useCallback(() => {
    const gw = Math.ceil(width * Q);
    const gh = Math.ceil(height * Q);
    const sdf = new Float32Array(gw * gh);
    const shapes = items.map((it, i) => ({ ...pos.current[i], hx: it.w / 2, hy: it.h / 2, r: Math.min(it.w, it.h) / 2 }));
    for (let y = 0; y < gh; y++) {
      const py = (y + 0.5) / Q;
      for (let x = 0; x < gw; x++) {
        const px = (x + 0.5) / Q;
        let d = rectSdf(px - shapes[0].x, py - shapes[0].y, shapes[0].hx, shapes[0].hy, shapes[0].r);
        for (let k = 1; k < shapes.length; k++) {
          const s = shapes[k];
          d = smin(d, rectSdf(px - s.x, py - s.y, s.hx, s.hy, s.r), smooth);
        }
        sdf[y * gw + x] = d;
      }
    }
    return { sdf, gw, gh, shapes };
  }, [width, height, items, smooth]);

  // The outline, now: a vector clip on every layer and a hairline along it.
  const outline = useCallback(({ sdf, gw, gh }) => {
    const d = tracePath(sdf, gw, gh);
    const clip = `path(evenodd, "${d}")`;
    for (const el of layerRefs.current) if (el) el.style.clipPath = clip;
    rimRef.current?.setAttribute('d', d);
    rimRef.current?.parentNode?.style.setProperty('clip-path', clip);
  }, []);

  // The bend and the rim light: drawn off screen into the idle filter and
  // swapped in once both are decoded. The bend is smooth, so half resolution;
  // the rim light is a thin bright line, so it is drawn at the screen's own
  // resolution, but only in the few pixels along the edge.
  const bend = useCallback(
    ({ sdf, gw, gh, shapes }) => {
      if (!supportsRefraction) return;
      const j = job.current;
      if (j.busy) {
        j.dirty = true;
        return;
      }
      j.busy = true;
      const { c } = curve;
      // Opaque on the glass (a cell past the outline, which the clip trims)
      // and clear elsewhere: the filter uses the alpha to leave everything
      // off the glass exactly as it was.
      const disp = new ImageData(gw, gh);
      new Uint32Array(disp.data.buffer).fill(0x00008080);
      for (let y = 1; y < gh - 1; y++) {
        for (let x = 1; x < gw - 1; x++) {
          const p = y * gw + x;
          if (sdf[p] <= 1 / Q) disp.data[p * 4 + 3] = 255;
          const inside = -sdf[p];
          if (inside < 0 || inside > bezel) continue;
          let nx = sdf[p + 1] - sdf[p - 1];
          let ny = sdf[p + gw] - sdf[p - gw];
          const len = Math.hypot(nx, ny) || 1;
          nx /= len;
          ny /= len;
          const amount = Math.max(-1, Math.min(1, c[Math.min(c.length - 1, ((inside / bezel) * c.length) | 0)] / REFERENCE));
          const edge = Math.min(1, inside + 0.5);
          const i = p * 4;
          disp.data[i] = 128 - nx * amount * 127 * edge;
          disp.data[i + 1] = 128 - ny * amount * 127 * edge;
        }
      }
      // Rim light, as in a glass panel: brightest where the edge faces the
      // light (from the top left), a soft line just inside the outline.
      const S = Math.min(2, window.devicePixelRatio || 1);
      const sw = Math.ceil(width * S);
      const sh = Math.ceil(height * S);
      const spec = new ImageData(sw, sh);
      const light = [Math.cos(Math.PI / 3), -Math.sin(Math.PI / 3)];
      const step = 1 / Q;
      for (let y = 1; y < gh - 1; y++) {
        for (let x = 1; x < gw - 1; x++) {
          const p = y * gw + x;
          if (sdf[p] > step || sdf[p] < -3 - step) continue;
          let nx = sdf[p + 1] - sdf[p - 1];
          let ny = sdf[p + gw] - sdf[p - gw];
          const len = Math.hypot(nx, ny) || 1;
          nx /= len;
          ny /= len;
          const facing = Math.abs(nx * light[0] + ny * light[1]);
          const x0 = Math.floor(x * step * S);
          const y0 = Math.floor(y * step * S);
          const x1 = Math.min(sw, Math.floor((x + 1) * step * S));
          const y1 = Math.min(sh, Math.floor((y + 1) * step * S));
          for (let sy = y0; sy < y1; sy++) {
            const py = (sy + 0.5) / S;
            for (let sx = x0; sx < x1; sx++) {
              const px = (sx + 0.5) / S;
              let d = rectSdf(px - shapes[0].x, py - shapes[0].y, shapes[0].hx, shapes[0].hy, shapes[0].r);
              for (let k = 1; k < shapes.length; k++) {
                const sh2 = shapes[k];
                d = smin(d, rectSdf(px - sh2.x, py - sh2.y, sh2.hx, sh2.hy, sh2.r), smooth);
              }
              const inside = -d;
              if (inside < 0 || inside > 3) continue;
              const t = inside / 1.5;
              const across = Math.sqrt(Math.max(0, 1 - (1 - t) ** 2));
              const i = (sy * sw + sx) * 4;
              spec.data[i] = spec.data[i + 1] = spec.data[i + 2] = 255;
              spec.data[i + 3] = 255 * (facing * across) ** 1.4;
            }
          }
        }
      }
      const toUrl = (img) =>
        new Promise((resolve) => {
          const cv = document.createElement('canvas');
          cv.width = img.width;
          cv.height = img.height;
          cv.getContext('2d').putImageData(img, 0, 0);
          cv.toBlob((b) => resolve(b ? URL.createObjectURL(b) : ''), 'image/png');
        });
      const ready = async (u) => {
        try {
          const img = new Image();
          img.src = u;
          await img.decode();
        } catch {
          /* draw it anyway */
        }
      };
      Promise.all([toUrl(disp), toUrl(spec)]).then(async ([dUrl, sUrl]) => {
        const url = dUrl && sUrl;
        const idle = 1 - j.active;
        if (url) {
          await Promise.all([ready(dUrl), ready(sUrl)]);
          feDisp.current[idle]?.setAttribute('href', dUrl);
          feSpec.current[idle]?.setAttribute('href', sUrl);
        }
        // Two frames for the filter to pick up the decoded map, then swap.
        requestAnimationFrame(() =>
          requestAnimationFrame(() => {
            if (url && glassRef.current) {
              const f = `url(#${filterIds[idle]})`;
              glassRef.current.style.backdropFilter = f;
              glassRef.current.style.webkitBackdropFilter = f;
              for (const u of j.urls[idle]) URL.revokeObjectURL(u);
              j.urls[idle] = [dUrl, sUrl];
              j.active = idle;
            }
            j.busy = false;
            if (j.dirty) {
              j.dirty = false;
              drawRef.current?.(false);
            }
          }),
        );
      });
    },
    // filterIds is derived from useId and stable for this component.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [curve, bezel, width, height, smooth],
  );

  const draw = useCallback(
    (withOutline = true) => {
      const f = field();
      if (withOutline) outline(f);
      bend(f);
    },
    [field, outline, bend],
  );

  useLayoutEffect(() => {
    drawRef.current = draw;
  }, [draw]);

  // Lay the items out once the field has a width, and draw.
  useEffect(() => {
    if (!width) return;
    if (!pos.current) pos.current = items.map((it) => ({ x: it.x * width, y: it.y * height }));
    place();
    draw();
  }, [width, height, items, place, draw]);

  useEffect(
    () => () => {
      job.current.urls.flat().forEach((u) => URL.revokeObjectURL(u));
    },
    [],
  );

  const onPointerDown = (i) => (e) => {
    if (e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const p = pos.current[i];
    drag.current = { i, ox: e.clientX - p.x, oy: e.clientY - p.y, sx: e.clientX, sy: e.clientY, moved: false };
    itemRefs.current[i]?.classList.add('is-held');
  };
  const onPointerMove = (e) => {
    const d = drag.current;
    if (!d) return;
    if (Math.hypot(e.clientX - d.sx, e.clientY - d.sy) > 4) d.moved = true;
    const it = items[d.i];
    const p = pos.current[d.i];
    p.x = Math.min(width - it.w / 2 - 4, Math.max(it.w / 2 + 4, e.clientX - d.ox));
    p.y = Math.min(height - it.h / 2 - 4, Math.max(it.h / 2 + 4, e.clientY - d.oy));
    // Pointers can fire faster than the screen: move and redraw once a frame,
    // items and glass together so they never drift apart.
    if (d.frame) return;
    d.frame = requestAnimationFrame(() => {
      d.frame = 0;
      place();
      draw();
    });
  };
  const onPointerUp = (e) => {
    const d = drag.current;
    drag.current = null;
    if (!d) return;
    if (d.frame) {
      cancelAnimationFrame(d.frame);
      place();
      draw();
    }
    itemRefs.current[d.i]?.classList.remove('is-held');
    if (!d.moved) items[d.i].onActivate?.(e);
  };

  const fallback = supportsRefraction
    ? undefined
    : { backdropFilter: 'blur(8px) saturate(1.6)', WebkitBackdropFilter: 'blur(8px) saturate(1.6)' };
  const setLayer = (k) => (el) => {
    layerRefs.current[k] = el;
  };
  const scale = (curve.max * strength) | 0;

  return (
    <div ref={wrapRef} className={`mf ${className}`} style={{ height }}>
      {supportsRefraction && (
        <svg className="mf__defs" aria-hidden="true" focusable="false">
          {filterIds.map((id, k) => (
            <filter key={id} id={id} colorInterpolationFilters="sRGB">
              <feImage
                ref={(el) => {
                  feDisp.current[k] = el;
                }}
                x="0"
                y="0"
                width={width}
                height={height}
                preserveAspectRatio="none"
                result="map"
              />
              <feDisplacementMap in="SourceGraphic" in2="map" scale={scale} xChannelSelector="R" yChannelSelector="G" result="bent" />
              <feColorMatrix in="bent" type="saturate" values="1.4" result="vivid" />
              <feImage
                ref={(el) => {
                  feSpec.current[k] = el;
                }}
                x="0"
                y="0"
                width={width}
                height={height}
                preserveAspectRatio="none"
                result="spec"
              />
              <feComponentTransfer in="spec" result="rim">
                <feFuncA type="linear" slope="0.85" />
              </feComponentTransfer>
              {/* Screen: the rim brightens what's behind it and keeps its hue. */}
              <feBlend in="rim" in2="vivid" mode="screen" result="lit" />
              {/* Chrome clips a backdrop filter to the clip-path's box, not its
                  shape: off the glass, put back the backdrop untouched. */}
              <feComposite in="lit" in2="map" operator="in" result="glass" />
              <feComposite in="glass" in2="SourceGraphic" operator="over" />
            </filter>
          ))}
        </svg>
      )}
      <div className="mf__shadow">
        <div ref={setLayer(0)} className="mf__layer mf__shadow-fill" />
      </div>
      <div
        ref={(el) => {
          setLayer(1)(el);
          glassRef.current = el;
        }}
        className="mf__layer mf__glass"
        style={fallback}
      />
      <div ref={setLayer(2)} className="mf__layer mf__tint" />
      <svg className="mf__rim" width={width} height={height} aria-hidden="true" focusable="false">
        <path ref={rimRef} d="" />
      </svg>
      {items.map((it, i) => (
        <button
          key={it.id}
          ref={(el) => {
            itemRefs.current[i] = el;
          }}
          type="button"
          className="mf__item"
          style={{ width: it.w, height: it.h }}
          aria-label={it.label}
          onPointerDown={onPointerDown(i)}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') it.onActivate?.(e);
          }}
        >
          {it.children}
        </button>
      ))}
    </div>
  );
}
