import { useCallback, useLayoutEffect, useRef, useState } from 'react';
import Glass from '../glass/Glass.jsx';
import './widgets.css';

/**
 * A row of options on a glass track, with a glass thumb over the selected
 * one, like an iOS tab bar. The thumb sits ON TOP of the labels, so it bends
 * them and the bar beneath it: at rest it's a soft pill; held or dragged it
 * swells out of the bar and becomes a magnifying lens. It springs to a new
 * option with a stretch, and snaps to the nearest option when let go.
 *
 * items     [{ id, label, dot? }]
 * value     selected id
 * onChange  (id) => void
 * label     accessible name of the group
 */
export default function GlassTabs({ items, value, onChange, label, className = '', size = 44, shell }) {
  const trackRef = useRef(null);
  const thumbRef = useRef(null);
  const itemRefs = useRef({});
  const drag = useRef(null);
  const [thumb, setThumb] = useState({ x: 0, w: 0 });
  const [moving, setMoving] = useState(false);
  const [held, setHeld] = useState(false);

  // Measure where the selected option sits.
  useLayoutEffect(() => {
    const measure = () => {
      const el = itemRefs.current[value];
      if (el) setThumb({ x: el.offsetLeft, w: el.offsetWidth });
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (trackRef.current) ro.observe(trackRef.current);
    return () => ro.disconnect();
  }, [value, items]);

  const select = useCallback(
    (id) => {
      if (id === value) return;
      setMoving(true);
      onChange(id);
    },
    [value, onChange],
  );

  const nearest = (x) => {
    let best = items[0].id;
    let bestDist = Infinity;
    for (const item of items) {
      const el = itemRefs.current[item.id];
      if (!el) continue;
      const d = Math.abs(el.offsetLeft + el.offsetWidth / 2 - x);
      if (d < bestDist) {
        bestDist = d;
        best = item.id;
      }
    }
    return best;
  };

  const onPointerDown = (e) => {
    if (e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { startX: e.clientX, x: thumb.x, moved: false };
    setHeld(true);
  };

  const onPointerMove = (e) => {
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.startX;
    if (Math.abs(dx) > 3) d.moved = true;
    const max = (trackRef.current?.offsetWidth ?? 0) - thumb.w;
    const x = Math.max(-6, Math.min(max + 6, d.x + dx));
    d.current = x;
    const stretch = 1 + Math.min(Math.abs(e.movementX) * 0.02, 0.25);
    if (thumbRef.current) {
      thumbRef.current.style.transition = 'none';
      thumbRef.current.style.transform = `translateX(${x}px) scale(${stretch}, ${1 / stretch})`;
    }
  };

  const onPointerUp = () => {
    const d = drag.current;
    drag.current = null;
    const el = thumbRef.current;
    if (!el) return;
    setHeld(false);
    el.style.transition = '';
    el.style.transform = `translateX(${thumb.x}px)`;
    if (d?.moved && d.current != null) select(nearest(d.current + thumb.w / 2));
  };

  const onKeyDown = (e) => {
    const i = items.findIndex((it) => it.id === value);
    let next = -1;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = (i + 1) % items.length;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = (i - 1 + items.length) % items.length;
    if (e.key === 'Home') next = 0;
    if (e.key === 'End') next = items.length - 1;
    if (next < 0) return;
    e.preventDefault();
    select(items[next].id);
    itemRefs.current[items[next].id]?.focus();
  };

  return (
    <Glass className={`gt ${className}`} style={{ height: size }} contentClassName="gt__content" {...shell}>
      <div ref={trackRef} className="gt__track" role="radiogroup" aria-label={label} onKeyDown={onKeyDown}>
        {items.map((item) => {
          const selected = item.id === value;
          return (
            <button
              key={item.id}
              ref={(el) => {
                itemRefs.current[item.id] = el;
              }}
              type="button"
              role="radio"
              aria-checked={selected}
              tabIndex={selected ? 0 : -1}
              className={`gt__item ${selected ? 'is-selected' : ''}`}
              onClick={() => select(item.id)}
            >
              {item.dot && <span className="gt__dot" style={{ background: item.dot }} />}
              {item.label}
            </button>
          );
        })}
        {thumb.w > 0 && (
          <div
            ref={thumbRef}
            className={`gt__thumb ${moving ? 'gt__thumb--moving' : ''} ${held ? 'gt__thumb--held' : ''}`}
            style={{ transform: `translateX(${thumb.x}px)` }}
            onAnimationEnd={() => setMoving(false)}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
          >
            <Glass
              lens={held}
              zoom={1.3}
              strength={held ? 1.4 : 0.22}
              rim={held ? undefined : 0.1}
              tintAmount={held ? 0.02 : 0.12}
              shadow={held ? 0.6 : 0.3}
              style={{ width: thumb.w, height: size - 8 }}
            />
          </div>
        )}
      </div>
    </Glass>
  );
}
