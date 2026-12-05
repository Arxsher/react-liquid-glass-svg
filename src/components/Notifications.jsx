import { useCallback, useEffect, useRef, useState } from 'react';
import Glass from '../glass/Glass.jsx';
import { Icon } from './icons.jsx';
import './widgets.css';

const SAMPLES = [
  { app: 'Lens', icon: 'lens', bg: 'linear-gradient(135deg, var(--accent-2), var(--accent))', title: 'Refraction is on', body: 'Drag the lens over the headline.' },
  { app: 'Mail', icon: 'mail', bg: 'linear-gradient(135deg, #22d3ee, #2563eb)', title: 'Sean shared “Harbour”', body: 'The painting under all this glass.' },
  { app: 'Music', icon: 'note', bg: 'linear-gradient(135deg, #ff4d8d, #f97316)', title: 'Now playing', body: 'Liquid Light · Refraction Index' },
  { app: 'Alerts', icon: 'bell', bg: 'linear-gradient(135deg, #a78bfa, #ec4899)', title: 'Frost level rising', body: 'Open Glass controls to tune it.' },
];

function Note({ note, onDismiss }) {
  const dismiss = () => onDismiss(note.key);
  const ref = useRef(null);
  const drag = useRef(null);

  useEffect(() => {
    const id = setTimeout(() => onDismiss(note.key), 7000);
    return () => clearTimeout(id);
  }, [onDismiss, note.key]);

  const move = (x) => {
    if (ref.current) ref.current.style.transform = `translateX(${x}px) rotate(${x / 40}deg)`;
  };

  return (
    <div
      ref={ref}
      className="note"
      onPointerDown={(e) => {
        if (e.target.closest('button')) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        drag.current = e.clientX;
        ref.current.style.transition = 'none';
      }}
      onPointerMove={(e) => drag.current != null && move(e.clientX - drag.current)}
      onPointerUp={(e) => {
        const dx = e.clientX - (drag.current ?? e.clientX);
        drag.current = null;
        ref.current.style.transition = '';
        if (Math.abs(dx) > 90) {
          move(Math.sign(dx) * 480);
          setTimeout(dismiss, 200);
        } else move(0);
      }}
    >
      <Glass radius={20} className="note__card on-glass" tint="ink" tintAmount={0.34} frost={2} contentClassName="note__inner">
        <span className="note__icon" style={{ background: note.bg }}>
          <Icon name={note.icon} size={18} />
        </span>
        <span className="note__text">
          <span className="note__head">
            <strong>{note.app}</strong>
            <span>now</span>
          </span>
          <span className="note__title">{note.title}</span>
          <span className="note__body">{note.body}</span>
        </span>
        <button type="button" className="note__close" aria-label="Dismiss" onClick={dismiss}>
          <Icon name="close" size={14} />
        </button>
      </Glass>
    </div>
  );
}

export default function Notifications() {
  const next = useRef(2);
  const [notes, setNotes] = useState(() => [
    { ...SAMPLES[0], key: 0 },
    { ...SAMPLES[1], key: 1 },
  ]);

  const send = () => {
    const key = next.current++;
    setNotes((n) => [{ ...SAMPLES[key % SAMPLES.length], key }, ...n].slice(0, 3));
  };
  const dismiss = useCallback((key) => setNotes((n) => n.filter((x) => x.key !== key)), []);

  return (
    <div className="notes">
      <Glass as="button" type="button" className="notes__send on-glass" interactive onClick={send}>
        <Icon name="plus" size={14} />
        Send one
      </Glass>
      <div className="notes__stack" aria-live="polite">
        {notes.map((note) => (
          <Note key={note.key} note={note} onDismiss={dismiss} />
        ))}
      </div>
    </div>
  );
}
