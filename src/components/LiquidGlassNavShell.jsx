import React, { useMemo } from 'react';
import ExactFilter from './ExactFilter';

export const navShellPresets = {
  small: {
    height: 42,
    bezelWidth: 15,
    glassThickness: 190,
    refractiveIndex: 1.3,
    blur: 2,
    scaleRatio: 0.4,
    specularOpacity: 1,
    specularSaturation: 19,
  },
  medium: {
    height: 54,
    bezelWidth: 30,
    glassThickness: 190,
    refractiveIndex: 1.3,
    blur: 2,
    scaleRatio: 0.4,
    specularOpacity: 1,
    specularSaturation: 19,
  },
  large: {
    height: 60,
    bezelWidth: 30,
    glassThickness: 190,
    refractiveIndex: 1.3,
    blur: 2,
    scaleRatio: 0.4,
    specularOpacity: 1,
    specularSaturation: 19,
  },
  XL: {
    height: 80,
    bezelWidth: 30,
    glassThickness: 190,
    refractiveIndex: 1.3,
    blur: 2,
    scaleRatio: 0.4,
    specularOpacity: 1,
    specularSaturation: 19,
  },
};

export default function LiquidGlassNavShell({
  width,
  height,
  className = '',
  style = {},
  children,
  preset,
  background = 'rgba(255,255,255,0.08)',
  shadow = '0 4px 20px rgba(0, 0, 0, 0.1)',
  border = '0.5px solid rgba(255,255,255,0.12)',
}) {
  const resolvedPreset = preset ?? navShellPresets.large;
  const resolvedHeight = height ?? resolvedPreset.height;
  const radius = resolvedHeight / 2;
  const filterId = useMemo(() => `liquid-glass-nav-shell-${Math.random().toString(36).slice(2, 11)}`, []);

  return (
    <div
      className={className}
      style={{
        position: 'relative',
        width,
        height: resolvedHeight,
        borderRadius: radius,
        ...style,
      }}
    >
      <ExactFilter
        id={filterId}
        width={width}
        height={resolvedHeight}
        radius={radius}
        bezelWidth={resolvedPreset.bezelWidth}
        glassThickness={resolvedPreset.glassThickness}
        refractiveIndex={resolvedPreset.refractiveIndex}
        bezelType="convex_squircle"
        shape="pill"
        blur={resolvedPreset.blur}
        scaleRatio={resolvedPreset.scaleRatio}
        specularOpacity={resolvedPreset.specularOpacity}
        specularSaturation={resolvedPreset.specularSaturation}
      />

      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          borderRadius: radius,
          backdropFilter: `url(#${filterId})`,
          WebkitBackdropFilter: `url(#${filterId})`,
          background,
          boxShadow: shadow,
          border,
          pointerEvents: 'none',
        }}
      />

      {children}
    </div>
  );
}
