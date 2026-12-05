import { useEffect, useRef } from 'react';
import { mountGlyphField } from './glyphField.js';

// Zeron's violet glyph field behind the hero's copy: the optics as text, a slow
// light shaft, and a glow that follows the pointer. The copy (clearRef) sits on
// clean ground.
export default function GlyphField({ clearRef }) {
  const hostRef = useRef(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return undefined;
    const field = mountGlyphField(host, {
      base: [167, 139, 250],
      baseAlpha: [0.14, 0.32],
      glow: [196, 181, 253],
      glowAlpha: 0.85,
      density: 0.55,
      beam: { alpha: 0.55, width: 0.18 },
      clearTextElements: clearRef?.current ? [clearRef.current] : null,
      clearOpacity: 0.12,
      clearFeather: 28,
    });
    return () => field.destroy();
  }, [clearRef]);

  return <div ref={hostRef} className="glyph-host" aria-hidden="true" />;
}
