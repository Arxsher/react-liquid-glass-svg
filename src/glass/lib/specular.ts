import { roundedRectSdf } from './roundedRect.ts';

/**
 * The rim light: a thin line just inside the edge, brightest where the edge
 * faces the light (and the opposite side, as light leaving the glass), fading
 * to nothing where the edge runs along it. White, with the strength in alpha.
 *
 * @param specularAngle  direction of the light, radians (PI/3: from the top left)
 * @param rimWidth       width of the line in CSS px
 * @param dpr            map pixels per CSS px
 */
export function calculateRefractionSpecular(
    width: number,
    height: number,
    radius: number,
    _bezelWidth: number,
    specularAngle: number = Math.PI / 3,
    dpr: number = 1,
    rimWidth: number = 1.5,
): ImageData {
    const bw = Math.round(width * dpr);
    const bh = Math.round(height * dpr);
    const imageData = new ImageData(bw, bh);

    const hx = bw / 2;
    const hy = bh / 2;
    const r = Math.min(radius * dpr, hx, hy);
    const lightX = Math.cos(specularAngle);
    const lightY = -Math.sin(specularAngle);
    const rim = rimWidth * dpr;

    for (let y = 0; y < bh; y++) {
        for (let x = 0; x < bw; x++) {
            const { distance, nx, ny } = roundedRectSdf(x + 0.5 - hx, y + 0.5 - hy, hx, hy, r);
            const inside = -distance;
            if (inside < -0.5 || inside > rim * 2) continue;

            // A round-topped profile across the line, peaking `rim` px in.
            const t = Math.max(0, inside) / rim;
            const across = Math.sqrt(Math.max(0, 1 - (1 - t) ** 2));
            const facing = Math.abs(nx * lightX + ny * lightY);
            const coverage = Math.min(1, inside + 0.5); // anti-alias the outer edge
            const strength = facing * across * coverage;

            const i = (y * bw + x) * 4;
            imageData.data[i] = 255;
            imageData.data[i + 1] = 255;
            imageData.data[i + 2] = 255;
            imageData.data[i + 3] = 255 * strength * strength;
        }
    }
    return imageData;
}
