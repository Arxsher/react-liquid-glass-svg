import { useEffect, useRef, useState } from 'react';
import Glass from '../glass/Glass.jsx';
import { CARD_GLASS } from './cardGlass.js';
import './widgets.css';

const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
const sizeFor = () => (window.innerWidth < 640 ? 92 : 116);

// The draggable circle: a lens you can carry over the whole page, in the
// same dark, lightly frosted glass as the notification and Now playing
// cards. It stays on screen while the page scrolls under it.
// It stretches along the way it moves and glides a little when let go.
export default function FloatingLens() {
  const [size] = useState(sizeFor);
  const ref = useRef(null);
  const pos = useRef(null);
  const drag = useRef(null);

  const place = (x, y, sx = 1, sy = 1) => {
    pos.current = { x, y };
    if (ref.current) ref.current.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${sx}, ${sy})`;
  };
  const keepInside = (x, y) => [
    clamp(x, 8, document.documentElement.clientWidth - size - 8),
    clamp(y, 8, window.innerHeight - size - 8),
  ];

  useEffect(() => {
    place(...keepInside(window.innerWidth * 0.8 - size / 2, window.innerHeight * 0.3));
    const onResize = () => place(...keepInside(pos.current.x, pos.current.y));
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onPointerDown = (e) => {
    if (e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    ref.current.style.transition = 'none';
    drag.current = { dx: e.clientX - pos.current.x, dy: e.clientY - pos.current.y, vx: 0, vy: 0, t: e.timeStamp };
  };

  const onPointerMove = (e) => {
    const d = drag.current;
    if (!d) return;
    const x = e.clientX - d.dx;
    const y = e.clientY - d.dy;
    const dt = Math.max(1, e.timeStamp - d.t);
    d.vx = (x - pos.current.x) / dt;
    d.vy = (y - pos.current.y) / dt;
    d.t = e.timeStamp;
    // Stretch along the motion, squash across it.
    const speed = Math.min(Math.hypot(d.vx, d.vy), 3);
    const s = 1 + speed * 0.06;
    const horizontal = Math.abs(d.vx) > Math.abs(d.vy);
    place(x, y, horizontal ? s : 1 / s, horizontal ? 1 / s : s);
  };

  const onPointerUp = () => {
    const d = drag.current;
    drag.current = null;
    if (!d) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    ref.current.style.transition = reduce ? 'none' : 'transform 0.6s var(--ease-spring)';
    place(...keepInside(pos.current.x + d.vx * 120, pos.current.y + d.vy * 120));
  };

  const onKeyDown = (e) => {
    const step = e.shiftKey ? 60 : 20;
    const moves = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
    if (!moves[e.key]) return;
    e.preventDefault();
    ref.current.style.transition = 'transform 0.25s var(--ease-spring)';
    place(...keepInside(pos.current.x + moves[e.key][0], pos.current.y + moves[e.key][1]));
  };

  return (
    <div
      ref={ref}
      className="lens"
      role="button"
      tabIndex={0}
      aria-label="Magnifying lens. Drag it, or move it with the arrow keys."
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      onKeyDown={onKeyDown}
      onDoubleClick={() => {
        ref.current.style.transition = 'transform 0.6s var(--ease-spring)';
        place(...keepInside(window.innerWidth * 0.8 - size / 2, window.innerHeight * 0.3));
      }}
    >
      <Glass {...CARD_GLASS} lens zoom={1.35} shadow={0.7} style={{ width: size, height: size }} />
    </div>
  );
}
