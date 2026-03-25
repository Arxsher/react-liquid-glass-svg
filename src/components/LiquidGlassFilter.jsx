import React, { useState, useEffect } from 'react';
import { calculateDisplacementMap, calculateDisplacementMapWithShape } from '../lib/displacementMap.ts';
import { calculateRefractionSpecular } from '../lib/specular.ts';
import { CONVEX_CIRCLE, CONVEX, CONCAVE, LIP } from '../lib/surfaceEquations.ts';

function imageDataToDataUrl(imageData) {
  const canvas = document.createElement('canvas');
  canvas.width = imageData.width;
  canvas.height = imageData.height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';
  ctx.putImageData(imageData, 0, 0);
  return canvas.toDataURL('image/png');
}

export default function LiquidGlassFilter({
  id = 'liquidGlass',
  width = 680,
  height = 48,
  radius = 24,
  bezelWidth = 8,
  glassThickness = 120,
  refractiveIndex = 1.3,
  bezelType = 'convex_squircle',
  blur = 2,
  scaleRatio = 0.4,
  specularOpacity = 1,
  specularSaturation = 19,
  shape = 'pill',
  cornerRadius = 1.0,
  squircleExponent = 2,
  quality = 2,
  disableSpecular = false,
}) {
  const [displacementMapUrl, setDisplacementMapUrl] = useState('');
  const [specularMapUrl, setSpecularMapUrl] = useState('');
  const [scale, setScale] = useState(0);

  useEffect(() => {
    let surfaceFn;
    switch (bezelType) {
      case 'convex_circle': surfaceFn = CONVEX_CIRCLE.fn; break;
      case 'convex_squircle': surfaceFn = CONVEX.fn; break;
      case 'concave': surfaceFn = CONCAVE.fn; break;
      default: surfaceFn = CONVEX.fn; break;
    }

    const precomputedMap = calculateDisplacementMap(
      glassThickness,
      bezelWidth,
      surfaceFn,
      refractiveIndex
    );

    const maxDisplacement = Math.max(...precomputedMap.map(x => Math.abs(x))) || 1;
    setScale(maxDisplacement * scaleRatio);

    const displacementImageData = calculateDisplacementMapWithShape(
      width, height, width, height, bezelWidth, 100, precomputedMap, shape, cornerRadius, squircleExponent, quality
    );
    setDisplacementMapUrl(imageDataToDataUrl(displacementImageData));

    if (!disableSpecular) {
      const specularImageData = calculateRefractionSpecular(
        width, height, radius, bezelWidth, undefined, quality
      );
      setSpecularMapUrl(imageDataToDataUrl(specularImageData));
    }
  }, [width, height, radius, bezelWidth, glassThickness, refractiveIndex, bezelType, blur, scaleRatio, specularOpacity, specularSaturation, shape, cornerRadius, squircleExponent, quality, disableSpecular]);

  // Simple filter: just displacement + blur (no specular overlay that causes inner shape artifact)
  if (disableSpecular) {
    return (
      <svg width="0" height="0" style={{ position: 'absolute', pointerEvents: 'none' }}>
        <defs>
          <filter id={id} colorInterpolationFilters="sRGB">
            <feGaussianBlur in="SourceGraphic" stdDeviation={blur} result="blurred_source" />
            {displacementMapUrl && (
              <feImage href={displacementMapUrl} x="0" y="0" width={width} height={height} result="displacement_map" />
            )}
            <feDisplacementMap
              in="blurred_source" in2="displacement_map"
              scale={scale} xChannelSelector="R" yChannelSelector="G"
            />
          </filter>
        </defs>
      </svg>
    );
  }

  // Full filter with specular (for background navbar)
  return (
    <svg width="0" height="0" style={{ position: 'absolute', pointerEvents: 'none' }}>
      <defs>
        <filter id={id} colorInterpolationFilters="sRGB">
          <feGaussianBlur in="SourceGraphic" stdDeviation={blur} result="blurred_source" />

          {displacementMapUrl && (
            <feImage href={displacementMapUrl} x="0" y="0" width={width} height={height} result="displacement_map" />
          )}
          <feDisplacementMap 
            in="blurred_source" in2="displacement_map" 
            scale={scale} xChannelSelector="R" yChannelSelector="G" result="displaced" 
          />

          <feColorMatrix in="displaced" type="saturate" values={String(specularSaturation)} result="displaced_saturated" />

          {specularMapUrl && (
            <feImage href={specularMapUrl} x="0" y="0" width={width} height={height} result="specular_layer" />
          )}
          <feComposite in="displaced_saturated" in2="specular_layer" operator="in" result="specular_saturated" />

          <feComponentTransfer in="specular_layer" result="specular_faded">
            <feFuncA type="linear" slope={specularOpacity} />
          </feComponentTransfer>

          <feBlend in="specular_saturated" in2="displaced" mode="normal" result="withSaturation" />
          <feBlend in="specular_faded" in2="withSaturation" mode="normal" />
        </filter>
      </defs>
    </svg>
  );
}
