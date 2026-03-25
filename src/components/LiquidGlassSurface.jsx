import React, { useMemo, useState, useCallback } from 'react';
import ExactFilter from './ExactFilter';

export default function LiquidGlassSurface({
  className = '',
  width,
  height,
  radius,
  bezelWidth,
  glassThickness,
  refractiveIndex,
  bezelType = 'convex_circle',
  shape = 'pill',
  blur = 0,
  scaleRatio = 0.1,
  specularOpacity = 0.4,
  specularSaturation = 10,
  background = 'rgba(255,255,255,0.08)',
  shadow = '0 4px 20px rgba(0, 0, 0, 0.1)',
  border = '0.5px solid rgba(255,255,255,0.16)',
  style = {},
  contentClassName = '',
  contentStyle = {},
  children,
  hoverScale = 1.03,
  hoverBrightness = 1.04,
}) {
  const filterId = useMemo(() => `liquid-glass-surface-${Math.random().toString(36).slice(2, 11)}`, []);
  const resolvedRadius = radius ?? height / 2;
  const [isHovered, setIsHovered] = useState(false);

  const handleMouseEnter = useCallback(() => setIsHovered(true), []);
  const handleMouseLeave = useCallback(() => setIsHovered(false), []);

  return (
    <div
      className={className}
      style={{
        position: 'relative',
        width,
        height,
        borderRadius: resolvedRadius,
        transition: 'transform 0.18s ease, opacity 0.18s ease, filter 0.18s ease',
        ...style,
      }}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <ExactFilter
        id={filterId}
        width={width}
        height={height}
        radius={resolvedRadius}
        bezelWidth={bezelWidth}
        glassThickness={glassThickness}
        refractiveIndex={refractiveIndex}
        bezelType={bezelType}
        shape={shape}
        blur={blur}
        scaleRatio={scaleRatio}
        specularOpacity={specularOpacity}
        specularSaturation={specularSaturation}
      />

      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          borderRadius: resolvedRadius,
          backdropFilter: `url(#${filterId})`,
          WebkitBackdropFilter: `url(#${filterId})`,
          background,
          boxShadow: shadow,
          border,
          pointerEvents: 'none',
        }}
      />

      <div
        className={contentClassName}
        style={{
          position: 'relative',
          zIndex: 1,
          width: '100%',
          height: '100%',
          borderRadius: resolvedRadius,
          transition: 'transform 0.18s ease, filter 0.18s ease',
          transform: isHovered ? `scale(${hoverScale})` : 'scale(1)',
          filter: isHovered ? `brightness(${hoverBrightness})` : 'brightness(1)',
          ...contentStyle,
        }}
      >
        {children}
      </div>
    </div>
  );
}
