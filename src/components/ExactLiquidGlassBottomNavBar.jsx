import React, { useEffect, useMemo, useRef, useState } from 'react';
import ExactFilter from './ExactFilter';
import LiquidGlassNavShell, { navShellPresets } from './LiquidGlassNavShell';

const sizePresets = {
  small: {
    height: 42,
    itemWidth: 80,
    thumbHeight: 38,
    bezelWidth: 6,
    bazelWidthBg: 15,
    glassThickness: 100,
    fontSize: '0.5rem',
    iconSize: 16,
    thumbScale: 1.4,
    thumbScaleY: 1.2,
  },
  medium: {
    height: 54,
    itemWidth: 80,
    thumbHeight: 50,
    bezelWidth: 8,
    bazelWidthBg: 30,
    glassThickness: 110,
    fontSize: '0.57rem',
    iconSize: 20,
    thumbScale: 1.3,
    thumbScaleY: 1.1,
  },
  large: {
    height: 60,
    itemWidth: 78,
    thumbHeight: 55,
    bezelWidth: 13,
    bazelWidthBg: 30,
    glassThickness: 120,
    fontSize: '0.775rem',
    iconSize: 24,
    thumbScale: 1.3,
    thumbScaleY: 1.1,
  },
  XL: {
    height: 80,
    itemWidth: 120,
    thumbHeight: 72,
    bezelWidth: 15,
    bazelWidthBg: 30,
    glassThickness: 160,
    fontSize: '0.8rem',
    iconSize: 28,
    thumbScale: 1.3,
    thumbScaleY: 1.25,
  },
};

function lerp(start, end, t) {
  return start * (1 - t) + end * t;
}

export default function ExactLiquidGlassBottomNavBar({
  modelValue,
  onChange,
  items,
  size = 'medium',
  disabled = false,
  specularOpacity = 0.4,
  specularSaturation = 10,
  blur = 0,
  baseRefraction = -0.4,
  color = 'white',
  alwaysShowGlass = false,
  containerWidth,
  leftContent,
  rightContent,
  leftReserve = 0,
  rightReserve = 0,
}) {
  const dimensions = sizePresets[size];
  const sliderHeight = dimensions.height;
  const itemWidth = dimensions.itemWidth;
  const sliderWidth = itemWidth * items.length;
  const outerWidth = containerWidth ?? sliderWidth;
  const thumbWidth = itemWidth + 7;
  const thumbHeight = dimensions.thumbHeight;
  const thumbRadius = thumbHeight / 2;
  const bezelWidth = dimensions.bezelWidth;
  const bazelWidthBg = dimensions.bazelWidthBg;
  const glassThickness = dimensions.glassThickness;

  const filterId = useMemo(() => `liquid-glass-navbar-${Math.random().toString(36).slice(2, 11)}`, []);

  const THUMB_REST_SCALE = 1;
  const THUMB_ACTIVE_SCALE = dimensions.thumbScale;
  const THUMB_ACTIVE_SCALE_Y = dimensions.thumbScaleY;

  const [internalValue, setInternalValue] = useState(modelValue);
  const [pointerDown, setPointerDown] = useState(0);
  const [initialPointerX, setInitialPointerX] = useState(0);
  const [initialThumbX, setInitialThumbX] = useState(0);
  const [currentThumbX, setCurrentThumbX] = useState(0);
  const [isMounted, setIsMounted] = useState(false);
  const currentThumbXRef = useRef(0);
  const internalValueRef = useRef(modelValue);
  const [glassVisible, setGlassVisible] = useState(false);
  const [wobbleScaleX, setWobbleScaleX] = useState(1);
  const [wobbleScaleY, setWobbleScaleY] = useState(1);

  const animationFrame = useRef(null);
  const hideGlassTimeout = useRef(null);
  const selectedIndex = items.findIndex((item) => item.id === internalValue);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  useEffect(() => {
    setInternalValue(modelValue);
    internalValueRef.current = modelValue;
    const index = items.findIndex((item) => item.id === modelValue);
    if (index !== -1 && pointerDown === 0 && !isMounted) {
      const centerOffset = (itemWidth - thumbWidth) / 2;
      const nextX = index * itemWidth + centerOffset;
      currentThumbXRef.current = nextX;
      setCurrentThumbX(nextX);
    }
  }, [modelValue, items, pointerDown, isMounted, itemWidth, thumbWidth]);

  const isActive = alwaysShowGlass || pointerDown > 0.5 || glassVisible;
  const thumbScale = (THUMB_REST_SCALE + (THUMB_ACTIVE_SCALE - THUMB_REST_SCALE) * (isActive ? 1 : 0)) * wobbleScaleX;
  const thumbScaleY = (THUMB_REST_SCALE + (THUMB_ACTIVE_SCALE_Y - THUMB_REST_SCALE) * (isActive ? 1 : 0)) * wobbleScaleY;
  const scaleRatio = 0.1;

  const stopAnimation = () => {
    if (animationFrame.current) cancelAnimationFrame(animationFrame.current);
    animationFrame.current = null;
  };

  const startPhysics = () => {
    stopAnimation();

    const updatePhysics = () => {
      if (pointerDown > 0) {
        setWobbleScaleX((value) => lerp(value, 1, 0.2));
        setWobbleScaleY((value) => lerp(value, 1, 0.2));
        return;
      }

      const index = selectedIndex === -1 ? 0 : selectedIndex;
      const centerOffset = (itemWidth - thumbWidth) / 2;
      const dest = index * itemWidth + centerOffset;

      setCurrentThumbX((prevX) => {
        const diff = dest - prevX;
        const newVelocity = diff * 0.5;
        const nextX = prevX + newVelocity;
        const speed = Math.abs(newVelocity);
        const stretchFactor = 1 + Math.min(speed * 0.02, 0.5);
        const squashFactor = 1 / stretchFactor;

        setWobbleScaleX((value) => lerp(value, stretchFactor, 0.2));
        setWobbleScaleY((value) => lerp(value, squashFactor, 0.2));

        const settled = Math.abs(diff) < 0.1;
        const finalX = settled ? dest : nextX;
        currentThumbXRef.current = finalX;

        if (settled) {
          setWobbleScaleX(1);
          setWobbleScaleY(1);
          return finalX;
        }

        animationFrame.current = requestAnimationFrame(updatePhysics);
        return finalX;
      });
    };

    animationFrame.current = requestAnimationFrame(updatePhysics);
  };

  useEffect(() => {
    if (pointerDown === 0) startPhysics();
    return stopAnimation;
  }, [selectedIndex]);

  useEffect(() => () => {
    stopAnimation();
    if (hideGlassTimeout.current) clearTimeout(hideGlassTimeout.current);
  }, []);

  const showGlassBriefly = () => {
    if (hideGlassTimeout.current) clearTimeout(hideGlassTimeout.current);
    setGlassVisible(true);
    hideGlassTimeout.current = setTimeout(() => {
      setGlassVisible(false);
    }, 280);
  };

  const handlePointerDown = (event) => {
    if (disabled) return;
    const clientX = event.touches ? event.touches[0].clientX : event.clientX;
    setPointerDown(1);
    setInitialPointerX(clientX);
    setInitialThumbX(currentThumbXRef.current);
    showGlassBriefly();
    stopAnimation();

    const handlePointerMove = (moveEvent) => {
      const moveX = moveEvent.touches ? moveEvent.touches[0].clientX : moveEvent.clientX;
      const delta = moveX - clientX;
      let newPos = initialThumbX + delta;

      const maxPos = sliderWidth - thumbWidth - (itemWidth - thumbWidth) / 2;
      const minPos = (itemWidth - thumbWidth) / 2;

      if (newPos < minPos) {
        const overflow = minPos - newPos;
        newPos = minPos - overflow / 3;
      }
      if (newPos > maxPos) {
        const overflow = newPos - maxPos;
        newPos = maxPos + overflow / 3;
      }

      const speed = Math.abs(newPos - currentThumbXRef.current);
      const stretchFactor = 1 + Math.min(speed * 0.05, 0.4);
      const squashFactor = 1 / stretchFactor;
      setWobbleScaleX((value) => lerp(value, stretchFactor, 0.2));
      setWobbleScaleY((value) => lerp(value, squashFactor, 0.2));
      currentThumbXRef.current = newPos;
      setCurrentThumbX(newPos);
    };

    const handlePointerUp = (upEvent) => {
      setPointerDown(0);
      window.removeEventListener('mousemove', handlePointerMove);
      window.removeEventListener('touchmove', handlePointerMove);
      window.removeEventListener('mouseup', handlePointerUp);
      window.removeEventListener('touchend', handlePointerUp);

      const clientUpX = upEvent.changedTouches ? upEvent.changedTouches[0].clientX : upEvent.clientX;
      const thumbCenter = currentThumbXRef.current + thumbWidth / 2;
      let index = Math.floor(thumbCenter / itemWidth);
      index = Math.max(0, Math.min(index, items.length - 1));

      const newItem = items[index];
      if (newItem && newItem.id !== internalValueRef.current) {
        internalValueRef.current = newItem.id;
        setInternalValue(newItem.id);
        onChange?.(newItem.id);
      }

      if (Math.abs(clientUpX - initialPointerX) < 5) {
        // preserve original behavior: no extra branch
      }

      startPhysics();
      showGlassBriefly();
    };

    window.addEventListener('mousemove', handlePointerMove);
    window.addEventListener('touchmove', handlePointerMove, { passive: true });
    window.addEventListener('mouseup', handlePointerUp);
    window.addEventListener('touchend', handlePointerUp);
  };

  const handleItemClick = (item) => {
    if (internalValueRef.current !== item.id) {
      internalValueRef.current = item.id;
      setInternalValue(item.id);
      onChange?.(item.id);
      showGlassBriefly();
    }
  };

  return (
    
    <div
      style={{
        display: 'inline-block',
        userSelect: 'none',
        touchAction: 'none',
        opacity: disabled ? 0.5 : 1,
        cursor: disabled ? 'not-allowed' : 'default',
        transform: isActive ? 'scale(1.05)' : 'scale(1)',
        transition: 'transform 0.1s ease-out',
      }}
    >
      <div
        style={{
          position: 'relative',
          width: `${outerWidth}px`,
          height: `${sliderHeight}px`,
          borderRadius: `${sliderHeight / 2}px`,
        }}
      >
        <LiquidGlassNavShell
          width={outerWidth}
          height={sliderHeight}
          preset={{ ...navShellPresets[size], bezelWidth: bazelWidthBg }}
        />

        <div
          style={{
            position: 'absolute',
            left: `${leftReserve}px`,
            top: 0,
            width: `${sliderWidth}px`,
            height: '100%',
          }}
        >
          <div style={{ position: 'absolute', inset: 0, display: 'flex', zIndex: 30 }}>
            {items.map((item) => (
              <div
                key={item.id}
                style={{ width: `${itemWidth}px`, height: '100%', cursor: 'pointer' }}
                onMouseDown={() => handleItemClick(item)}
                onTouchStart={() => handleItemClick(item)}
              />
            ))}
          </div>

          <div
            style={{
              position: 'absolute',
              cursor: disabled ? 'not-allowed' : 'pointer',
              transition: 'transform 100ms ease-out',
              zIndex: 40,
              height: `${thumbHeight}px`,
              width: `${thumbWidth}px`,
              transform: `translateX(${currentThumbX}px) translateY(-50%) scale(${thumbScale}) scaleY(${thumbScaleY})`,
              top: `${sliderHeight / 2}px`,
              left: 0,
              pointerEvents: 'auto',
            }}
          onMouseDown={handlePointerDown}
          onTouchStart={(e) => {
            e.stopPropagation();
            handlePointerDown(e);
          }}
        >
          <div style={{ position: 'relative', width: '100%', height: '100%' }}>
            <ExactFilter
              id={filterId}
              width={thumbWidth}
              height={thumbHeight}
              radius={thumbRadius}
              bezelWidth={bezelWidth}
              glassThickness={glassThickness}
              refractiveIndex={1.5}
              bezelType="convex_circle"
              shape="pill"
              blur={blur}
              scaleRatio={scaleRatio}
              specularOpacity={specularOpacity}
              specularSaturation={specularSaturation}
            />

            <div
              style={{
                position: 'absolute',
                inset: 0,
                borderRadius: `${thumbRadius}px`,
                backdropFilter: `url(#${filterId})`,
                WebkitBackdropFilter: `url(#${filterId})`,
                background: isActive ? 'transparent' : 'rgba(255,255,255,0.08)',
                transition: 'background-color 0.1s ease, box-shadow 0.1s ease',
              }}
            />
          </div>
        </div>

          <div
            style={{
              position: 'absolute',
              inset: 0,
              pointerEvents: 'none',
              zIndex: isActive ? 20 : 50,
            }}
          >
            {leftContent && (
              <div
                style={{
                  position: 'absolute',
                  left: `${24 - leftReserve}px`,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  display: 'flex',
                  alignItems: 'center',
                }}
              >
                {leftContent}
              </div>
            )}

            <div
              style={{
                position: 'absolute',
                inset: 0,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 0,
              }}
            >
              {items.map((item) => {
                const selected = internalValue === item.id;
                return (
                  <div
                    key={item.id}
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      width: `${itemWidth}px`,
                      height: '100%',
                      opacity: selected ? 1 : 0.6,
                      transform: selected ? 'scale(1.05)' : 'scale(1)',
                      transition: 'all 100ms',
                    }}
                  >
                    {item.icon && (
                      <div
                        dangerouslySetInnerHTML={{ __html: item.icon }}
                        style={{
                          color: selected ? color : 'white',
                          width: `${dimensions.iconSize}px`,
                          height: `${dimensions.iconSize}px`,
                          marginBottom: '4px',
                          transition: 'color 100ms',
                        }}
                      />
                    )}
                    <span
                      style={{
                        fontWeight: 500,
                        lineHeight: 1,
                        textAlign: 'center',
                        whiteSpace: 'nowrap',
                        fontSize: dimensions.fontSize,
                        color: selected ? color : 'ghostwhite',
                        transition: 'color 100ms',
                      }}
                    >
                      {item.label}
                    </span>
                  </div>
                );
              })}
            </div>

            {rightContent && (
              <div
                style={{
                  position: 'absolute',
                  right: `${24 - rightReserve}px`,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  display: 'flex',
                  alignItems: 'center',
                }}
              >
                {rightContent}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
