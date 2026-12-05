import { useEffect, useMemo, useState } from 'react';
import Glass from '../glass/Glass.jsx';
import { calculateDisplacementMap, calculateDisplacementMapRoundedRect } from '../glass/lib/displacementMap.ts';
import { roundedRectSdf } from '../glass/lib/roundedRect.ts';
import { PROFILES } from '../glass/maps.js';
import './hiw.css';

// How it works, as four figures. Each pairs a diagram drawn from the same
// maths as the glass with a live piece of that glass, so cause and effect sit
// side by side. The walk-through follows kube.io's write-up on liquid glass.

const FORMULAS = {
  convex_circle: 'h(t) = √(1 − (1 − t)²)',
  convex_squircle: 'h(t) = (1 − (1 − t)⁴)^¼',
  concave: 'h(t) = 1 − √(1 − (1 − t)²)',
  lip: 'h(t) = convex → dish (smootherstep)',
};

const IORS = [
  ['Air', 1],
  ['Water', 1.33],
  ['Glass', 1.5],
  ['Diamond', 2.42],
];

// Deflection colour: cyan (none) → violet → pink (most).
const STOPS = [
  [34, 211, 238],
  [139, 92, 246],
  [244, 114, 182],
];
function deflectionColour(k) {
  const t = Math.min(1, Math.max(0, k)) * (STOPS.length - 1);
  const i = Math.min(STOPS.length - 2, Math.floor(t));
  const f = t - i;
  const c = STOPS[i].map((v, j) => Math.round(v + (STOPS[i + 1][j] - v) * f));
  return `rgb(${c[0]} ${c[1]} ${c[2]})`;
}

// Snell's law for a ray coming straight down onto a surface of slope `s`
// (rising towards +x). Returns the refracted direction in screen space.
function refract(s, ior) {
  const eta = 1 / ior;
  const m = Math.sqrt(s * s + 1);
  const nx = -s / m;
  const ny = -1 / m;
  const k = 1 - eta * eta * (1 - ny * ny);
  if (k < 0) return null;
  const q = eta * ny + Math.sqrt(k);
  return [-q * nx, eta - q * ny];
}

const unit = (x, y) => {
  const l = Math.hypot(x, y) || 1;
  return [x / l, y / l];
};
function arc(px, py, u1, u2, r) {
  const sweep = u1[0] * u2[1] - u1[1] * u2[0] > 0 ? 1 : 0;
  return `M${px + u1[0] * r} ${py + u1[1] * r} A${r} ${r} 0 0 ${sweep} ${px + u2[0] * r} ${py + u2[1] * r}`;
}

// The shared cross-section: the bezel on the left, the flat top running
// right, the background below.
const G = { x0: 46, w: 200, top: 66, h: 150, right: 536, floor: 270 };
const surfaceY = (fn, t) => G.top + (1 - fn(Math.min(1, Math.max(0, t)))) * G.h;
const slopeAt = (fn, t) => {
  const e = 0.0008;
  const a = Math.min(1 - e, Math.max(0, t));
  return ((fn(a + e) - fn(a)) / e) * (G.h / G.w);
};

function Figure({ tag, title, controls, caption, even = false, children }) {
  return (
    <figure className="fx">
      <header className="fx__head">
        <span className="fx__tag">{tag}</span>
        <span className="fx__title">{title}</span>
        {controls && <div className="fx__controls">{controls}</div>}
      </header>
      <div className={`fx__body ${even ? 'fx__body--even' : ''}`}>{children}</div>
      {caption && <figcaption className="fx__cap">{caption}</figcaption>}
    </figure>
  );
}

// A live preview: a crisp grid over coloured light, so any bend shows at once.
function Stage({ label, children }) {
  return (
    <div className="fx-stage">
      <div className="fx-stage__grid" aria-hidden="true" />
      <div className="fx-stage__content">{children}</div>
      {label && <span className="fx-stage__label">{label}</span>}
    </div>
  );
}

function Seg({ options, value, onChange, label }) {
  return (
    <div className="fx-seg" role="radiogroup" aria-label={label}>
      {options.map(([id, text]) => (
        <button key={id} type="button" role="radio" aria-checked={value === id} onClick={() => onChange(id)}>
          {text}
        </button>
      ))}
    </div>
  );
}

function Section({ fn, children }) {
  const pts = [];
  for (let i = 0; i <= 96; i++) {
    const t = i / 96;
    pts.push(`${(G.x0 + t * G.w).toFixed(1)},${surfaceY(fn, t).toFixed(1)}`);
  }
  const base = G.top + G.h;
  const surface = `M${G.x0},${base} L${pts.join(' L')} L${G.right},${G.top}`;
  return (
    <svg viewBox="0 0 580 300" className="fx-svg" role="img" aria-label="Cross-section of the glass">
      <defs>
        <pattern id="fx-dots" width="16" height="16" patternUnits="userSpaceOnUse">
          <circle cx="1" cy="1" r="1" fill="rgb(255 255 255 / 0.07)" />
        </pattern>
        <linearGradient id="fx-slab" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8b5cf6" stopOpacity="0.32" />
          <stop offset="1" stopColor="#8b5cf6" stopOpacity="0.04" />
        </linearGradient>
        <linearGradient id="fx-curve" x1="0" y1="1" x2="1" y2="0">
          <stop offset="0" stopColor="#22d3ee" />
          <stop offset="1" stopColor="#a78bfa" />
        </linearGradient>
        <filter id="fx-glow" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="3" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <marker id="fx-arrow" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0 0L8 4L0 8z" fill="#fff" fillOpacity="0.7" />
        </marker>
      </defs>
      <rect width="580" height="300" fill="url(#fx-dots)" />
      <line x1="0" x2="580" y1={G.floor} y2={G.floor} stroke="rgb(255 255 255 / 0.22)" />
      {Array.from({ length: 29 }, (_, i) => (
        <line key={i} x1={i * 20 + 10} x2={i * 20 + 4} y1={G.floor} y2={G.floor + 8} stroke="rgb(255 255 255 / 0.12)" />
      ))}
      <text x="572" y={G.floor + 22} textAnchor="end" className="fx-label">
        what’s behind
      </text>
      <path d={`${surface} L${G.right},${base} Z`} fill="url(#fx-slab)" />
      <path d={surface} fill="none" stroke="rgb(255 255 255 / 0.28)" strokeWidth="1.2" />
      <path d={`M${pts.join(' L')}`} fill="none" stroke="url(#fx-curve)" strokeWidth="3" strokeLinecap="round" filter="url(#fx-glow)" />
      {children}
    </svg>
  );
}

function ProfileFigure({ profile, setProfile }) {
  const fn = PROFILES[profile].fn;
  const tMark = 0.32;
  const mx = G.x0 + tMark * G.w;
  const my = surfaceY(fn, tMark);
  return (
    <Figure
      tag="Fig. 01"
      title="The rim’s profile"
      controls={
        <Seg
          label="Rim profile"
          value={profile}
          onChange={setProfile}
          options={Object.entries(PROFILES).map(([id, p]) => [id, p.label])}
        />
      }
      caption={
        <>
          <code>{FORMULAS[profile]}</code>
          <span>t runs from the outer edge (0) to the flat top (1)</span>
        </>
      }
    >
      <div className="fx-panel">
        <Section fn={fn}>
          <g className="fx-dim">
            <path d={`M${G.x0} ${G.top - 34} v10 M${G.x0} ${G.top - 29} H${G.x0 + G.w} M${G.x0 + G.w} ${G.top - 34} v10`} />
            <line x1={G.x0 + G.w} x2={G.x0 + G.w} y1={G.top - 20} y2={G.top + G.h} strokeDasharray="3 5" />
          </g>
          <text x={G.x0 + G.w / 2} y={G.top - 40} textAnchor="middle" className="fx-label fx-label--hi">
            bezel
          </text>
          <text x={(G.x0 + G.w + G.right) / 2} y={G.top - 14} textAnchor="middle" className="fx-label">
            flat top: no bend
          </text>
          <line x1={mx} x2={mx} y1={G.top + G.h} y2={my} stroke="#f472b6" strokeWidth="1.5" strokeDasharray="2 4" />
          <circle cx={mx} cy={my} r="5" fill="#f472b6" filter="url(#fx-glow)" />
          <text x={mx + 10} y={(my + G.top + G.h) / 2} className="fx-label fx-label--pink">
            h(t)
          </text>
        </Section>
      </div>
      <Stage label="live · this rim">
        <Glass profile={profile} strength={1.15} style={{ width: 210, height: 88 }} shadow={0.6} />
      </Stage>
    </Figure>
  );
}

function RaysFigure({ profile, ior, setIor }) {
  const fn = PROFILES[profile].fn;
  const rays = useMemo(() => {
    const list = [];
    for (let i = 0; i < 17; i++) {
      const x = G.x0 + 8 + i * 15;
      const t = (x - G.x0) / G.w;
      const y = surfaceY(fn, t);
      const s = t < 1 ? slopeAt(fn, t) : 0;
      const r = refract(s, ior);
      const dx = r ? Math.max(6 - x, Math.min(574 - x, (r[0] / r[1]) * (G.floor - y))) : 0;
      list.push({ x, y, s, r, dx });
    }
    const max = Math.max(...list.map((r) => Math.abs(r.dx)), 1);
    return list.map((r) => ({ ...r, k: Math.abs(r.dx) / max }));
  }, [fn, ior]);

  // One ray, drawn with its normal and both angles: Snell's law, in place.
  const hi = rays[2];
  const nOut = unit(-hi.s, -1);
  const nIn = [-nOut[0], -nOut[1]];
  const rDir = hi.r ? unit(hi.r[0], hi.r[1]) : [0, 1];
  const up = [0, -1];
  const mid1 = unit(up[0] + nOut[0], up[1] + nOut[1]);
  const mid2 = unit(nIn[0] + rDir[0], nIn[1] + rDir[1]);
  const showAngles = Math.abs(hi.s) > 0.05 && ior > 1.001;

  return (
    <Figure
      tag="Fig. 02"
      title="Rays through the rim"
      controls={<Seg label="Material" value={ior} onChange={setIor} options={IORS.map(([name, n]) => [n, name])} />}
      caption={
        <>
          <code>n₁ sin θ₁ = n₂ sin θ₂</code>
          <label className="fx-range">
            <span>index</span>
            <input
              type="range"
              min="1"
              max="2.42"
              step="0.01"
              value={ior}
              style={{ '--p': `${((ior - 1) / 1.42) * 100}%` }}
              onChange={(e) => setIor(Number(e.target.value))}
            />
            <b>{ior.toFixed(2)}</b>
          </label>
        </>
      }
    >
      <div className="fx-panel">
        <Section fn={fn}>
          {rays.map((r) => (
            <g key={r.x}>
              <line x1={r.x} y1="10" x2={r.x} y2={r.y} className="fx-flow" />
              <line
                x1={r.x}
                y1={r.y}
                x2={r.x + r.dx}
                y2={G.floor}
                stroke={deflectionColour(r.k)}
                strokeWidth="1.8"
                strokeLinecap="round"
                opacity="0.95"
              />
              <circle cx={r.x + r.dx} cy={G.floor} r="3" fill={deflectionColour(r.k)} filter="url(#fx-glow)" />
            </g>
          ))}
          {showAngles && (
            <g>
              <line
                x1={hi.x - nOut[0] * 44}
                y1={hi.y - nOut[1] * 44}
                x2={hi.x + nOut[0] * 44}
                y2={hi.y + nOut[1] * 44}
                stroke="#fff"
                strokeOpacity="0.55"
                strokeDasharray="3 4"
              />
              <path d={arc(hi.x, hi.y, up, nOut, 26)} fill="none" stroke="#fde68a" strokeWidth="1.5" />
              <path d={arc(hi.x, hi.y, nIn, rDir, 26)} fill="none" stroke="#fde68a" strokeWidth="1.5" />
              <text x={hi.x + mid1[0] * 40} y={hi.y + mid1[1] * 40 + 4} textAnchor="middle" className="fx-label fx-label--gold">
                θ₁
              </text>
              <text x={hi.x + mid2[0] * 40} y={hi.y + mid2[1] * 40 + 4} textAnchor="middle" className="fx-label fx-label--gold">
                θ₂
              </text>
              <line x1={hi.x} y1={G.floor - 14} x2={hi.x + hi.dx} y2={G.floor - 14} stroke="#fff" strokeOpacity="0.7" markerEnd="url(#fx-arrow)" />
              <line x1={hi.x} y1={G.floor - 20} x2={hi.x} y2={G.floor - 8} stroke="#fff" strokeOpacity="0.7" />
              <text x={hi.x + hi.dx / 2} y={G.floor - 22} textAnchor="middle" className="fx-label">
                Δx
              </text>
            </g>
          )}
        </Section>
      </div>
      <Stage label={`live · n = ${ior.toFixed(2)}`}>
        <Glass profile={profile} ior={ior} strength={1.15} style={{ width: 210, height: 88 }} shadow={0.6} />
      </Stage>
    </Figure>
  );
}

function toUrl(imageData) {
  const c = document.createElement('canvas');
  c.width = imageData.width;
  c.height = imageData.height;
  c.getContext('2d').putImageData(imageData, 0, 0);
  return c.toDataURL();
}

// The pill the vectors are drawn round, in the field's own coordinates.
const PILL = { x: 40, y: 56, w: 300, h: 128, r: 64, bezel: 36 };

function MapFigure({ profile, ior }) {
  const [view, setView] = useState('vectors');
  const fn = PROFILES[profile].fn;
  const curve = useMemo(() => calculateDisplacementMap(110, PILL.bezel, fn, ior, 128), [fn, ior]);
  const max = Math.max(...curve.map(Math.abs), 1);

  const plot = useMemo(() => {
    const pts = curve.map((d, i) => [34 + (i / 127) * 316, 186 - (Math.abs(d) / max) * 140]);
    const line = `M${pts.map((p) => p.map((v) => v.toFixed(1)).join(' ')).join(' L')}`;
    return { line, area: `${line} L350 186 L34 186 Z` };
  }, [curve, max]);

  const arrows = useMemo(() => {
    const list = [];
    const hx = PILL.w / 2;
    const hy = PILL.h / 2;
    for (let y = PILL.y + 6; y < PILL.y + PILL.h; y += 11) {
      for (let x = PILL.x + 6; x < PILL.x + PILL.w; x += 11) {
        const { distance, nx, ny } = roundedRectSdf(x - PILL.x - hx, y - PILL.y - hy, hx, hy, PILL.r);
        const inside = -distance;
        if (inside < 1 || inside > PILL.bezel) continue;
        const v = curve[Math.min(127, ((inside / PILL.bezel) * 128) | 0)] / max;
        if (Math.abs(v) < 0.04) continue;
        const len = 4 + Math.abs(v) * 13;
        const sgn = Math.sign(v);
        list.push({ x, y, x2: x - nx * len * sgn, y2: y - ny * len * sgn, k: Math.abs(v) });
      }
    }
    return list;
  }, [curve, max]);

  const mapUrl = useMemo(
    () => (view === 'map' ? toUrl(calculateDisplacementMapRoundedRect(PILL.w, PILL.h, PILL.r, PILL.bezel, 100, curve, 1)) : ''),
    [view, curve],
  );

  return (
    <Figure
      tag="Fig. 03"
      title="The displacement map"
      even
      controls={
        <Seg
          label="View"
          value={view}
          onChange={setView}
          options={[
            ['vectors', 'Vectors'],
            ['map', 'Raw map'],
          ]}
        />
      }
      caption={
        <>
          <code>P′(x, y) = P(x + s·(R − ½), y + s·(G − ½))</code>
          <span>red pushes in x, green in y; 128 stays put</span>
        </>
      }
    >
      <div className="fx-panel">
        <svg viewBox="0 0 380 240" className="fx-svg" role="img" aria-label="Displacement across the bezel">
          <defs>
            <linearGradient id="fx-area" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#8b5cf6" stopOpacity="0.45" />
              <stop offset="1" stopColor="#8b5cf6" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="fx-line" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#f472b6" />
              <stop offset="0.5" stopColor="#a78bfa" />
              <stop offset="1" stopColor="#22d3ee" />
            </linearGradient>
            <filter id="fx-glow2" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="2.5" result="b" />
              <feMerge>
                <feMergeNode in="b" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>
          {[0, 1, 2, 3].map((i) => (
            <line key={i} x1="34" x2="350" y1={46 + i * 46.7} y2={46 + i * 46.7} stroke="rgb(255 255 255 / 0.06)" />
          ))}
          <line x1="34" x2="350" y1="186" y2="186" stroke="rgb(255 255 255 / 0.3)" />
          <line x1="34" x2="34" y1="36" y2="186" stroke="rgb(255 255 255 / 0.3)" />
          <path d={plot.area} fill="url(#fx-area)" />
          <path d={plot.line} fill="none" stroke="url(#fx-line)" strokeWidth="2.5" strokeLinejoin="round" filter="url(#fx-glow2)" />
          <text x="34" y="206" className="fx-label">
            edge
          </text>
          <text x="350" y="206" textAnchor="end" className="fx-label">
            flat top
          </text>
          <text x="42" y="28" className="fx-label">
            sideways shift
          </text>
          <text x="192" y="230" textAnchor="middle" className="fx-label fx-label--dim">
            128 samples across the bezel
          </text>
        </svg>
      </div>
      <div className="fx-panel">
        <svg viewBox="0 0 380 240" className="fx-svg" role="img" aria-label="Which way each pixel near the rim is pushed">
          <defs>
            <marker id="fx-head" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="5" markerHeight="5" orient="auto">
              <path d="M0 0L8 4L0 8z" fill="context-stroke" />
            </marker>
          </defs>
          {view === 'map' ? (
            <image href={mapUrl} x={PILL.x} y={PILL.y} width={PILL.w} height={PILL.h} />
          ) : (
            <>
              <rect
                x={PILL.x + PILL.bezel}
                y={PILL.y + PILL.bezel}
                width={PILL.w - PILL.bezel * 2}
                height={PILL.h - PILL.bezel * 2}
                rx={PILL.r - PILL.bezel}
                fill="none"
                stroke="rgb(255 255 255 / 0.18)"
                strokeDasharray="3 5"
              />
              {arrows.map((a) => (
                <line
                  key={`${a.x},${a.y}`}
                  x1={a.x}
                  y1={a.y}
                  x2={a.x2}
                  y2={a.y2}
                  stroke={deflectionColour(a.k)}
                  strokeWidth="1.4"
                  strokeLinecap="round"
                  markerEnd="url(#fx-head)"
                />
              ))}
            </>
          )}
          <rect x={PILL.x} y={PILL.y} width={PILL.w} height={PILL.h} rx={PILL.r} fill="none" stroke="rgb(255 255 255 / 0.55)" strokeWidth="1.2" />
          <text x="190" y="30" textAnchor="middle" className="fx-label">
            {view === 'map' ? 'what the browser reads: R = x, G = y' : 'where each pixel near the rim is pulled from'}
          </text>
          <text x="190" y="226" textAnchor="middle" className="fx-label fx-label--dim">
            flat middle: untouched
          </text>
        </svg>
      </div>
    </Figure>
  );
}

const STEPS = [
  { name: 'What’s behind', note: 'backdrop-filter hands the filter the pixels under the element', code: 'backdrop-filter: url(#glass)' },
  { name: 'Bend', note: 'every pixel moves by the map: the rim turns into a lens', code: '<feDisplacementMap in2="map" scale="84" />' },
  { name: 'Saturate', note: 'colour seen through glass gets a little richer', code: '<feColorMatrix type="saturate" values="1.6" />' },
  { name: 'Rim light', note: 'the specular map lights the edge facing the light', code: '<feBlend in="rim_light" mode="screen" />' },
  { name: 'Tint & shadow', note: 'a wash of colour on top, a soft shadow below', code: 'tint · box-shadow' },
];

const STEP_GLASS = {
  1: { strength: 1.15, rim: 0, vibrancy: 1, tintAmount: 0, shadow: 0, className: 'fx-bare' },
  2: { strength: 1.15, rim: 0, vibrancy: 1.6, tintAmount: 0, shadow: 0, className: 'fx-bare' },
  3: { strength: 1.15, rim: 0.9, vibrancy: 1.6, tintAmount: 0, shadow: 0 },
  4: { strength: 1.15, rim: 0.9, vibrancy: 1.6, tint: 'white', tintAmount: 0.12, shadow: 0.75 },
};

function PipelineFigure() {
  const [step, setStep] = useState(0);
  const [auto, setAuto] = useState(false);

  useEffect(() => {
    if (!auto || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const id = setInterval(() => setStep((s) => (s + 1) % STEPS.length), 2400);
    return () => clearInterval(id);
  }, [auto]);

  const pick = (i) => {
    setAuto(false);
    setStep(i);
  };
  const glass = STEP_GLASS[step];

  return (
    <Figure
      tag="Fig. 04"
      title="One filter, five steps"
      controls={
        <button type="button" className={`fx-play ${auto ? 'is-on' : ''}`} onClick={() => setAuto((a) => !a)}>
          {auto ? 'Pause' : 'Play'}
        </button>
      }
      caption={
        <>
          <code>{STEPS[step].code}</code>
          <span>step {step + 1} of 5</span>
        </>
      }
    >
      <ol className="fx-steps">
        {STEPS.map((s, i) => (
          <li key={s.name}>
            <button type="button" className={i === step ? 'is-active' : ''} aria-pressed={i === step} onClick={() => pick(i)}>
              <span className="fx-steps__num">{String(i + 1).padStart(2, '0')}</span>
              <span className="fx-steps__text">
                <strong>{s.name}</strong>
                <span>{s.note}</span>
              </span>
            </button>
          </li>
        ))}
      </ol>
      <Stage label={`live · step ${step + 1}`}>
        {glass ? (
          <Glass style={{ width: 240, height: 96 }} {...glass} />
        ) : (
          <div className="fx-ghost" aria-label="Where the glass will be" />
        )}
      </Stage>
    </Figure>
  );
}

// The four steps, laid out for the guide: a short heading, a paragraph, then
// the figure. The first three share the profile and the index.
export default function HowItWorks() {
  const [profile, setProfile] = useState('convex_squircle');
  const [ior, setIor] = useState(1.5);

  return (
    <div className="optics">
      <h3>
        <span>01</span> A flat top and a curved rim
      </h3>
      <p>
        Seen from the side, a piece of liquid glass is a slab: flat in the middle, curving down at the edge. That curve is the{' '}
        <em>bezel</em>, a height function h(t) from the outer edge (t = 0) to where the flat top begins (t = 1). Convex rims gather
        light like a lens, the squircle has the softer shoulder Apple uses, concave rims spread it, and a lip rises then dips. Switch
        the profile and watch the live pill change with it.
      </p>
      <ProfileFigure profile={profile} setProfile={setProfile} />

      <h3>
        <span>02</span> Every ray bends by Snell’s law
      </h3>
      <p>
        Look straight down at the glass. Each ray crosses from air into glass and bends by n₁ sin θ₁ = n₂ sin θ₂, then carries on
        until it reaches what’s behind. On the flat top it goes straight through, so the middle isn’t distorted. On the steep rim it
        bends hard, and the edge becomes a lens. Rays are coloured by how far they land from where they started; one is drawn with
        its normal and both angles.
      </p>
      <RaysFigure profile={profile} ior={ior} setIor={setIor} />

      <h3>
        <span>03</span> The bend becomes an image
      </h3>
      <p>
        That sideways shift is worked out once, at 128 points across the bezel. Then every pixel near the edge of the shape looks up
        the shift for its distance to the edge, and the edge’s direction says which way to push. The arrows show it: pixels near the
        rim are pulled in from deeper inside, the middle is left alone. In the image the browser reads, x goes in red and y in green.
      </p>
      <MapFigure profile={profile} ior={ior} />

      <h3>
        <span>04</span> Light on the rim, then one filter
      </h3>
      <p>
        All of it is one SVG filter, applied with backdrop-filter. Step through it: the bend, a touch of saturation, a line of light
        along the rim where it faces the light, then a wash of tint and a soft shadow. The pill on the right is the real filter at
        each step.
      </p>
      <PipelineFigure />
    </div>
  );
}
