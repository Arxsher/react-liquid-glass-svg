import { useEffect, useRef, useState } from 'react';
import Glass from '../glass/Glass.jsx';
import { useGlassSettings, usePanel } from '../glass/context.js';
import { PROFILES } from '../glass/maps.js';
import { DEFAULT_SETTINGS, PRESETS, TINTS } from '../glass/settings.js';
import { useScene } from '../scene/context.js';
import { SCENES, SCENE_IDS, rgb } from '../scene/scenes.js';
import { copyText } from './copyText.js';
import { Icon } from './icons.jsx';
import './control-panel.css';

const SLIDERS = {
  refraction: [
    { key: 'refraction', label: 'Refraction', min: 0, max: 2, step: 0.05, fmt: (v) => v.toFixed(2) },
    { key: 'thickness', label: 'Thickness', min: 0.3, max: 2, step: 0.05, fmt: (v) => `${v.toFixed(2)}×` },
    { key: 'bezel', label: 'Rim width', min: 0.5, max: 2, step: 0.05, fmt: (v) => `${v.toFixed(2)}×` },
    { key: 'ior', label: 'Refractive index', min: 1.1, max: 2.4, step: 0.01, fmt: (v) => v.toFixed(2) },
  ],
  look: [
    { key: 'frost', label: 'Frost', min: 0, max: 12, step: 0.5, fmt: (v) => `${v} px` },
    { key: 'tintAmount', label: 'Tint amount', min: 0, max: 1, step: 0.01, fmt: (v) => `${Math.round(v * 100)}%` },
    { key: 'rim', label: 'Rim light', min: 0, max: 1, step: 0.01, fmt: (v) => `${Math.round(v * 100)}%` },
    { key: 'rimChroma', label: 'Rim colour', min: 1, max: 20, step: 0.5, fmt: (v) => v.toFixed(1) },
    { key: 'vibrancy', label: 'Vibrancy', min: 0.5, max: 2.5, step: 0.05, fmt: (v) => v.toFixed(2) },
    { key: 'shadow', label: 'Shadow', min: 0, max: 1, step: 0.01, fmt: (v) => `${Math.round(v * 100)}%` },
  ],
};

const same = (a, b) => Object.keys(DEFAULT_SETTINGS).every((k) => a[k] === b[k]);

function Range({ spec, value, onChange }) {
  const pct = ((value - spec.min) / (spec.max - spec.min)) * 100;
  return (
    <label className="cp-range">
      <span className="cp-range__label">{spec.label}</span>
      <span className="cp-range__value">{spec.fmt(value)}</span>
      <input
        type="range"
        min={spec.min}
        max={spec.max}
        step={spec.step}
        value={value}
        style={{ '--pct': `${pct}%` }}
        onChange={(e) => onChange(Number(e.target.value))}
      />
    </label>
  );
}

function snippet(s) {
  const lines = [
    `refraction: ${s.refraction}`,
    `thickness: ${s.thickness}`,
    `bezel: ${s.bezel}`,
    `ior: ${s.ior}`,
    `profile: '${s.profile}'`,
    `frost: ${s.frost}`,
    `tint: '${s.tint}'`,
    `tintAmount: ${s.tintAmount}`,
    `rim: ${s.rim}`,
    `rimChroma: ${s.rimChroma}`,
    `vibrancy: ${s.vibrancy}`,
    `shadow: ${s.shadow}`,
  ];
  return `<GlassSettingsProvider initial={{\n  ${lines.join(',\n  ')},\n}}>`;
}

export default function ControlPanel() {
  const { settings, set, apply, reset } = useGlassSettings();
  const { panelOpen, setPanelOpen } = usePanel();
  const { sceneId, setSceneId } = useScene();
  const [copied, setCopied] = useState(false);
  const launcherRef = useRef(null);
  const panelRef = useRef(null);
  const wasOpen = useRef(false);

  // Focus moves into the panel when it opens and back to the launcher when it closes.
  useEffect(() => {
    if (panelOpen) panelRef.current?.querySelector('button, input')?.focus({ preventScroll: true });
    else if (wasOpen.current) launcherRef.current?.focus({ preventScroll: true });
    wasOpen.current = panelOpen;
  }, [panelOpen]);

  useEffect(() => {
    if (!panelOpen) return undefined;
    const onKey = (e) => e.key === 'Escape' && setPanelOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [panelOpen, setPanelOpen]);

  const copy = async () => {
    if (!(await copyText(snippet(settings)))) return;
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <>
      <Glass
        as="button"
        type="button"
        ref={launcherRef}
        className="cp-launcher on-glass"
        interactive
        tint="ink"
        tintAmount={0.35}
        aria-expanded={panelOpen}
        aria-controls="glass-controls"
        onClick={() => setPanelOpen(!panelOpen)}
      >
        <Icon name="sliders" size={18} />
        <span className="cp-launcher__label">Glass controls</span>
      </Glass>

      <div className={`cp-pop ${panelOpen ? 'is-open' : ''}`} ref={panelRef}>
        <Glass
          radius={22}
          className="cp-panel"
          tint="ink"
          tintAmount={0.66}
          frost={0}
          strength={0.45}
          shadow={0.8}
          contentClassName="cp-panel__content"
        >
          <section id="glass-controls" aria-label="Glass controls" className="cp-scroll">
            <header className="cp-head">
              <h2>Glass controls</h2>
              <button type="button" className="cp-icon-btn" aria-label="Close" onClick={() => setPanelOpen(false)}>
                <Icon name="close" />
              </button>
            </header>

            <h3 className="cp-group">Presets</h3>
            <div className="cp-chips">
              {Object.entries(PRESETS).map(([id, p]) => (
                <button
                  key={id}
                  type="button"
                  className="cp-chip"
                  aria-pressed={same(settings, p.settings)}
                  onClick={() => apply(p.settings)}
                >
                  {p.label}
                </button>
              ))}
            </div>

            <h3 className="cp-group">Scene</h3>
            <div className="cp-scenes">
              {SCENE_IDS.map((id) => (
                <button
                  key={id}
                  type="button"
                  className="cp-scene"
                  aria-pressed={sceneId === id}
                  onClick={() => setSceneId(id)}
                >
                  <span
                    className="cp-scene__swatch"
                    style={{ background: `linear-gradient(135deg, ${SCENES[id].stops.slice(1).map(rgb).join(', ')})` }}
                  />
                  {SCENES[id].label}
                </button>
              ))}
            </div>

            <h3 className="cp-group">Refraction</h3>
            {SLIDERS.refraction.map((spec) => (
              <Range key={spec.key} spec={spec} value={settings[spec.key]} onChange={(v) => set(spec.key, v)} />
            ))}
            <p className="cp-hint">water 1.33 · glass 1.5 · diamond 2.4</p>
            <div className="cp-seg" role="radiogroup" aria-label="Rim profile">
              {Object.entries(PROFILES).map(([id, p]) => (
                <button
                  key={id}
                  type="button"
                  role="radio"
                  aria-checked={settings.profile === id}
                  onClick={() => set('profile', id)}
                >
                  {p.label}
                </button>
              ))}
            </div>

            <h3 className="cp-group">Tint</h3>
            <div className="cp-tints">
              {Object.entries(TINTS).map(([id, t]) => (
                <button
                  key={id}
                  type="button"
                  className="cp-tint"
                  aria-label={t.label}
                  title={t.label}
                  aria-pressed={settings.tint === id}
                  style={{ '--swatch': t.color }}
                  onClick={() => {
                    set('tint', id);
                    if (settings.tintAmount < 0.15 && id !== 'white') set('tintAmount', 0.3);
                  }}
                />
              ))}
              <label className="cp-tint cp-tint--custom" title="Custom colour">
                <span className="visually-hidden">Custom tint colour</span>
                <input
                  type="color"
                  value={settings.tint.startsWith('#') ? settings.tint : '#8b5cf6'}
                  onChange={(e) => set('tint', e.target.value)}
                />
              </label>
            </div>

            <h3 className="cp-group">Look</h3>
            {SLIDERS.look.map((spec) => (
              <Range key={spec.key} spec={spec} value={settings[spec.key]} onChange={(v) => set(spec.key, v)} />
            ))}

            <footer className="cp-foot">
              <button type="button" className="cp-btn" onClick={reset}>
                Reset
              </button>
              <button type="button" className="cp-btn cp-btn--primary" onClick={copy}>
                <Icon name={copied ? 'check' : 'copy'} size={14} />
                {copied ? 'Copied' : 'Copy settings'}
              </button>
            </footer>
          </section>
        </Glass>
      </div>
    </>
  );
}
