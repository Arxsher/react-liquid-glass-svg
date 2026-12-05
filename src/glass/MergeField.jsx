import { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { calculateDisplacementMap } from './lib/displacementMap.ts';
import { roundedRectSdf } from './lib/roundedRect.ts';
import { CONVEX } from './lib/surfaceEquations.ts';
import { supportsRefraction } from './support.js';
import './merge.css';

/**
 * Glass that merges. Every item is a pill or a circle you can drag; they all
 * share ONE piece of glass whose outline is the smooth union of their shapes,
 * so when two come close a liquid bridge grows between them, the way iOS 26
 * glass controls flow into each other. The union's displacement map, rim
 * light and mask are redrawn only while something moves.
 *
 * items: [{ id, w, h, x, y, label, children, onActivate }]
 *        x and y place the item's centre as fractions of the field (0..1).
 */
const Q = 0.5; // map pixels per CSS px: the bend is smooth, so half is plenty
const REFERENCE = 100;

function smin(a, b, k) {
  const h = Math.max(k - Math.abs(a - b), 0) / k;
  return Math.min(a, b) - h * h * k * 0.25;
}

export default function MergeField({ items, height = 300, bezel = 16, smooth = 30, strength = 1, className = '' }) {
  const filterId = `mf-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const wrapRef = useRef(null);
  const layerRefs = useRef([]);
  const feDisp = useRef(null);
  const feSpec = useRef(null);
  const feMap = useRef(null);
  const itemRefs = useRef([]);
  const pos = useRef(null);
  const job = useRef({ busy: false, dirty: false, urls: [] });
  const drag = useRef(null);
  const renderRef = useRef(null);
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

  // Draw the union's three images and hand them to the filter and the mask.
  const render = useCallback(() => {
    const j = job.current;
    if (j.busy) {
      j.dirty = true;
      return;
    }
    j.busy = true;
    const W = width;
    const H = height;
    const gw = Math.ceil(W * Q);
    const gh = Math.ceil(H * Q);
    const sdf = new Float32Array(gw * gh);
    const shapes = items.map((it, i) => ({ ...pos.current[i], hx: it.w / 2, hy: it.h / 2, r: Math.min(it.w, it.h) / 2 }));
    for (let y = 0; y < gh; y++) {
      const py = (y + 0.5) / Q;
      for (let x = 0; x < gw; x++) {
        const px = (x + 0.5) / Q;
        let d = 1e9;
        for (const s of shapes) {
          const e = roundedRectSdf(px - s.x, py - s.y, s.hx, s.hy, s.r).distance;
          d = d === 1e9 ? e : smin(d, e, smooth);
        }
        sdf[y * gw + x] = d;
      }
    }

    const { c } = curve;
    const light = [Math.cos(Math.PI / 3), -Math.sin(Math.PI / 3)];
    const disp = new ImageData(gw, gh);
    const spec = new ImageData(gw, gh);
    const mask = new ImageData(gw, gh);
    new Uint32Array(disp.data.buffer).fill(0xff008080);
    for (let y = 1; y < gh - 1; y++) {
      for (let x = 1; x < gw - 1; x++) {
        const p = y * gw + x;
        const d = sdf[p];
        const i = p * 4;
        // Mask: the union, anti-aliased over one CSS px.
        const cover = Math.min(1, Math.max(0, 0.5 - d));
        mask.data[i] = mask.data[i + 1] = mask.data[i + 2] = 255;
        mask.data[i + 3] = cover * 255;
        const inside = -d;
        if (inside < 0 || inside > bezel) continue;
        let nx = sdf[p + 1] - sdf[p - 1];
        let ny = sdf[p + gw] - sdf[p - gw];
        const len = Math.hypot(nx, ny) || 1;
        nx /= len;
        ny /= len;
        const amount = Math.max(-1, Math.min(1, c[Math.min(c.length - 1, ((inside / bezel) * c.length) | 0)] / REFERENCE));
        const edge = Math.min(1, inside + 0.5);
        disp.data[i] = 128 - nx * amount * 127 * edge;
        disp.data[i + 1] = 128 - ny * amount * 127 * edge;
        if (inside <= 3) {
          const t = inside / 1.5;
          const across = Math.sqrt(Math.max(0, 1 - (1 - t) ** 2));
          const facing = Math.abs(nx * light[0] + ny * light[1]);
          spec.data[i] = spec.data[i + 1] = spec.data[i + 2] = 255;
          spec.data[i + 3] = 255 * (facing * across) ** 1.4;
        }
      }
    }

    const toBlobUrl = (img) =>
      new Promise((resolve) => {
        const cv = document.createElement('canvas');
        cv.width = img.width;
        cv.height = img.height;
        cv.getContext('2d').putImageData(img, 0, 0);
        cv.toBlob((b) => resolve(b ? URL.createObjectURL(b) : ''), 'image/png');
      });

    Promise.all([toBlobUrl(disp), toBlobUrl(spec), toBlobUrl(mask)]).then(([d, s, m]) => {
      feDisp.current?.setAttribute('href', d);
      feSpec.current?.setAttribute('href', s);
      for (const el of layerRefs.current) {
        if (!el) continue;
        el.style.webkitMaskImage = `url(${m})`;
        el.style.maskImage = `url(${m})`;
      }
      const old = j.urls;
      j.urls = [d, s, m];
      // Let the new images paint before the old ones go.
      setTimeout(() => old.forEach((u) => u && URL.revokeObjectURL(u)), 500);
      j.busy = false;
      if (j.dirty) {
        j.dirty = false;
        requestAnimationFrame(() => renderRef.current?.());
      }
    });
  }, [width, height, items, bezel, smooth, curve]);

  useLayoutEffect(() => {
    renderRef.current = render;
  }, [render]);

  // Lay the items out once the field has a width, and draw.
  useEffect(() => {
    if (!width) return;
    if (!pos.current) pos.current = items.map((it) => ({ x: it.x * width, y: it.y * height }));
    place();
    render();
  }, [width, height, items, place, render]);

  useEffect(
    () => () => {
      job.current.urls.forEach((u) => u && URL.revokeObjectURL(u));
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
    place();
    render();
  };
  const onPointerUp = (e) => {
    const d = drag.current;
    drag.current = null;
    if (!d) return;
    itemRefs.current[d.i]?.classList.remove('is-held');
    if (!d.moved) items[d.i].onActivate?.(e);
  };

  const backdrop = supportsRefraction
    ? { backdropFilter: `url(#${filterId})`, WebkitBackdropFilter: `url(#${filterId})` }
    : { backdropFilter: 'blur(8px) saturate(1.6)', WebkitBackdropFilter: 'blur(8px) saturate(1.6)' };
  const setLayer = (k) => (el) => {
    layerRefs.current[k] = el;
  };
  const scale = (curve.max * strength) | 0;

  return (
    <div ref={wrapRef} className={`mf ${className}`} style={{ height }}>
      {supportsRefraction && (
        <svg className="mf__defs" aria-hidden="true" focusable="false">
          <filter id={filterId} colorInterpolationFilters="sRGB">
            <feImage ref={feDisp} x="0" y="0" width={width} height={height} preserveAspectRatio="none" result="map" />
            <feDisplacementMap ref={feMap} in="SourceGraphic" in2="map" scale={scale} xChannelSelector="R" yChannelSelector="G" result="bent" />
            <feColorMatrix in="bent" type="saturate" values="1.4" result="vivid" />
            <feImage ref={feSpec} x="0" y="0" width={width} height={height} preserveAspectRatio="none" result="spec" />
            <feComponentTransfer in="spec" result="rim">
              <feFuncA type="linear" slope="0.85" />
            </feComponentTransfer>
            <feBlend in="rim" in2="vivid" mode="screen" />
          </filter>
        </svg>
      )}
      <div className="mf__shadow">
        <div ref={setLayer(0)} className="mf__layer mf__shadow-fill" />
      </div>
      <div ref={setLayer(1)} className="mf__layer mf__glass" style={backdrop} />
      <div ref={setLayer(2)} className="mf__layer mf__tint" />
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
