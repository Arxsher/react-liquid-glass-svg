import { useEffect, useRef, useState } from 'react';
import Glass from '../glass/Glass.jsx';
import './player.css';

const LENGTH = 214; // seconds
const time = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

// SF Symbols-like glyphs, filled.
const glyphs = {
  backward: <path d="M12.5 5.2v13.6a.6.6 0 0 1-.93.5L2.4 12.5a.6.6 0 0 1 0-1l9.17-6.8a.6.6 0 0 1 .93.5zm10 0v13.6a.6.6 0 0 1-.93.5l-9.17-6.8a.6.6 0 0 1 0-1l9.17-6.8a.6.6 0 0 1 .93.5z" />,
  forward: <path d="M1.5 5.2v13.6a.6.6 0 0 0 .93.5l9.17-6.8a.6.6 0 0 0 0-1L2.43 4.7a.6.6 0 0 0-.93.5zm10 0v13.6a.6.6 0 0 0 .93.5l9.17-6.8a.6.6 0 0 0 0-1l-9.17-6.8a.6.6 0 0 0-.93.5z" />,
  play: <path d="M6 3.9v16.2a1 1 0 0 0 1.52.85l13.2-8.1a1 1 0 0 0 0-1.7L7.52 3.05A1 1 0 0 0 6 3.9z" />,
  pause: <path d="M5.5 3.5h4a1 1 0 0 1 1 1v15a1 1 0 0 1-1 1h-4a1 1 0 0 1-1-1v-15a1 1 0 0 1 1-1zm9 0h4a1 1 0 0 1 1 1v15a1 1 0 0 1-1 1h-4a1 1 0 0 1-1-1v-15a1 1 0 0 1 1-1z" />,
  speaker: <path d="M3 9.5h3l4.2-3.6a.5.5 0 0 1 .8.4v11.4a.5.5 0 0 1-.8.4L6 14.5H3a1 1 0 0 1-1-1v-3a1 1 0 0 1 1-1z" />,
  speakerLoud: (
    <>
      <path d="M3 9.5h3l4.2-3.6a.5.5 0 0 1 .8.4v11.4a.5.5 0 0 1-.8.4L6 14.5H3a1 1 0 0 1-1-1v-3a1 1 0 0 1 1-1z" />
      <path d="M14 9a4 4 0 0 1 0 6M16.8 6.5a7.5 7.5 0 0 1 0 11M19.6 4a11 11 0 0 1 0 16" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    </>
  ),
  airplay: (
    <>
      <path d="M6.2 16.5A8 8 0 1 1 17.8 16.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M9 14a4 4 0 1 1 6 0" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M12 14.5l4 5H8z" />
    </>
  ),
};

function Glyph({ name, size = 24 }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="currentColor" aria-hidden="true">
      {glyphs[name]}
    </svg>
  );
}

// The iOS media slider: a thin bar that thickens while you hold it.
function Bar({ value, onChange, label, valueText, onHold, step = 0.05 }) {
  const ref = useRef(null);
  const [held, setHeld] = useState(false);

  const at = (clientX) => {
    const r = ref.current.getBoundingClientRect();
    return Math.min(1, Math.max(0, (clientX - r.left) / r.width));
  };
  const hold = (h) => {
    setHeld(h);
    onHold?.(h);
  };

  return (
    <div
      ref={ref}
      className={`np-bar ${held ? 'is-held' : ''}`}
      role="slider"
      tabIndex={0}
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(value * 100)}
      aria-valuetext={valueText}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        hold(true);
        onChange(at(e.clientX));
      }}
      onPointerMove={(e) => held && onChange(at(e.clientX))}
      onPointerUp={() => hold(false)}
      onPointerCancel={() => hold(false)}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight' || e.key === 'ArrowUp') onChange(Math.min(1, value + step));
        else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') onChange(Math.max(0, value - step));
        else return;
        e.preventDefault();
      }}
    >
      <div className="np-bar__track">
        <div className="np-bar__fill" style={{ transform: `scaleX(${value})` }} />
      </div>
    </div>
  );
}

// The Now Playing platter from the iPhone lock screen.
export default function PlayerCard() {
  const [playing, setPlaying] = useState(true);
  const [at, setAt] = useState(71);
  const [volume, setVolume] = useState(0.62);
  const [scrubbing, setScrubbing] = useState(false);

  useEffect(() => {
    if (!playing || scrubbing) return undefined;
    const id = setInterval(() => setAt((s) => (s + 1 >= LENGTH ? 0 : s + 1)), 1000);
    return () => clearInterval(id);
  }, [playing, scrubbing]);

  return (
    <Glass radius={34} className="np" tint="ink" tintAmount={0.3} frost={1.5} strength={0.6} contentClassName="np__inner">
      <div className="np__head">
        <div className="np__art" aria-hidden="true" />
        <div className="np__meta">
          <strong>Liquid Light</strong>
          <span>Refraction Index</span>
        </div>
        <button type="button" className="np__icon" aria-label="AirPlay">
          <Glyph name="airplay" size={22} />
        </button>
      </div>

      <div className={`np__scrub ${playing && !scrubbing ? 'is-playing' : ''}`}>
        <Bar
          value={at / LENGTH}
          onChange={(v) => setAt(Math.round(v * LENGTH))}
          onHold={setScrubbing}
          label="Playback position"
          valueText={time(at)}
          step={5 / LENGTH}
        />
        <div className={`np__times ${scrubbing ? 'is-active' : ''}`}>
          <span>{time(at)}</span>
          <span>-{time(LENGTH - at)}</span>
        </div>
      </div>

      <div className="np__controls">
        <button type="button" className="np__ctl" aria-label="Previous" onClick={() => setAt(0)}>
          <Glyph name="backward" size={30} />
        </button>
        <button type="button" className="np__ctl np__ctl--main" aria-label={playing ? 'Pause' : 'Play'} onClick={() => setPlaying((p) => !p)}>
          <Glyph name={playing ? 'pause' : 'play'} size={40} />
        </button>
        <button type="button" className="np__ctl" aria-label="Next" onClick={() => setAt(0)}>
          <Glyph name="forward" size={30} />
        </button>
      </div>

      <div className="np__volume">
        <Glyph name="speaker" size={16} />
        <Bar value={volume} onChange={setVolume} label="Volume" valueText={`${Math.round(volume * 100)}%`} />
        <Glyph name="speakerLoud" size={18} />
      </div>
    </Glass>
  );
}
