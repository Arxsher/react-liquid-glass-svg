import React, { useEffect, useMemo, useState } from 'react';
import {
  calculateDisplacementMap,
  calculateDisplacementMapWithShape,
} from '../lib/displacementMap.ts';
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

function getSurfaceFn(bezelType) {
  switch (bezelType) {
    case 'convex_circle':
      return CONVEX_CIRCLE.fn;
    case 'convex_squircle':
      return CONVEX.fn;
    case 'concave':
      return CONCAVE.fn;
    case 'lip':
      return LIP.fn;
    default:
      return CONVEX.fn;
  }
}

export default function ExactFilter({
  id,
  width = 150,
  height = 150,
  radius = 75,
  bezelWidth = 40,
  glassThickness = 120,
  refractiveIndex = 1.5,
  bezelType = 'convex_squircle',
  blur = 0.2,
  scaleRatio = 1,
  specularOpacity = 0.4,
  specularSaturation = 4,
  magnify = false,
  magnifyingScale = 24,
  shape = 'pill',
  cornerRadius = 1,
  squircleExponent = 2,
  quality = 2,
}) {
  const [displacementMapUrl, setDisplacementMapUrl] = useState('');
  const [specularMapUrl, setSpecularMapUrl] = useState('');
  const [maxDisplacement, setMaxDisplacement] = useState(0);

  useEffect(() => {
    const surfaceFn = getSurfaceFn(bezelType);
    const precomputedMap = calculateDisplacementMap(
      glassThickness,
      bezelWidth,
      surfaceFn,
      refractiveIndex
    );

    const max = Math.max(...precomputedMap.map((x) => Math.abs(x))) || 1;
    setMaxDisplacement(max);

    const displacementImageData = calculateDisplacementMapWithShape(
      width,
      height,
      width,
      height,
      bezelWidth,
      100,
      precomputedMap,
      shape,
      cornerRadius,
      squircleExponent,
      quality
    );
    setDisplacementMapUrl(imageDataToDataUrl(displacementImageData));

    const specularImageData = calculateRefractionSpecular(
      width,
      height,
      radius,
      bezelWidth,
      undefined,
      quality
    );
    setSpecularMapUrl(imageDataToDataUrl(specularImageData));
  }, [
    width,
    height,
    radius,
    bezelWidth,
    glassThickness,
    refractiveIndex,
    bezelType,
    magnify,
    magnifyingScale,
    shape,
    cornerRadius,
    squircleExponent,
    quality,
  ]);

  const scale = useMemo(() => maxDisplacement * scaleRatio, [maxDisplacement, scaleRatio]);

  return (
    <svg colorInterpolationFilters="sRGB" style={{ display: 'none' }}>
      <defs>
        <filter id={id}>
          <feGaussianBlur in="SourceGraphic" stdDeviation={blur} result="blurred_source" />

          {displacementMapUrl && (
            <feImage
              href={displacementMapUrl}
              x="0"
              y="0"
              width={width}
              height={height}
              result="displacement_map"
            />
          )}
          <feDisplacementMap
            in="blurred_source"
            in2="displacement_map"
            scale={scale}
            xChannelSelector="R"
            yChannelSelector="G"
            result="displaced"
          />

          <feColorMatrix
            in="displaced"
            type="saturate"
            values={String(specularSaturation)}
            result="displaced_saturated"
          />

          {specularMapUrl && (
            <feImage
              href={specularMapUrl}
              x="0"
              y="0"
              width={width}
              height={height}
              result="specular_layer"
            />
          )}
          <feComposite
            in="displaced_saturated"
            in2="specular_layer"
            operator="in"
            result="specular_saturated"
          />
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
