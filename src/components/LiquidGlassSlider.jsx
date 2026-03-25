import React, { useState, useEffect, useRef } from 'react';
import LiquidGlassFilter from './LiquidGlassFilter';

const navItems = ['Home', 'Usecases', 'Pricing', 'Careers', 'Contact'];

// iOS-style critically-damped spring
function springStep(current, target, velocity, stiffness, damping, dt) {
  const force = -stiffness * (current - target);
  const dampForce = -damping * velocity;
  const newVelocity = velocity + (force + dampForce) * dt;
  const newPosition = current + newVelocity * dt;
  return { position: newPosition, velocity: newVelocity };
}

export default function LiquidGlassSlider() {
  const ITEM_WIDTH = 84;
  const THUMB_WIDTH = 80;
  const THUMB_HEIGHT = 50;
  const SLIDER_HEIGHT = 48;
  const SLIDER_WIDTH = ITEM_WIDTH * navItems.length;
  const CENTER_OFFSET = (ITEM_WIDTH - THUMB_WIDTH) / 2;

  const THUMB_REST_SCALE = 1;
  const THUMB_ACTIVE_SCALE = 1.6;
  const THUMB_ACTIVE_SCALE_Y = 1.55;

  // Spring constants — tuned for Apple-like feel
  const SPRING_STIFFNESS = 300;
  const SPRING_DAMPING = 28;

  const [internalValue, setInternalValue] = useState(navItems[0]);
  const [isActiveState, setIsActiveState] = useState(false);

  const pointerDown = useRef(0);
  const initialPointerX = useRef(0);
  const initialThumbX = useRef(0);
  const currentThumbX = useRef(CENTER_OFFSET);
  const velocityX = useRef(0);

  const scaleX = useRef(1);
  const scaleY = useRef(1);
  const scaleXVel = useRef(0);
  const scaleYVel = useRef(0);

  const animationFrame = useRef(null);
  const lastTime = useRef(null);

  const glassVisible = useRef(false);
  const hideGlassTimeout = useRef(null);

  const thumbRef = useRef(null);
  const thumbBodyRef = useRef(null);

  const applyVisuals = () => {
    if (!thumbRef.current) return;

    const isActive = pointerDown.current > 0.5 || glassVisible.current;

    setIsActiveState(prev => {
      if (prev !== isActive) return isActive;
      return prev;
    });

    const baseScaleX = THUMB_REST_SCALE + (THUMB_ACTIVE_SCALE - THUMB_REST_SCALE) * (isActive ? 1 : 0);
    const baseScaleY = THUMB_REST_SCALE + (THUMB_ACTIVE_SCALE_Y - THUMB_REST_SCALE) * (isActive ? 1 : 0);

    const finalScaleX = baseScaleX * scaleX.current;
    const finalScaleY = baseScaleY * scaleY.current;

    thumbRef.current.style.transform = `translateX(${currentThumbX.current}px) translateY(-50%) scale(${finalScaleX}, ${finalScaleY})`;

    if (thumbBodyRef.current) {
      // Always transparent glass — never white
      thumbBodyRef.current.style.backgroundColor = 'transparent';
    }
  };

  const animateSpring = (timestamp) => {
    if (lastTime.current === null) lastTime.current = timestamp;
    const rawDt = (timestamp - lastTime.current) / 1000;
    lastTime.current = timestamp;

    // Clamp dt to avoid instability if tab was hidden
    const dt = Math.min(rawDt, 0.033);

    if (pointerDown.current > 0) {
      // While dragging, just settle scale wobble
      const sxStep = springStep(scaleX.current, 1, scaleXVel.current, 200, 20, dt);
      const syStep = springStep(scaleY.current, 1, scaleYVel.current, 200, 20, dt);
      scaleX.current = sxStep.position;
      scaleXVel.current = sxStep.velocity;
      scaleY.current = syStep.position;
      scaleYVel.current = syStep.velocity;
      applyVisuals();
      animationFrame.current = requestAnimationFrame(animateSpring);
      return;
    }

    const index = navItems.indexOf(internalValue);
    const safeIndex = index === -1 ? 0 : index;
    const dest = safeIndex * ITEM_WIDTH + CENTER_OFFSET;

    // Spring position
    const posStep = springStep(currentThumbX.current, dest, velocityX.current, SPRING_STIFFNESS, SPRING_DAMPING, dt);
    currentThumbX.current = posStep.position;
    velocityX.current = posStep.velocity;

    // Squash & Stretch from velocity (subtle)
    const speed = Math.abs(velocityX.current);
    const targetStretchX = 1 + Math.min(speed * 0.0003, 0.08);
    const targetSquashY = 1 / targetStretchX;

    const sxStep = springStep(scaleX.current, targetStretchX, scaleXVel.current, 200, 20, dt);
    const syStep = springStep(scaleY.current, targetSquashY, scaleYVel.current, 200, 20, dt);
    scaleX.current = sxStep.position;
    scaleXVel.current = sxStep.velocity;
    scaleY.current = syStep.position;
    scaleYVel.current = syStep.velocity;

    applyVisuals();

    // Check if settled
    const posSettled = Math.abs(currentThumbX.current - dest) < 0.3 && Math.abs(velocityX.current) < 0.5;
    const scaleSettled = Math.abs(scaleX.current - 1) < 0.005 && Math.abs(scaleY.current - 1) < 0.005;

    if (posSettled && scaleSettled) {
      currentThumbX.current = dest;
      velocityX.current = 0;
      scaleX.current = 1;
      scaleY.current = 1;
      scaleXVel.current = 0;
      scaleYVel.current = 0;
      lastTime.current = null;
      applyVisuals();
      return;
    }

    animationFrame.current = requestAnimationFrame(animateSpring);
  };

  const startAnimation = () => {
    cancelAnimationFrame(animationFrame.current);
    lastTime.current = null;
    animationFrame.current = requestAnimationFrame(animateSpring);
  };

  useEffect(() => {
    if (pointerDown.current === 0) {
      startAnimation();
    }
  }, [internalValue]);

  useEffect(() => {
    currentThumbX.current = CENTER_OFFSET;
    applyVisuals();
  }, []);

  const handlePointerDown = (e) => {
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;

    pointerDown.current = 1;
    initialPointerX.current = clientX;
    initialThumbX.current = currentThumbX.current;
    velocityX.current = 0; // Reset velocity on grab

    if (hideGlassTimeout.current) clearTimeout(hideGlassTimeout.current);
    glassVisible.current = true;

    cancelAnimationFrame(animationFrame.current);
    lastTime.current = null;
    animationFrame.current = requestAnimationFrame(animateSpring);

    window.addEventListener('mousemove', handlePointerMove);
    window.addEventListener('touchmove', handlePointerMove, { passive: false });
    window.addEventListener('mouseup', handlePointerUp);
    window.addEventListener('touchend', handlePointerUp);
  };

  const prevMoveX = useRef(0);
  const prevMoveTime = useRef(0);

  const handlePointerMove = (e) => {
    if (pointerDown.current === 0) return;

    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const delta = clientX - initialPointerX.current;
    let newPos = initialThumbX.current + delta;

    const maxPos = SLIDER_WIDTH - THUMB_WIDTH - CENTER_OFFSET;
    const minPos = CENTER_OFFSET;

    if (newPos < minPos) newPos = minPos - (minPos - newPos) / 3;
    if (newPos > maxPos) newPos = maxPos + (newPos - maxPos) / 3;

    // Track velocity for release momentum
    const now = performance.now();
    if (prevMoveTime.current > 0) {
      const dt = (now - prevMoveTime.current) / 1000;
      if (dt > 0) {
        velocityX.current = (newPos - prevMoveX.current) / dt;
      }
    }
    prevMoveX.current = newPos;
    prevMoveTime.current = now;

    // Slight stretch from drag speed
    const dragSpeed = Math.abs(newPos - currentThumbX.current);
    const stretchTarget = 1 + Math.min(dragSpeed * 0.005, 0.06);
    scaleX.current = scaleX.current + (stretchTarget - scaleX.current) * 0.3;
    scaleY.current = 1 / scaleX.current;

    currentThumbX.current = newPos;
    applyVisuals();
  };

  const handlePointerUp = (e) => {
    pointerDown.current = 0;

    window.removeEventListener('mousemove', handlePointerMove);
    window.removeEventListener('touchmove', handlePointerMove);
    window.removeEventListener('mouseup', handlePointerUp);
    window.removeEventListener('touchend', handlePointerUp);

    // Determine which item to snap to
    const thumbCenter = currentThumbX.current + THUMB_WIDTH / 2;
    let index = Math.floor(thumbCenter / ITEM_WIDTH);
    index = Math.max(0, Math.min(index, navItems.length - 1));

    const newItem = navItems[index];
    if (newItem !== internalValue) {
      setInternalValue(newItem);
    }

    // Clamp release velocity so it doesn't overshoot wildly
    velocityX.current = Math.max(-800, Math.min(800, velocityX.current));

    // Start spring animation to snap
    startAnimation();

    hideGlassTimeout.current = setTimeout(() => {
      glassVisible.current = false;
      applyVisuals();
    }, 280);

    prevMoveTime.current = 0;
  };

  const handleItemClick = (item) => {
    if (internalValue !== item) {
      setInternalValue(item);

      if (hideGlassTimeout.current) clearTimeout(hideGlassTimeout.current);
      glassVisible.current = true;
      applyVisuals();

      hideGlassTimeout.current = setTimeout(() => {
        glassVisible.current = false;
        applyVisuals();
      }, 280);
    }
  };

  useEffect(() => {
    return () => {
      cancelAnimationFrame(animationFrame.current);
      if (hideGlassTimeout.current) clearTimeout(hideGlassTimeout.current);
      window.removeEventListener('mousemove', handlePointerMove);
      window.removeEventListener('touchmove', handlePointerMove);
      window.removeEventListener('mouseup', handlePointerUp);
      window.removeEventListener('touchend', handlePointerUp);
    };
  }, []);

  return (
    <div style={{ position: 'relative', width: SLIDER_WIDTH, height: SLIDER_HEIGHT, overflow: 'visible', touchAction: 'none' }}>

      {/* SVG Filter definition — MUST be at root level, NOT inside the thumb */}
      <LiquidGlassFilter
        id="liquidGlassThumbReal"
        width={THUMB_WIDTH}
        height={THUMB_HEIGHT}
        radius={THUMB_HEIGHT / 2}
        bezelWidth={3}
        glassThickness={300}
        refractiveIndex={2.2}
        bezelType="convex_circle"
        shape="pill"
        blur={2.5}
        scaleRatio={1.2}
        specularOpacity={1}
        specularSaturation={30}
      />

      {/* Click Targets Layer (z-30) */}
      <div style={{ position: 'absolute', inset: 0, display: 'flex', zIndex: 30 }}>
        {navItems.map(item => (
          <div
            key={item}
            style={{ width: ITEM_WIDTH, height: '100%', cursor: 'pointer' }}
            onMouseDown={() => handleItemClick(item)}
            onTouchStart={(e) => { e.preventDefault(); handleItemClick(item); }}
          ></div>
        ))}
      </div>

      {/* Thumb Layer (z-40) */}
      <div
        ref={thumbRef}
        style={{
          position: 'absolute',
          cursor: 'grab',
          height: THUMB_HEIGHT,
          width: THUMB_WIDTH,
          top: SLIDER_HEIGHT / 2,
          left: 0,
          pointerEvents: 'auto',
          zIndex: 40,
          transformOrigin: 'center',
          willChange: 'transform'
        }}
        onMouseDown={handlePointerDown}
        onTouchStart={(e) => { e.stopPropagation(); handlePointerDown(e); }}
      >
        <div
          ref={thumbBodyRef}
          style={{
            width: '100%', height: '100%',
            borderRadius: THUMB_HEIGHT / 2,
            backdropFilter: 'url(#liquidGlassThumbReal)',
            WebkitBackdropFilter: 'url(#liquidGlassThumbReal)',
            backgroundColor: 'transparent',
            boxShadow: 'inset 0 0.5px 0.5px rgba(255,255,255,0.3), 0 2px 8px rgba(0,0,0,0.08)',
            border: '0.5px solid rgba(255,255,255,0.25)'
          }}
        ></div>
      </div>

      {/* Text Layer — ALWAYS behind thumb (z-20) so text refracts through the glass like iOS */}
      <div
        style={{
          position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', pointerEvents: 'none',
          zIndex: 20
        }}
      >
        {navItems.map(item => {
          const isSelected = item === internalValue;
          return (
            <div
              key={item}
              style={{
                display: 'flex', justifyContent: 'center', alignItems: 'center',
                width: ITEM_WIDTH, height: '100%',
                opacity: isSelected ? 1 : 0.7,
                transform: isSelected ? 'scale(1.05)' : 'scale(1)',
                transition: 'all 0.15s ease'
              }}
            >
              <span style={{
                fontSize: '13px',
                fontWeight: isSelected ? 600 : 500,
                color: '#FFFFFF',
                textShadow: '0 1px 2px rgba(0,0,0,0.2)'
              }}>
                {item}
              </span>
            </div>
          );
        })}
      </div>

    </div>
  );
}
