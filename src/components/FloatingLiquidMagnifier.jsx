import React, { useEffect, useMemo, useRef, useState } from 'react';
import LiquidGlassSurface from './LiquidGlassSurface';

const MAGNIFIER_WIDTH = 180;
const MAGNIFIER_HEIGHT = 70;
const MAGNIFIER_RADIUS = 30;
const DRAG_MARGIN = 20;

const magnifierPreset = {
  width: MAGNIFIER_WIDTH,
  height: MAGNIFIER_HEIGHT,
  radius: MAGNIFIER_RADIUS,
  bezelWidth: 16,
  glassThickness: 190,
  refractiveIndex: 1.6,
  bezelType: 'convex_squircle',
  shape: 'pill',
  blur: 0,
  scaleRatio: 0.6,
  specularOpacity: 1,
  specularSaturation: 19,
  background: 'rgba(255,255,255,0.06)',
  shadow: 'none',
  contentStyle: { display: 'flex', alignItems: 'center', justifyContent: 'center' },
};

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

export default function FloatingLiquidMagnifier() {
  const frameRef = useRef(null);
  const shellRef = useRef(null);
  const dragState = useRef({ pointerId: null, offsetX: 0, offsetY: 0 });

  const getInitialPosition = () => ({
    x: Math.max(DRAG_MARGIN, window.innerWidth - MAGNIFIER_WIDTH - 48),
    y: Math.max(112, Math.min(window.innerHeight - MAGNIFIER_HEIGHT - 120, window.innerHeight * 0.42)),
  });

  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isReady, setIsReady] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  useEffect(() => {
    setPosition(getInitialPosition());
    setIsReady(true);

    const handleResize = () => {
      setPosition((current) => ({
        x: clamp(current.x, DRAG_MARGIN, Math.max(DRAG_MARGIN, window.innerWidth - MAGNIFIER_WIDTH - DRAG_MARGIN)),
        y: clamp(current.y, DRAG_MARGIN, Math.max(DRAG_MARGIN, window.innerHeight - MAGNIFIER_HEIGHT - DRAG_MARGIN)),
      }));
    };

    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
      if (frameRef.current) cancelAnimationFrame(frameRef.current);
    };
  }, []);

  useEffect(() => {
    const handlePointerMove = (event) => {
      if (!isDragging || event.pointerId !== dragState.current.pointerId) return;

      const nextX = clamp(
        event.clientX - dragState.current.offsetX,
        DRAG_MARGIN,
        Math.max(DRAG_MARGIN, window.innerWidth - MAGNIFIER_WIDTH - DRAG_MARGIN)
      );
      const nextY = clamp(
        event.clientY - dragState.current.offsetY,
        DRAG_MARGIN,
        Math.max(DRAG_MARGIN, window.innerHeight - MAGNIFIER_HEIGHT - DRAG_MARGIN)
      );

      if (frameRef.current) cancelAnimationFrame(frameRef.current);
      frameRef.current = requestAnimationFrame(() => {
        setPosition({ x: nextX, y: nextY });
      });
    };

    const handlePointerUp = (event) => {
      if (event.pointerId !== dragState.current.pointerId) return;
      shellRef.current?.releasePointerCapture?.(event.pointerId);
      dragState.current.pointerId = null;
      setIsDragging(false);
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerUp);

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
    };
  }, [isDragging]);

  const handlePointerDown = (event) => {
    if (!shellRef.current) return;

    const rect = shellRef.current.getBoundingClientRect();
    dragState.current = {
      pointerId: event.pointerId,
      offsetX: event.clientX - rect.left,
      offsetY: event.clientY - rect.top,
    };

    shellRef.current.setPointerCapture?.(event.pointerId);
    setIsDragging(true);
    event.preventDefault();
  };

  const wrapperStyle = useMemo(() => ({
    left: `${position.x}px`,
    top: `${position.y}px`,
    opacity: isReady ? 1 : 0,
    transform: `translate3d(0, ${isDragging ? -4 : 0}px, 0)`,
    boxShadow: isDragging
      ? `0 26px 46px rgba(8, 12, 24, 0.28)`
      : `0 18px 34px rgba(8, 12, 24, 0.18)`,
    transition: isDragging
      ? 'box-shadow 0.14s ease'
      : 'transform 0.14s ease, opacity 0.18s ease, box-shadow 0.2s ease',
  }), [position, isReady, isDragging]);

  return (
    <div className="floating-liquid-magnifier-layer">
      <div
        ref={shellRef}
        className={`floating-liquid-magnifier ${isDragging ? 'is-dragging' : ''}`}
        style={wrapperStyle}
        onPointerDown={handlePointerDown}
        aria-label="Draggable floating magnifier shell"
        role="presentation"
      >
        <LiquidGlassSurface {...magnifierPreset}>
          <span className="glass-label" style={{ color: 'rgba(255,255,255,0.7)', fontSize: 11, fontWeight: 600, letterSpacing: 2, textTransform: 'uppercase', textShadow: '0 1px 2px rgba(0,0,0,0.16)' }}>
            DRAG
          </span>
        </LiquidGlassSurface>
      </div>
    </div>
  );
}
