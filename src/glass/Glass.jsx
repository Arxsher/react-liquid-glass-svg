import { useCallback, useDeferredValue, useId, useMemo, useRef } from 'react';
import { useGlassSettings } from './context.js';
import { glassMaps, magnifierMap } from './maps.js';
import { tintColor } from './settings.js';
import { supportsRefraction } from './support.js';
import { useElementSize } from './useElementSize.js';
import './glass.css';

const clamp = (v, min, max) => Math.min(max, Math.max(min, v));

/**
 * A liquid glass surface. It sizes itself to its content (or to the width
 * and height you give it in style/className), bends what's behind it at the
 * rim, lights the rim, and takes its look from the page-wide settings.
 *
 * Props (all optional):
 *   as          element to render, default 'div'
 *   radius      corner radius in px, or 'pill' (default): half the short side
 *   strength    this surface's own bend, multiplied by settings.refraction (0.7)
 *   thickness   glass thickness in px (default from size)
 *   bezel       width of the curved rim in px (default from size)
 *   tint, tintAmount, frost, shadow   override the page-wide settings
 *   lens        magnify what's behind, by `zoom` (e.g. 1.6)
 *   interactive lift on hover and swell on press
 *   profile, ior, rim, vibrancy   override the page-wide settings for this piece
 *   lite        for big surfaces that stay on screen while the page scrolls
 *               (a navbar): only the bend runs in SVG, the rim light is CSS
 *   contentClassName, contentStyle    for the layer that holds children
 * Any other prop (onClick, role, aria-*, href…) goes to the element.
 */
export default function Glass({
  as: Tag = 'div',
  radius = 'pill',
  strength = 0.7,
  thickness,
  bezel,
  tint,
  tintAmount,
  frost,
  shadow,
  lens = false,
  lite = false,
  profile,
  ior,
  rim,
  vibrancy,
  zoom = 1.5,
  interactive = false,
  className = '',
  style,
  contentClassName = '',
  contentStyle,
  children,
  ref,
  ...rest
}) {
  const { settings } = useGlassSettings();
  // Geometry redraws maps: let it lag behind a dragged slider instead of blocking it.
  const geometry = useDeferredValue(settings);

  const elRef = useRef(null);
  const setRef = useCallback(
    (node) => {
      elRef.current = node;
      if (typeof ref === 'function') ref(node);
      else if (ref) ref.current = node;
    },
    [ref],
  );
  const { width, height } = useElementSize(elRef);
  const filterId = `lg-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;

  const short = Math.min(width, height);
  const r = radius === 'pill' ? short / 2 : Math.min(radius, short / 2);
  const ownBezel = bezel ?? clamp(short * 0.24, 6, 28);
  const ownThickness = thickness ?? clamp(60 + short * 0.9, 70, 150);

  const maps = useMemo(() => {
    if (!supportsRefraction || width < 4 || height < 4) return null;
    return glassMaps({
      width,
      height,
      radius: r,
      bezel: ownBezel * geometry.bezel,
      thickness: ownThickness * geometry.thickness,
      ior: ior ?? geometry.ior,
      profile: profile ?? geometry.profile,
    });
  }, [width, height, r, ownBezel, ownThickness, geometry.bezel, geometry.thickness, geometry.ior, geometry.profile, ior, profile]);

  const lensUrl = useMemo(
    () => (lens && supportsRefraction && width >= 4 ? magnifierMap({ width, height }) : null),
    [lens, width, height],
  );

  const blur = frost ?? settings.frost;
  const source = blur > 0 ? 'blurred' : 'SourceGraphic';
  const rimValue = rim ?? settings.rim;
  const vib = vibrancy ?? settings.vibrancy;
  const vivid = !lite && Math.abs(vib - 1) > 0.01;
  const svgRim = lite ? 0 : rimValue;
  const base = vivid ? 'vivid' : 'displaced';
  const chroma = settings.rimChroma > 1.05;
  const tintValue = tintColor(tint ?? settings.tint);
  const tintMix = clamp(tintAmount ?? settings.tintAmount, 0, 1);
  const depth = shadow ?? settings.shadow;
  const scale = maps ? maps.maxDisplacement * strength * settings.refraction : 0;
  // feDisplacementMap moves by scale * (channel - 0.5); a negative scale pulls
  // inward, so the lens magnifies. Edge pixels sample zoom-1 of the half-width in.
  const lensScale = lens ? -2 * (width / 2) * (1 - 1 / Math.max(1, zoom)) : 0;

  const backdrop = maps
    ? { backdropFilter: `url(#${filterId})`, WebkitBackdropFilter: `url(#${filterId})` }
    : supportsRefraction
      ? null // maps not ready yet: draw nothing rather than a broken filter
      : {
          backdropFilter: `blur(${Math.max(blur, 6)}px) saturate(${vib * 1.5})`,
          WebkitBackdropFilter: `blur(${Math.max(blur, 6)}px) saturate(${vib * 1.5})`,
        };

  const classes = ['lg', interactive && 'lg--interactive', className].filter(Boolean).join(' ');
  const shape = { borderRadius: r || undefined };

  return (
    <Tag
      ref={setRef}
      className={classes}
      style={{
        ...shape,
        '--lg-shadow': depth,
        '--lg-rim': rimValue,
        ...style,
      }}
      {...rest}
    >
      {maps && (
        <svg className="lg__defs" aria-hidden="true" focusable="false">
          <filter id={filterId} colorInterpolationFilters="sRGB">
            {/* Every step is a full pass over the glass, every frame its backdrop
                changes, so only the steps the settings need are emitted. */}
            {blur > 0 && <feGaussianBlur in="SourceGraphic" stdDeviation={blur} result="blurred" />}
            {lensUrl && (
              <>
                <feImage href={lensUrl} x="0" y="0" width={width} height={height} preserveAspectRatio="none" result="lens_map" />
                <feDisplacementMap in={source} in2="lens_map" scale={lensScale} xChannelSelector="R" yChannelSelector="G" result="zoomed" />
              </>
            )}
            <feImage href={maps.displacement} x="0" y="0" width={width} height={height} preserveAspectRatio="none" result="map" />
            <feDisplacementMap
              in={lensUrl ? 'zoomed' : source}
              in2="map"
              scale={scale}
              xChannelSelector="R"
              yChannelSelector="G"
              result="displaced"
            />
            {vivid && <feColorMatrix in="displaced" type="saturate" values={String(vib)} result="vivid" />}
            {svgRim > 0 && (
              <>
                <feImage href={maps.specular} x="0" y="0" width={width} height={height} preserveAspectRatio="none" result="spec" />
                {chroma && (
                  <>
                    <feColorMatrix in="displaced" type="saturate" values={String(settings.rimChroma)} result="chroma" />
                    <feComposite in="chroma" in2="spec" operator="in" result="rim_colour" />
                    <feComponentTransfer in="rim_colour" result="rim_colour_faded">
                      <feFuncA type="linear" slope={rimValue} />
                    </feComponentTransfer>
                    <feBlend in="rim_colour_faded" in2={base} mode="normal" result="coloured" />
                  </>
                )}
                <feComponentTransfer in="spec" result="rim_light">
                  <feFuncA type="linear" slope={rimValue * 0.9} />
                </feComponentTransfer>
                {/* Screen: the rim brightens what's behind it and keeps its hue. */}
                <feBlend in="rim_light" in2={chroma ? 'coloured' : base} mode="screen" />
              </>
            )}
          </filter>
        </svg>
      )}
      <span className="lg__backdrop" style={{ ...shape, ...backdrop }} aria-hidden="true" />
      <span
        className="lg__tint"
        style={{ ...shape, background: `color-mix(in srgb, ${tintValue} ${tintMix * 100}%, transparent)` }}
        aria-hidden="true"
      />
      <span className={`lg__rim ${maps && !lite ? '' : 'lg__rim--css'}`} style={shape} aria-hidden="true" />
      <span className={`lg__content ${contentClassName}`} style={{ ...shape, ...contentStyle }}>
        {children}
      </span>
    </Tag>
  );
}
