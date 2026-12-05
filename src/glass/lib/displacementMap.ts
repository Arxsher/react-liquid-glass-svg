import { roundedRectSdf } from './roundedRect.ts';

/**
 * How far a vertical ray is bent sideways by the bezel, sampled from the
 * outer rim (x = 0) to where the flat top begins (x = 1).
 *
 * The bezel's height profile is `bezelHeightFn` (0 at the rim, 1 on top). A
 * ray coming straight down hits the surface, refracts by Snell's law, and
 * travels on through `glassThickness` + the bezel's height at that point; the
 * sideways distance it covers is the displacement.
 */
export function calculateDisplacementMap(
    glassThickness: number = 200,
    bezelWidth: number = 50,
    bezelHeightFn: (x: number) => number = (x) => x,
    refractiveIndex: number = 1.5,
    samples: number = 128,
): number[] {
    const eta = 1 / refractiveIndex;

    // Simplified refraction, which only handles a fully vertical incident ray [0, 1]
    function refract(normalX: number, normalY: number): [number, number] | null {
        const dot = normalY;
        const k = 1 - eta * eta * (1 - dot * dot);
        if (k < 0) return null; // total internal reflection
        const kSqrt = Math.sqrt(k);
        return [-(eta * dot + kSqrt) * normalX, eta - (eta * dot + kSqrt) * normalY];
    }

    return Array.from({ length: samples }, (_, i) => {
        const x = i / samples;
        const y = bezelHeightFn(x);
        const dx = x < 1 ? 0.0001 : -0.0001;
        const derivative = (bezelHeightFn(x + dx) - y) / dx;
        const magnitude = Math.sqrt(derivative * derivative + 1);
        const refracted = refract(-derivative / magnitude, -1 / magnitude);
        if (!refracted) return 0;
        const remainingHeight = y * bezelWidth + glassThickness;
        return refracted[0] * (remainingHeight / refracted[1]);
    });
}

/**
 * The 2D displacement map for a rounded rectangle, as an RGBA image for
 * feDisplacementMap: R is the x displacement, G the y, 128 is none.
 *
 * Every pixel within `bezelWidth` of the edge looks up the 1D curve by its
 * distance to the edge and pushes along the edge's normal; the flat top and
 * everything outside the shape stay neutral. Distances come from a signed
 * distance field, so the bezel is the same width along straight sides and
 * round corners alike, whatever the corner radius.
 *
 * @param referenceDisplacement  displacement that maps to a full channel
 *        swing; larger values saturate (see maps.js)
 * @param dpr  map pixels per CSS px
 */
export function calculateDisplacementMapRoundedRect(
    width: number,
    height: number,
    radius: number,
    bezelWidth: number,
    referenceDisplacement: number,
    curve: number[],
    dpr: number = 1,
): ImageData {
    const bw = Math.round(width * dpr);
    const bh = Math.round(height * dpr);
    const imageData = new ImageData(bw, bh);
    new Uint32Array(imageData.data.buffer).fill(0xff008080); // neutral: R=G=128, A=255

    const hx = bw / 2;
    const hy = bh / 2;
    const r = Math.min(radius * dpr, hx, hy);
    const bezel = Math.max(1, bezelWidth * dpr);
    const samples = curve.length;

    for (let y = 0; y < bh; y++) {
        for (let x = 0; x < bw; x++) {
            const { distance, nx, ny } = roundedRectSdf(x + 0.5 - hx, y + 0.5 - hy, hx, hy, r);
            const inside = -distance;
            if (inside < 0 || inside > bezel) continue;

            const index = Math.min(samples - 1, ((inside / bezel) * samples) | 0);
            const amount = Math.max(-1, Math.min(1, curve[index] / referenceDisplacement));
            // Fade the outermost pixel so the rim is anti-aliased, not stair-stepped.
            const edge = Math.min(1, inside + 0.5);

            const i = (y * bw + x) * 4;
            imageData.data[i] = 128 - nx * amount * 127 * edge;
            imageData.data[i + 1] = 128 - ny * amount * 127 * edge;
        }
    }
    return imageData;
}
