import { useId, useRef, useState } from 'react';
import Glass from '../glass/Glass.jsx';
import { useGlassSettings } from '../glass/context.js';
import { DEFAULT_SETTINGS } from '../glass/settings.js';
import { CARD_GLASS } from './cardGlass.js';
import { Icon } from './icons.jsx';
import './ios.css';

// iOS 26 controls. The knob is a white capsule; hold it and it swells into a
// clear liquid-glass lens, bigger than the track, so you see the track bent
// through it. Let go and it turns white again.

function Knob({ held }) {
  return (
    <span className={`ios-knob ${held ? 'is-held' : ''}`}>
      <Glass as="span" className="ios-knob__glass" strength={1.4} tintAmount={0.02} shadow={0.45} />
      <span className="ios-knob__solid" />
    </span>
  );
}

function useHold() {
  const [held, setHeld] = useState(false);
  return [
    held,
    {
      onPointerDown: () => setHeld(true),
      onPointerUp: () => setHeld(false),
      onPointerLeave: () => setHeld(false),
      onPointerCancel: () => setHeld(false),
      onBlur: () => setHeld(false),
    },
  ];
}

export function IOSSwitch({ checked, onChange, label }) {
  const [held, hold] = useHold();
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      className={`ios-switch ${checked ? 'is-on' : ''}`}
      onClick={() => onChange(!checked)}
      {...hold}
    >
      <Knob held={held} />
    </button>
  );
}

export function IOSSlider({ label, value, min = 0, max = 100, step = 1, onChange }) {
  const id = useId();
  const [held, hold] = useHold();
  const p = (value - min) / (max - min);
  return (
    <div className="ios-slider" style={{ '--p': p }}>
      <div className="ios-slider__track">
        <div className="ios-slider__fill" />
      </div>
      <div className="ios-slider__thumb">
        <Knob held={held} />
      </div>
      <input
        id={id}
        type="range"
        aria-label={label}
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        {...hold}
      />
    </div>
  );
}

function Row({ icon, colour, title, children }) {
  return (
    <div className="ios-row">
      <span className="ios-row__icon" style={{ background: colour }}>
        <Icon name={icon} size={16} />
      </span>
      <span className="ios-row__title">{title}</span>
      {children}
    </div>
  );
}

function Group({ header, footer, children }) {
  return (
    <section className="ios-section">
      {header && <h4 className="ios-section__header">{header}</h4>}
      <Glass radius={26} className="ios-group" {...CARD_GLASS} contentClassName="ios-group__inner">
        {children}
      </Glass>
      {footer && <p className="ios-section__footer">{footer}</p>}
    </section>
  );
}

// Switches: the first three really switch every glass on the page.
export function IOSSwitches() {
  const { settings, set } = useGlassSettings();
  const last = useRef({ refraction: DEFAULT_SETTINGS.refraction, rim: DEFAULT_SETTINGS.rim });
  const [motion, setMotion] = useState(false);

  const toggle = (key, on) => {
    if (!on) last.current[key] = settings[key];
    set(key, on ? last.current[key] || DEFAULT_SETTINGS[key] : 0);
  };

  return (
    <div className="ios-screen">
      <Group header="Glass" footer="Hold a switch: its knob turns into a lens.">
        <Row icon="lens" colour="#0a84ff" title="Refraction">
          <IOSSwitch label="Refraction" checked={settings.refraction > 0} onChange={(on) => toggle('refraction', on)} />
        </Row>
        <Row icon="sparkle" colour="#ff9f0a" title="Rim light">
          <IOSSwitch label="Rim light" checked={settings.rim > 0} onChange={(on) => toggle('rim', on)} />
        </Row>
        <Row icon="snow" colour="#5e5ce6" title="Frost">
          <IOSSwitch label="Frost" checked={settings.frost >= 3} onChange={(on) => set('frost', on ? 6 : 0)} />
        </Row>
        <Row icon="motion" colour="#8e8e93" title="Reduce Motion">
          <IOSSwitch label="Reduce Motion" checked={motion} onChange={setMotion} />
        </Row>
      </Group>
    </div>
  );
}

// Sliders, as in Settings: a header, then the slider between its two icons.
export function IOSSliders() {
  const { settings, set } = useGlassSettings();
  const [brightness, setBrightness] = useState(70);
  const [volume, setVolume] = useState(45);

  return (
    <div className="ios-screen">
      <Group header="Brightness">
        <div className="ios-row ios-row--slider">
          <Icon name="sun" size={14} />
          <IOSSlider label="Brightness" value={brightness} onChange={setBrightness} />
          <Icon name="sun" size={20} />
        </div>
      </Group>
      <Group header="Ringtone and alerts">
        <div className="ios-row ios-row--slider">
          <Icon name="volume" size={14} />
          <IOSSlider label="Volume" value={volume} onChange={setVolume} />
          <Icon name="volume" size={20} />
        </div>
      </Group>
      <Group header={`Refraction · ${settings.refraction.toFixed(2)}`} footer="This one bends every glass on the page.">
        <div className="ios-row ios-row--slider">
          <span className="ios-word">Flat</span>
          <IOSSlider label="Refraction" min={0} max={2} step={0.01} value={settings.refraction} onChange={(v) => set('refraction', v)} />
          <span className="ios-word">Bent</span>
        </div>
      </Group>
    </div>
  );
}
